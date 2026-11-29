# LeaveFlow

[English](README.md) | [Italiano](README.it.md)

[![CI](https://github.com/cmdr-chara/LeaveFlow/actions/workflows/ci.yml/badge.svg)](https://github.com/cmdr-chara/LeaveFlow/actions/workflows/ci.yml)
[![Licenza: MIT](https://img.shields.io/badge/Licenza-MIT-1f789f.svg)](LICENSE)

Una demo full stack per la gestione di ferie e permessi costruita attorno a una domanda concreta: come possono i dipendenti richiedere un'assenza mentre i responsabili mantengono chiara, a colpo d'occhio, la disponibilità del team?

LeaveFlow copre l'intero flusso, dall'autenticazione e dalla validazione del saldo fino alle decisioni dei responsabili, tramite un'interfaccia Vue responsive e un'API REST Django.

![Accesso a LeaveFlow](docs/screenshots/login.png)

## Panoramica del prodotto

### Saldo annuale immediatamente leggibile

I dipendenti vedono subito i giorni disponibili, le prossime assenze e le richieste recenti. L'indicatore SVG del saldo resta leggero e rispetta le preferenze di movimento ridotto.

![Dashboard del dipendente](docs/screenshots/employee-dashboard.png)

### Richieste senza inseguire fogli di calcolo

Le richieste vengono validate in base alle date, alle sovrapposizioni e al saldo disponibile del dipendente. I filtri di stato rendono semplici da consultare sia le decisioni in attesa sia quelle concluse.

![Coda di approvazione del responsabile](docs/screenshots/manager-approvals.png)

### Notifiche in tempo reale basate sul ruolo

Django pubblica gli eventi relativi alle assenze soltanto dopo il completamento della transazione sul database. I responsabili ricevono le nuove richieste e i dipendenti ricevono le decisioni attraverso un feed persistente e deduplicato, aggiornato tramite Server-Sent Events autenticati.

![Notifiche in tempo reale](docs/screenshots/live-notifications.png)

### Disponibilità del team a colpo d'occhio

Responsabili e amministratori possono confrontare saldi e prossime assenze senza aprire calendari separati o i singoli profili dei dipendenti.

![Disponibilità del team](docs/screenshots/people.png)

## Funzionalità incluse

- autenticazione tramite token con ruoli dipendente, responsabile e amministratore;
- permessi e visibilità delle richieste limitati al team;
- richieste di ferie e permessi con validazione di date, sovrapposizioni e saldo;
- flussi di approvazione e rifiuto da parte dei responsabili;
- riepiloghi nella dashboard, filtri di stato e disponibilità del team;
- API REST, migrazioni del database, dati demo e test automatici;
- interfaccia responsive con animazioni mirate e supporto a `prefers-reduced-motion`;
- localizzazione persistente italiano/inglese per date, plurali, ruoli, stati e notifiche;
- ambiente Docker Compose e CI con GitHub Actions;
- notifiche event-driven elaborate da un worker supervisionato Elixir/OTP e consegnate tramite un gateway TypeScript autenticato;
- consumer group Redis Streams, deduplicazione, feed persistenti e health check;
- log JSON strutturati con correlazione delle richieste, oscuramento dei dati sensibili e arresto controllato.

## Stack

```text
Vue 3 + TypeScript ──HTTP/Token──> Django REST Framework ──ORM──> PostgreSQL
       :5173                             :8000                      :5432
          │                                 │
          │ REST autenticato + SSE          └──eventi──> Redis Streams
          ▼                                                    │
Gateway notifiche TypeScript <──Redis Pub/Sub── worker Elixir/OTP
            :3000                           └──consumer group───┘
```

Frontend, backend, worker e gateway delle notifiche sono servizi indipendenti. Django pubblica gli eventi di dominio soltanto dopo il completamento della transazione sul database. Un processo Elixir/OTP supervisionato li consuma tramite un consumer group Redis, valida ogni evento, deduplica e persiste atomicamente le notifiche, quindi pubblica gli aggiornamenti in tempo reale. Il gateway TypeScript li riceve e li invia al client Vue tramite Server-Sent Events autenticati. Ogni token del client viene verificato con Django, evitando di mantenere un secondo sistema di identità.

Docker Compose avvia tutti i servizi insieme a PostgreSQL e Redis. SQLite resta disponibile per lo sviluppo rapido del backend e per i test; quando `REDIS_URL` non è configurato, la pubblicazione degli eventi viene disattivata senza compromettere il flusso principale di gestione delle assenze.

## Deployment Kubernetes

Il repository include anche un deployment Kubernetes locale in
[`deploy/k8s`](deploy/k8s). La configurazione rispecchia la topologia Compose,
con StatefulSet per PostgreSQL e Redis, Deployment per i tre servizi
applicativi, Service ClusterIP, PVC, init container, probe di salute, HPA e
budget di interruzione. Gli overlay opzionali aggiungono routing Ingress e
NetworkPolicy per le dipendenze. Consulta
[`deploy/k8s/README.md`](deploy/k8s/README.md) per la procedura con Minikube.

## Avviare la demo

L'unico prerequisito è Docker Desktop.

```bash
docker compose up --build
```

Apri [http://localhost:5173](http://localhost:5173).

| Ruolo | Username | Password |
|---|---|---|
| Dipendente | `employee` | `demo1234` |
| Responsabile | `manager` | `demo1234` |
| Amministratore | `admin` | `demo1234` |

I responsabili possono esaminare le richieste del proprio team. Gli amministratori possono inoltre usare Django Admin all'indirizzo [http://localhost:8000/admin/](http://localhost:8000/admin/).

## Osservabilità

Il gateway TypeScript produce log JSON elaborabili automaticamente tramite Pino. Le voci HTTP includono metodo, percorso, stato, tempo di risposta e un `X-Request-Id`; se il client o un reverse proxy fornisce già un request ID, questo viene propagato nella risposta. Gli header di autorizzazione vengono oscurati.

Il worker Elixir è supervisionato da OTP e registra gli identificativi delle entry Redis e i conteggi di consegna, non i dati personali dei dipendenti:

```text
[info] Processed leave event entry=1748-0 delivered=1
```

Per seguire il servizio in locale:

```powershell
docker compose logs -f notification-worker notifications
```

Nel gateway, `LOG_LEVEL` può essere impostato su `debug`, `info`, `warn` oppure `error`. L'endpoint `/health` restituisce `503` quando Redis non è disponibile, permettendo a Docker o a un orchestratore di non indirizzare traffico verso un'istanza degradata.

## Avvio senza Docker

Backend:

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python backend\manage.py migrate
.venv\Scripts\python backend\manage.py seed_demo
.venv\Scripts\python backend\manage.py runserver
```

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Worker e gateway delle notifiche (richiedono Redis):

```powershell
cd notification_worker
mix deps.get
$env:REDIS_URL="redis://localhost:6379"
mix run --no-halt

# In un secondo terminale:
cd notifications
npm install
$env:REDIS_URL="redis://localhost:6379"
$env:BACKEND_URL="http://localhost:8000"
npm run dev
```

## Verifica

La guida alle [verifiche dell'Area 3](docs/sqe/testing/AREA3-VERIFICATION.md) descrive i test isolati del gruppo con Playwright, le verifiche di accessibilità e sicurezza passiva e le misure con k6. I risultati finali, la decisione di rilascio e le istruzioni di consegna sono nel [rapporto di completamento](docs/sqe/COMPLETION-REPORT.md) e nella [guida alla consegna](docs/sqe/SUBMISSION.md).

```powershell
.venv\Scripts\python backend\manage.py test leave
cd frontend
npm run build
cd ..\notification_worker
mix format --check-formatted
mix test
mix compile --warnings-as-errors
cd ..\notifications
npm run check
npm test
npm run build
```

La suite automatica copre:

- permessi Django, validazione delle sovrapposizioni, decisioni e instradamento dei destinatari;
- validazione e mapping degli eventi in Elixir, deduplicazione Redis atomica, confini di autenticazione e isolamento per utente;
- deduplicazione dall'evento di dominio fino alla persistenza e alla pubblicazione Redis Pub/Sub;
- consegna SSE autenticata tramite un vero server HTTP effimero;
- health check delle dipendenze degradate e propagazione del request ID;
- formattazione, test e compilazione Elixir con warning trattati come errori, oltre al controllo TypeScript rigoroso e alle build del gateway e di Vue.

## Ambito e compromessi

- I fine settimana sono esclusi dal conteggio delle ferie; le festività nazionali non sono ancora modellate.
- La gestione di utenti e team avviene tramite Django Admin, così l'interfaccia del prodotto può concentrarsi sul flusso delle assenze.
- L'autenticazione a token attuale è adeguata a una demo locale. In produzione servirebbero politiche di scadenza e revoca, cookie sicuri o un altro sistema di sessione più robusto.
- Redis Streams garantisce una consegna durevole at-least-once e lo store delle notifiche deduplica ogni coppia evento/destinatario. Una distribuzione di produzione aggiungerebbe anche una dead-letter queue e metriche per gli eventi ripetutamente non validi.
- I dati demo possono essere ripristinati in qualsiasi momento con `python backend/manage.py seed_demo`.

I prossimi sviluppi naturali includono un audit log, calendari delle festività, delega temporanea delle approvazioni, esportazione verso calendari e SSO.

## Licenza

LeaveFlow è distribuito con [licenza MIT](LICENSE).
