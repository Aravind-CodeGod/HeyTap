# HeyTap: Admin Requirements for Flight Booking

This document covers the admin side of the flight booking module. It follows `assest/complete_skill.md` and `assest/techStack.md`. If they conflict with this document, they win.

## 1. Scope and roles

In scope: managing airports, airlines, flights, fares, flight bookings, reports and CSV exports.

Out of scope for now: live airline inventory, payment gateway, and refunds that move real money. All flight data is demonstration data and must be labelled so in the UI.

| Role | Can do |
|---|---|
| Admin | Everything in this module |
| Support staff (optional) | View flights and bookings, request cancellations |
| Customer | No access to admin pages or APIs |

Every admin API checks the role on the backend. Hiding a button is not enough.

## 2. Features

### 2.1 Login and dashboard
- Admin login with hashed password, session timeout and rate limit.
- Dashboard: today's departures, bookings by status, recent admin activity.

### 2.2 Airports and airlines
- Add, edit, deactivate, search.
- Airport IATA code is 3 letters and unique. Airline code is 2 characters and unique.

### 2.3 Flights
- Add, edit, cancel, search and filter by route, date, airline and status.
- Fields: flight number, airline, origin, destination, departure, arrival, cabin class, total seats, base fare, taxes, status.
- Origin and destination must differ. Arrival must be after departure (compare with time zones).
- Seats and fares cannot be negative. Total seats cannot drop below seats already booked.
- A flight with bookings is cancelled, never deleted.

### 2.4 Bookings
- List, search by reference, passenger or flight, and filter by status and date.
- View passengers, fare breakdown and status history.
- Statuses: `pending`, `confirmed`, `cancelled`, `failed`.

| From | Allowed next |
|---|---|
| pending | confirmed, cancelled, failed |
| confirmed | cancelled |
| cancelled, failed | none |

- A change to `cancelled` or `failed` needs a reason and releases the held seats once.
- `confirmed` means a demonstration confirmation and is shown that way.

### 2.5 Reports and CSV export
- Export flights, bookings and booking history, respecting the current filters.
- UTF-8, headers, ISO 8601 dates.
- No passwords, tokens, card data or passport numbers. Cells starting with `= + - @` are escaped to block spreadsheet formula injection.

### 2.6 Audit log
- Record who, what, when, record ID, and old and new values for every change.
- Read only in the UI.

## 3. Data (JSON files)

| File | Key fields |
|---|---|
| `airports.json` | id, iata, name, city, country, timezone, active |
| `airlines.json` | id, code, name, active |
| `flights.json` | id, flight_no, airline_id, origin_id, destination_id, departure_at, arrival_at, cabin_class, total_seats, booked_seats, base_fare, taxes, currency, status |
| `flight_bookings.json` | id, reference, flight_id, user_id, passengers[], amount, status, status_history[], created_at |
| `audit_log.json` | id, actor_id, action, target_id, changes, at |

Money is stored as whole paise (integers). All writes go through `json_store.py` with file locking, atomic replace and backup.

## 4. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/admin/login`, `/api/admin/logout` | Session |
| GET | `/api/admin/dashboard` | Summary |
| GET, POST | `/api/admin/airports`, `/api/admin/airlines` | List, create |
| PATCH | `/api/admin/airports/<id>`, `/api/admin/airlines/<id>` | Edit, deactivate |
| GET, POST | `/api/admin/flights` | List, create |
| GET, PATCH | `/api/admin/flights/<id>` | View, edit, cancel |
| GET | `/api/admin/bookings`, `/api/admin/bookings/<id>` | List, view |
| PATCH | `/api/admin/bookings/<id>/status` | Change status |
| GET | `/api/admin/export/<dataset>.csv` | Download |
| GET | `/api/admin/audit` | Audit log |

Response shape: `{"ok": true, "data": {}}` or `{"ok": false, "error": {"code": "", "message": ""}}`. State-changing requests need a CSRF token.

## 5. Folder structure

Files marked `*` are shared with other modules. Tell the whole team before changing them.

```
heyTap/
├── frontend/
│   ├── index.html *
│   ├── pages/admin/
│   │   ├── login.html
│   │   ├── dashboard.html
│   │   └── flights/
│   │       ├── airports.html
│   │       ├── airlines.html
│   │       ├── flights.html
│   │       ├── bookings.html
│   │       └── audit.html
│   ├── assets/ *
│   ├── css/
│   │   ├── tokens.css *
│   │   ├── base.css *
│   │   ├── typography.css *
│   │   ├── components.css *
│   │   ├── layout.css *
│   │   ├── responsive.css *
│   │   └── admin.css
│   └── js/
│       ├── app.js *
│       ├── api.js *
│       ├── components/ *        (table, modal, toast)
│       ├── utils/ *
│       └── modules/admin/flights/
│           ├── airports.js
│           ├── airlines.js
│           ├── flights.js
│           ├── bookings.js
│           └── audit.js
├── backend/
│   ├── app.py *
│   ├── config.py *
│   ├── routes/admin/flights/
│   ├── services/flights/
│   ├── models/flights/
│   ├── storage/
│   │   ├── json_store.py *
│   │   ├── data/
│   │   └── backups/
│   ├── exports/flights_csv.py
│   ├── middleware/ *            (auth, roles, CSRF)
│   └── utils/ *
├── tests/flights/
├── requirements.txt *
├── README.md *
└── .gitignore *
```

Keep real passenger data, `data/` and `backups/` out of Git.

## 6. Screen rules
- Brand tokens only: Blue `#1646A0` for actions, Red `#E31E36` for emphasis.
- Plus Jakarta Sans for headings and buttons, Inter for tables and forms.
- Every table has search, filters, pagination, and loading, empty and error states.
- Cancelling asks for confirmation.
- Works on mobile without page-level sideways scrolling.

## 7. Done when
- [ ] A non-admin gets 401 or 403 on every admin API.
- [ ] Invalid flight data is rejected by the backend with a clear message.
- [ ] Two simultaneous bookings cannot oversell the last seat.
- [ ] A double-click or retry does not create a duplicate record.
- [ ] Cancelling releases seats exactly once.
- [ ] Data survives a server restart.
- [ ] CSV exports open correctly and contain no sensitive fields.
- [ ] Every change appears in the audit log.
