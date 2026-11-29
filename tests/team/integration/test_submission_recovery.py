"""REC-001: a W1 database failure before the insert leaves nothing behind and the same payload can be retried once."""

from unittest.mock import patch

from django.db import OperationalError
from django.test import TransactionTestCase

from leave.models import LeaveRequest
from tests.team.api.support import REQUESTS_URL, all_rows, balance_view, payload, token_client
from tests.team.fixtures.leave_data import build_people


class SubmissionRecoveryTest(TransactionTestCase):
    def test_preinsert_failure_writes_nothing_and_retry_creates_one_pending_request(self):
        people = build_people("w1_recovery", allowance=5)
        client = token_client(people.e1)
        client.raise_request_exception = False
        body = payload("2027-05-03", "2027-05-05", note="REC-001")
        before = all_rows()

        def fail_before_insert(instance, *args, **kwargs):
            raise OperationalError("SQE controlled failure before insert")

        with patch("leave.views.publish_leave_event") as publish:
            with patch.object(LeaveRequest, "save", fail_before_insert):
                failed = client.post(REQUESTS_URL, body, format="json")
            self.assertEqual(failed.status_code, 500)
            self.assertEqual(all_rows(), before)
            publish.assert_not_called()
            self.assertEqual(balance_view(people.e1), (5, 0, 5))

            retry = client.post(REQUESTS_URL, body, format="json")
            self.assertEqual(retry.status_code, 201)
            publish.assert_called_once()

        created = [row for row in all_rows() if row not in before]
        self.assertEqual(len(created), 1)
        self.assertEqual(created[0]["id"], retry.json()["id"])
        self.assertEqual(created[0]["employee_id"], people.e1.pk)
        self.assertEqual(created[0]["status"], LeaveRequest.Status.PENDING)
        self.assertEqual(balance_view(people.e1), (5, 0, 5))

        repeat = client.post(REQUESTS_URL, body, format="json")
        self.assertEqual(repeat.status_code, 400)
        self.assertEqual([row for row in all_rows() if row not in before], created)

    def test_postinsert_failure_keeps_the_row_and_refuses_the_retry_characterisation(self):
        """Issue #31 characterisation: pins today's behaviour, not the agreed atomic result.

        Replace with the regression for atomic submission when #31 is fixed.
        """
        people = build_people("w1_postinsert", allowance=5)
        client = token_client(people.e1)
        client.raise_request_exception = False
        body = payload("2027-05-10", "2027-05-12", note="#31")
        before = all_rows()
        original_save = LeaveRequest.save

        def insert_then_fail(instance, *args, **kwargs):
            original_save(instance, *args, **kwargs)
            raise OperationalError("SQE controlled failure after insert")

        with patch("leave.views.publish_leave_event") as publish:
            with patch.object(LeaveRequest, "save", insert_then_fail):
                failed = client.post(REQUESTS_URL, body, format="json")
            self.assertEqual(failed.status_code, 500)
            publish.assert_not_called()
            kept = [row for row in all_rows() if row not in before]
            self.assertEqual(len(kept), 1)
            self.assertEqual(kept[0]["employee_id"], people.e1.pk)
            self.assertEqual(kept[0]["status"], LeaveRequest.Status.PENDING)

            retry = client.post(REQUESTS_URL, body, format="json")
            self.assertEqual(retry.status_code, 400)
            self.assertIn("sovrapposta", str(retry.json()))
            publish.assert_not_called()
        self.assertEqual([row for row in all_rows() if row not in before], kept)
