# HeyTap – Strict Technology Stack & Development Rules

## 1. Mandatory Technology Stack

The following technology stack is mandatory for the entire HeyTap application.

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript (ES6+)

Strict restrictions:
- No React.
- No Next.js.
- No Angular.
- No Vue.js.
- No Svelte.
- No TypeScript.
- No frontend frameworks.
- No unnecessary UI component libraries.
- No build tools unless explicitly approved.

Use semantic HTML, modular CSS and clean JavaScript.

### Backend
- Python 3
- Flask

Strict restrictions:
- Flask is the only permitted backend framework.
- No Django.
- No FastAPI.
- No Node.js backend.
- No additional backend frameworks.
- No unnecessary middleware or external services.

Use Flask Blueprints to organise application modules and maintain separation of responsibilities.

### Data Storage & Cache Architecture

For the initial version, use native Python data structures and JSON-based persistence.

Permitted:
- Python dictionaries (`dict`)
- Python lists (`list`)
- Python JSON (`json`)
- Python standard library modules for file handling and CSV export.

Strict restrictions:
- No PostgreSQL.
- No MySQL.
- No MongoDB.
- No SQLite.
- No Redis.
- No Firebase.
- No Supabase.
- No external database services.
- No ORM libraries.

Storage requirements:
1. Use dictionaries for structured records and key-value data.
2. Use lists for collections and transaction histories.
3. Use JSON files for structured persistence.
4. Implement a centralised data management layer.
5. Support loading and saving data safely.
6. Implement validation before writing data.
7. Prevent accidental data loss during file updates.
8. Provide CSV export functionality for relevant datasets.
9. Support CSV downloads through Flask endpoints.
10. Maintain unique identifiers for all records.

Important: Do not treat in-memory dictionaries and lists as durable storage. Persist important changes to JSON files. Use atomic file replacement, appropriate locking and backups to reduce corruption and data-loss risks.

## 2. CSV Export Requirements

Every major data module must support CSV export.

Required export modules:
- Users
- Flight bookings
- Bus bookings
- Train bookings
- Event bookings
- Movie bookings
- Accommodation bookings
- Payments and transaction records
- Booking history

Requirements:
- Proper column headers.
- UTF-8 encoding.
- Consistent date and time formats.
- Correct escaping of commas and special characters.
- Downloadable CSV files.
- Filtered exports where applicable.
- No exposure of passwords, authentication tokens or sensitive payment information.

Use Python's built-in `csv` module.

## 3. Frontend Architecture

Organise the frontend into:

- HTML: page structure and semantic components.
- CSS: visual styling, layouts, responsive behaviour and design tokens.
- JavaScript: application interactions, API integration and state management.

Use a modular folder structure.

Do not mix application logic, styling and HTML structure unnecessarily.

## 4. Backend Architecture

Use Flask with a modular structure:

- Routes: API endpoints.
- Services: business logic.
- Models: data structures and validation.
- Storage: JSON read/write operations.
- Exports: CSV generation.
- Middleware: authentication and request validation.

Use REST-style API endpoints.

Implement:
- Input validation.
- Error handling.
- Authentication and role-based authorisation.
- Request logging.
- Consistent API responses.
- Secure session management.
- Rate limiting for sensitive endpoints.

## 5. Project Structure

heyTap/
│
├── frontend/
│   ├── index.html
│   ├── pages/
│   ├── assets/
│   ├── css/
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── layout.css
│   │   └── responsive.css
│   └── js/
│       ├── app.js
│       ├── api.js
│       ├── components/
│       └── modules/
│
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── routes/
│   ├── services/
│   ├── models/
│   ├── storage/
│   │   ├── json_store.py
│   │   └── data/
│   ├── exports/
│   ├── middleware/
│   └── utils/
│
├── tests/
├── requirements.txt
├── README.md
└── .gitignore

## 6. Mandatory Development Rules

1. Never change the approved technology stack without explicit permission.
2. Never introduce additional frameworks.
3. Never install unnecessary third-party packages.
4. Prefer Python and browser-native capabilities.
5. Keep frontend and backend responsibilities separate.
6. All frontend/backend communication must use documented APIs.
7. Keep business logic out of frontend JavaScript.
8. Centralise data access and persistence.
9. Never hardcode production credentials.
10. Never expose sensitive information in JSON or CSV exports.
11. Validate every input on the backend.
12. Write tests for all critical booking and transaction operations.
13. Maintain consistent naming conventions.
14. Keep the application modular and maintainable.
15. Document every new dependency and obtain approval before adding it.

## 7. Important Architecture Limitations

This JSON-based storage approach is intended for a prototype or controlled, single-instance deployment.

It is not suitable for a production multi-user booking platform with concurrent reservations, payment processing, inventory allocation and transactional consistency.

Do not simulate secure payment processing or real-time inventory guarantees using JSON files.

Any future migration to a proper database requires explicit approval.

## 8. Final Instruction

Before implementing any feature:

1. Inspect the existing project structure.
2. Verify compliance with the approved stack.
3. Reuse existing modules.
4. Avoid unnecessary rewrites.
5. Implement the smallest maintainable solution.
6. Run relevant tests.
7. Report changed files, dependencies and test results.

**NON-NEGOTIABLE STACK**

Frontend: HTML + CSS + Vanilla JavaScript

Backend: Python + Flask

Storage: Python dict + list + JSON

Export: Python CSV module

No alternative frameworks, databases or technology substitutions without explicit approval.