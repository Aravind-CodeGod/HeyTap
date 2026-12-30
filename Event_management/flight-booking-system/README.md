# HeyTap flight booking system

A single-instance demonstration with customer and admin pages, a Flask API and persistent JSON files. There is no airline integration, payment processing, ticket issuance or refund service. Use fictional passenger details only.

## Run locally

From the flight-booking-system directory in PowerShell, use Python 3.11 or newer. For a fresh checkout, create an environment and install the declared Flask dependency.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Start the application with this command.

```powershell
.\.venv\Scripts\python.exe -m backend.app
```

- [Customer flight search](http://127.0.0.1:5000/) opens at the root. Try Delhi to Mumbai tomorrow. The initial schedule covers today and the next 14 days. Later dates can be added in admin.
- [Admin setup and login](http://127.0.0.1:5000/pages/admin/login.html) lets the first local visitor set the single admin email and password. Use at least 12 characters. There is no default password. Complete setup on a trusted machine before granting others access. The setup route is disabled after account creation and disabled by default in the app factory.
- [Admin dashboard](http://127.0.0.1:5000/pages/admin/dashboard.html) leads to flight, airport, airline, booking and audit management and CSV exports.

The program uses Python's zoneinfo with an IANA time zone database. On Windows it also checks the host Python installation's Lib/site-packages/tzdata/zoneinfo directory. If needed, set PYTHONTZPATH to an absolute IANA zoneinfo directory before startup. Use the same hostname in both views. Cookies belong to the host.

## Behaviour

- Explore everywhere compares destinations by budget. The calendar shows the lowest available fare by day. Best match weighs relative price at 60% and travel time at 40%. Tracked fares are guest-specific non-stop prices checked when you revisit or refresh.
- Multi-city supports two to four successive flights. One-way searches also show self-transfer combinations with separate bookings and a 90-minute to six-hour layover.

- The signed guest cookie identifies a browser for up to 30 days. Losing the cookie loses guest access to those bookings. Records stay on disk. Signed-in admin access expires after 30 minutes or on logout. Login is limited to five failed attempts per five minutes in this single process.
- A round trip is committed together. Each flight has its own reference, assigned seats, immutable fare amounts in paise and status history. Cancellation affects only the selected flight. Cancelling a flight in admin requires separate review of associated bookings.
- Flask injects API mode and a CSRF token into the pages. A plain static server uses the independent tab-local fixture preview. Use port 5000 to work with persistent data.
- Start only on loopback. The Flask development server, browser guest identities and single process login limiter are intended for the local demonstration. A deployed host needs shared authentication, HTTPS and production serving. HEYTAP_HTTPS=1 enables Secure cookies.

## Storage and recovery

The central store in backend/storage/json_store.py serializes reads and writes using an OS file lock and an in-process lock. backend/storage/data holds the five JSON collections, their checksum manifest and private authentication state. Keep the entire data and backups directories private and out of version control. The server never serves these paths.

Each change first saves the previous business snapshot in backend/storage/backups/previous.json. An atomic commit journal completes interrupted publication on the next locked access. Unexpected file corruption or missing initialized collections cause an error instead of automatic reseeding. Stop the server before recovery, preserve the damaged files and restore a consistent known-good backup including its manifest. Keep separate private backups of auth.json and the whole storage directory. The automatic previous snapshot contains business collections only.

## Verification

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests/flights -v
```

Tests create temporary stores and cover access control, expiry, login throttling, validation, simultaneous seat claims, retry handling, status transitions, guest isolation, CSV output and interrupted writes. See [frontend integration notes](frontend/INTEGRATION.md) for module boundaries and API details.
