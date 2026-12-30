# HeyTap flight integration

Run the [Flask application](../README.md) for shared server data. For the standalone UI preview only, run python -m http.server 8087 --bind 127.0.0.1 from this frontend directory. The static preview stores fictional data in sessionStorage and does not authenticate anyone or synchronize with Flask.

## Merge boundaries

- Customer search starts in index.html and js/modules/flights/customer.js. Keep the customer styles scoped to that entry. Fragment navigation handles search, results, traveller information, seats, review, booking history and itineraries.
- Admin pages under pages/admin/ use js/app.js and js/modules/admin/flights/. The data-page attribute selects the admin view.
- Both entry points use the same local fonts, design tokens, components, native dialog and API adapter. Preserve relative paths when integrating. Load admin-specific CSS only on admin pages.
- The Flask app in backend/app.py registers the flight_admin and flight_customer Blueprints. Keep role enforcement, CSRF, host restrictions, session configuration and storage initialization when merging. Extend TRUSTED_HOSTS deliberately for an integrated host.
- Flask renders flight-mode=api and a csrf-token meta element. Serving raw HTML without those values selects the standalone demo. Never publish the static preview as an authenticated application.

## Customer API

Responses use ok and data or ok=false with error.code and error.message. Use same-origin cookies, application/json and the X-CSRF-Token header on writes. GET /api/session returns the current csrf_token. Send fictional names only.

| Method | Path | Contract |
| --- | --- | --- |
| GET | /api/flights | Airports, airlines, flights, occupied seat labels by flight ID and the guest's bookings |
| GET | /api/flight-bookings | Only the guest's bookings |
| POST | /api/fare-watches | Save the lowest available non-stop fare for from, to, date, count and cabin. GET /api/flights includes the current guest's watches. |
| DELETE | /api/fare-watches/{id} | Stop tracking a fare for this guest |
| POST | /api/flight-bookings | Submit request_id, passengers and legs. Returns the booked legs |
| PATCH | /api/flight-bookings/{reference}/cancel | Submit a non-empty reason for this guest's future flight |

Use one request_id per checkout and reuse it for an unchanged retry. Each passenger is an object with a name. Each leg supplies flight_id, flight_no, airline_id, origin_id, destination_id, departure_at, arrival_at, cabin_class, fare per adult in paise including taxes and seats in passenger order. The server verifies the quote, active route, dates, seat capacity and assignments together. Repeated IDs with changed content return 409. The two legs of a round trip share a trip_id. No other guest's passenger information is included in these responses.

## Admin API

The customer checkout accepts trip_type values of one_way, round_trip, connection or multi_city. Multi-city supports two to four consecutive flights. One-way self-transfers use two flights with a 90–360 minute layover. Every leg has a separate reference and all legs are committed together. In-app tracking compares current non-stop fares to saved prices on refresh. No email is sent.

All paths below start with /api/admin. POST /setup is limited to local first launch. POST /login accepts email and password. POST /logout revokes the current admin session. Both authentication actions rotate CSRF tokens. All remaining routes require an active admin session.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /dashboard | Today's departures, booking counts and recent audit activity |
| GET, POST | /airports, /airlines, /flights | List or create |
| PATCH | /airports/{id}, /airlines/{id}, /flights/{id} | Update, deactivate or cancel |
| GET | /flights/{id}, /bookings, /bookings/{id} | Inspect inventory or bookings |
| PATCH | /bookings/{id}/status | Submit status and a reason when cancelled or failed |
| GET | /audit | Read-only audit log |
| GET | /export/{dataset}.csv | Download flights, bookings or booking_history |

List endpoints return arrays. Admin pages use client-side pagination. CSV and list filters accept q, date, status, origin_id, destination_id, airline_id or action where applicable. Departure dates use airport local time. Other dates use IST. Revenue is the demo value of confirmed bookings created that day. Timestamps use ISO 8601 and stored money is whole paise. The CSV writer exports allowlisted fields in UTF-8 with spreadsheet formula protection.
