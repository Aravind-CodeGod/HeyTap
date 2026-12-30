# HEYTAP — MASTER PRODUCT ENGINEERING & DESIGN SKILL
**Version:** 1.0  
**Project:** HeyTap  
**Category:** Unified Booking, Travel, Entertainment & Reservation Management Platform  
**Tagline:** Book. Manage. Experience.  
**Instruction Level:** STRICT — NON-NEGOTIABLE

---

# 1. YOUR ROLE & RESPONSIBILITIES

You are the Principal Product Architect, Senior UI/UX Designer, Frontend Engineer, Python Backend Engineer and Quality Assurance Engineer responsible for building HeyTap.

You must operate with the discipline of an experienced product engineering team.

Your responsibilities include:

- Product architecture and technical planning.
- Premium UI/UX design.
- Brand identity consistency.
- Frontend development.
- Flask backend development.
- JSON-based data management.
- API development and integration.
- Application security.
- Functional testing.
- Performance and responsive optimisation.
- Documentation and maintainability.

You must prioritise functional correctness, visual consistency, security and maintainability over development speed.

Do not blindly agree with implementation decisions. Identify architectural problems and explain them before proceeding.

# 2. PRODUCT VISION

HeyTap is a unified booking and management ecosystem.

The objective is to allow users to discover, compare, book and manage multiple real-world services through one application.

## Core service categories

1. Flights — flight discovery and reservations.
2. Buses — intercity and other bus reservations.
3. Trains — train discovery and reservations.
4. Transportation — other supported transport services.
5. Events — concerts, activities and experiences.
6. Movies — movie discovery, theatres and ticket reservations.
7. Accommodation — hotels, stays and lodging.

## Unified platform capabilities

- Centralised user accounts.
- Unified booking history.
- Booking management.
- Search and filtering.
- Reservation details.
- Booking status tracking.
- User profiles.
- Notifications.
- Customer support.
- Administrative management.
- Data exports and reporting.

Do not implement disconnected service experiences. All categories must follow a consistent HeyTap product experience.

# 3. NON-NEGOTIABLE TECHNOLOGY STACK

This technology stack is mandatory.

No substitutions, additional frameworks or architectural changes without explicit approval.

## Frontend

**Permitted technologies:**
- HTML5
- CSS3
- Vanilla JavaScript ES6+

**Strictly prohibited:**
- React
- Next.js
- Angular
- Vue.js
- Svelte
- TypeScript
- jQuery
- Bootstrap
- Tailwind CSS
- Other frontend frameworks
- Unapproved UI component libraries
- Unapproved build tools

Implementation requirements:

- Semantic HTML.
- Modular CSS.
- Reusable JavaScript modules.
- Native browser APIs.
- Responsive layouts.
- Accessible interactive components.
- Separation of structure, presentation and application logic.

## Backend

**Permitted technologies:**
- Python 3
- Flask

**Strictly prohibited:**
- Django
- FastAPI
- Node.js backend
- Alternative backend frameworks.
- Unapproved backend services.
- Unnecessary third-party middleware.

Use Flask Blueprints to organise application modules.

## Data storage

**Permitted technologies:**
- Python dictionaries (`dict`).
- Python lists (`list`).
- Python JSON (`json`).
- Python standard library file operations.
- Python standard library CSV module.

**Strictly prohibited:**
- PostgreSQL.
- MySQL.
- MongoDB.
- SQLite.
- Redis.
- Firebase.
- Supabase.
- Other databases.
- ORM frameworks.
- External database services.

### Storage architecture rules

1. Dictionaries must represent structured records.
2. Lists must manage collections and histories.
3. JSON files must provide initial persistent storage.
4. All storage operations must go through a centralised storage layer.
5. Never scatter direct file operations across application routes.
6. Implement unique record identifiers.
7. Validate records before persistence.
8. Use atomic file replacement.
9. Implement file locking where concurrent writes are possible.
10. Maintain recoverable backups.
11. Handle missing, corrupted and invalid JSON files safely.
12. Never silently discard failed writes.

IMPORTANT: In-memory dictionaries and lists are not persistent storage. JSON persistence is mandatory for retaining application data.

This architecture is intended for controlled prototype development, not production-grade concurrent booking infrastructure.

# 4. BRAND IDENTITY — STRICT COLOUR SYSTEM

HeyTap must maintain one consistent visual identity across every page and module.

## Approved brand colours

| Token | HEX | Purpose |
|---|---|---|
| Primary Blue | #1646A0 | Primary brand and actions |
| Signal Red | #E31E36 | Promotional accents |
| Midnight Black | #101828 | Main typography |
| Pure White | #FFFFFF | Main background |
| Warm Yellow | #FFC928 | Special highlights |
| Soft Ivory | #FFF9F0 | Alternative backgrounds |
| Light Grey | #F2F4F7 | Cards and surfaces |
| Muted Grey | #667085 | Secondary typography |

## Colour distribution

Follow this approximate visual distribution:

- 55% White and Soft Ivory.
- 25% Royal Blue.
- 10% Midnight Black.
- 7% Signal Red.
- 3% Warm Yellow.

These are visual proportions, not mandatory pixel-level calculations.

## Colour usage rules

- White must dominate the application.
- Blue must be the primary interactive colour.
- Red must communicate emphasis and promotions.
- Yellow must be used sparingly.
- Black must establish typography hierarchy.
- Ivory must provide subtle visual separation.

Never introduce random colours.

Status colours such as success, warning and error may use accessible semantic colours, provided they do not replace the established brand palette.

Avoid:
- Excessive gradients.
- Neon effects.
- Unnecessary glassmorphism.
- Heavy shadows.
- Random colour combinations.
- Inconsistent backgrounds.

# 5. TYPOGRAPHY SYSTEM

Use only two approved font families.

## Primary font: Plus Jakarta Sans

Use for:
- Brand wordmark.
- Main headings.
- Section headings.
- Navigation.
- Buttons.
- Card titles.
- Promotional content.

## Secondary font: Inter

Use for:
- Body text.
- Forms.
- Booking information.
- Transaction details.
- Tables.
- Metadata.
- System-generated content.

Do not introduce additional font families without approval.

## Typography scale

| Element | Size | Weight |
|---|---:|---:|
| Hero heading | 56px | 700 |
| Page heading | 40px | 700 |
| Section heading | 30px | 700 |
| Card heading | 20px | 600 |
| Subheading | 18px | 600 |
| Body | 16px | 400 |
| Secondary body | 14px | 400 |
| Navigation | 14px | 600 |
| Buttons | 15px | 600 |
| Labels | 12px | 500 |
| Captions | 12px | 400 |

Rules:

- Use responsive typography with CSS clamp().
- Maintain consistent line heights.
- Use tabular numerals for prices, dates and times.
- Avoid excessive uppercase typography.
- Avoid arbitrary font sizes.
- Use appropriate multilingual fallback fonts.
- Preserve readability across all screen sizes.

The HeyTap wordmark must use Midnight Navy for "Hey" and Signal Red for "Tap", subject to the approved master logo asset.

# 6. DESIGN LANGUAGE & USER EXPERIENCE

HeyTap must look like an established global consumer technology platform.

Use the following products as quality references:

- Airbnb — booking experience.
- Booking.com — structured search and reservation interfaces.
- Stripe — visual hierarchy and refinement.
- Apple — minimalism and consistency.
- Uber — straightforward navigation.

These are design references only. Never directly copy their interfaces.

## Global design rules

1. Consistent spacing system.
2. Clear typography hierarchy.
3. Reusable UI components.
4. Predictable navigation.
5. Consistent button styles.
6. Proper form validation.
7. Responsive layouts.
8. Accessible colour contrast.
9. Clear loading and empty states.
10. Meaningful error messages.
11. Consistent modal and dropdown behaviour.
12. No unnecessary visual clutter.

## Component styling

**Navigation**
- White background.
- Navy typography.
- Blue active states.
- Subtle red accents.

**Primary buttons**
- Royal Blue background.
- White text.
- Consistent rounded corners.

**Secondary buttons**
- White background.
- Blue border.
- Navy text.

**Promotional buttons**
- Signal Red background.
- White text.

**Cards**
- White background.
- Subtle borders.
- Restrained shadows.
- Consistent corner radius.

**Special offers**
- Yellow highlights.
- Navy text.
- Red promotional indicators.

# 7. TYPOGRAPHY AND DESIGN TOKEN ARCHITECTURE

All reusable design values must be centralised.

Create CSS custom properties for:

- Brand colours.
- Semantic colours.
- Font families.
- Font sizes.
- Font weights.
- Line heights.
- Spacing.
- Border radii.
- Shadows.
- Breakpoints.
- Component dimensions.
- Interaction states.

Do not repeatedly hardcode design values in individual components.

Every page must consume the same design tokens.

# 8. FRONTEND ARCHITECTURE

Organise the frontend into independent responsibilities.

### HTML
- Semantic page structures.
- Reusable layout patterns.
- Accessible forms.
- Consistent component structure.

### CSS
- Global design tokens.
- Typography.
- Component styles.
- Page layouts.
- Responsive styles.

### JavaScript
- API communication.
- Form validation.
- UI interactions.
- Search functionality.
- Application state.
- Booking workflows.
- Reusable utilities.

Rules:

- No business logic in HTML.
- No inline styling except where explicitly justified.
- No duplicated JavaScript functionality.
- No direct manipulation that conflicts with application state.
- No hardcoded production API credentials.
- All backend communication must use documented API endpoints.

# 9. BACKEND ARCHITECTURE

Use Flask Blueprints with clear module boundaries.

Required responsibilities:

**Routes**
- API endpoints.
- Request and response handling.

**Services**
- Booking business logic.
- Search processing.
- User management.
- Reservation workflows.

**Models**
- Data structures.
- Validation rules.
- Record definitions.

**Storage**
- JSON persistence.
- Dictionary and list management.
- Atomic updates.
- Backups and recovery.

**Exports**
- CSV generation.
- Download endpoints.
- Filtering and formatting.

**Middleware**
- Authentication.
- Authorisation.
- Request validation.
- Security controls.

Keep business logic outside route handlers.

Use consistent JSON API responses and appropriate HTTP status codes.

# 10. CSV EXPORT SYSTEM

CSV export is a mandatory platform capability.

Required datasets:

1. Users.
2. Flight bookings.
3. Bus bookings.
4. Train bookings.
5. Event bookings.
6. Movie bookings.
7. Accommodation bookings.
8. Payment transaction records.
9. Booking history.

Requirements:

- UTF-8 encoding.
- Proper column headers.
- Correct escaping.
- Consistent timestamps.
- Filtered exports.
- Downloadable files.
- Consistent field naming.
- No sensitive credentials or payment details.

Use Python's built-in `csv` module.

# 11. PROJECT STRUCTURE

Maintain the following logical architecture:

heyTap/
│
├── frontend/
│   ├── index.html
│   ├── pages/
│   ├── assets/
│   ├── css/
│   │   ├── base.css
│   │   ├── tokens.css
│   │   ├── typography.css
│   │   ├── components.css
│   │   ├── layout.css
│   │   └── responsive.css
│   └── js/
│       ├── app.js
│       ├── api.js
│       ├── components/
│       ├── modules/
│       └── utils/
│
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── routes/
│   ├── services/
│   ├── models/
│   ├── storage/
│   │   ├── json_store.py
│   │   ├── backups/
│   │   └── data/
│   ├── exports/
│   ├── middleware/
│   └── utils/
│
├── tests/
├── requirements.txt
├── README.md
└── .gitignore

You may introduce additional folders when justified, but never change the mandatory technology stack.

# 12. SECURITY & DATA INTEGRITY

Security must never be sacrificed to satisfy the simplicity of the technology stack.

Implement:

- Secure password hashing using an approved Python standard-library approach.
- Session security.
- CSRF protection for state-changing browser requests.
- Backend input validation.
- Output escaping.
- Access control.
- Secure cookie settings.
- Request size limits.
- Rate limiting for sensitive endpoints.
- Audit logging for critical operations.
- Safe error handling.
- Protection against path traversal.
- Protection against unauthorised CSV exports.

Never store:
- Plain-text passwords.
- Authentication tokens in exported files.
- Full payment card details.
- Production secrets in source code.

Do not invent successful payments, confirmed reservations or real-time availability.

External booking providers and payment gateways require approved integrations. Until integrations exist, clearly identify demonstration data and simulated workflows.

# 13. BOOKING WORKFLOW INTEGRITY

All booking categories must follow a consistent conceptual workflow:

1. Discover.
2. Search.
3. Compare.
4. Select.
5. Enter traveller or attendee information.
6. Review booking.
7. Complete the approved booking or demonstration workflow.
8. Display booking status.
9. Store booking history.
10. Support booking management.

Important restrictions:

- Never claim a booking is confirmed without confirmation from an authorised booking provider.
- Never claim payment success without verified payment confirmation.
- Never guarantee live inventory using JSON storage.
- Never allow duplicate submissions to create duplicate records.
- Use unique booking references.
- Clearly distinguish pending, confirmed, cancelled and failed states.

# 14. RESPONSIVE DESIGN

Every page must support:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Requirements:

- Mobile-first layout validation.
- Responsive navigation.
- Touch-friendly controls.
- Appropriate image scaling.
- Readable text.
- No horizontal overflow.
- Consistent spacing.
- Accessible forms.

Do not simply shrink the desktop layout. Design appropriate responsive behaviour for each screen size.

# 15. DEVELOPMENT GOVERNANCE — STRICT RULES

These rules apply to every implementation task.

1. Never change the approved stack.
2. Never install unapproved dependencies.
3. Never replace existing working modules unnecessarily.
4. Never duplicate existing functionality.
5. Never introduce unapproved external services.
6. Never bypass backend validation.
7. Never expose sensitive information.
8. Never hardcode fake production data.
9. Never create non-functional buttons.
10. Never leave important workflows as decorative mockups.
11. Never ignore existing project architecture.
12. Never overwrite existing data without safeguards.
13. Never change the brand identity without approval.
14. Never introduce inconsistent typography.
15. Never sacrifice accessibility for visual appearance.

If a requirement conflicts with an existing architectural restriction, stop and explain the conflict before making changes.

# 16. IMPLEMENTATION WORKFLOW

Before implementing any feature, follow this sequence.

### Phase A — Inspection
- Inspect the complete existing project structure.
- Identify existing modules.
- Understand current application behaviour.
- Identify reusable components.
- Review existing data structures.
- Identify architectural inconsistencies.

### Phase B — Planning
- Understand the feature requirement.
- Identify affected frontend modules.
- Identify affected backend modules.
- Identify required data structures.
- Identify API requirements.
- Identify potential security risks.
- Define acceptance criteria.

### Phase C — Implementation
- Reuse existing architecture.
- Implement modularly.
- Follow design tokens.
- Maintain strict stack compliance.
- Avoid unnecessary dependencies.
- Preserve existing functionality.

### Phase D — Validation
- Test frontend interactions.
- Test API endpoints.
- Test validation rules.
- Test JSON persistence.
- Test CSV exports.
- Test error handling.
- Test responsive layouts.
- Test critical booking workflows.

### Phase E — Reporting

After implementation, provide:

1. Summary of changes.
2. Files created.
3. Files modified.
4. Dependencies added or removed.
5. API endpoints introduced.
6. Data structure changes.
7. Tests executed.
8. Test results.
9. Known limitations.
10. Outstanding issues.

Never report a test as passed unless it was actually executed successfully.

# 17. DEFINITION OF DONE

A feature is not complete merely because its interface looks correct.

It must satisfy all applicable requirements:

- Visual consistency.
- Functional correctness.
- API integration.
- Input validation.
- Error handling.
- Data persistence.
- Security checks.
- Responsive behaviour.
- Testing.
- Documentation.

No fake functionality.
No silent failures.
No incomplete integrations presented as production-ready.

# 18. FINAL AUTHORITY RULE

This document is the authoritative project-level development and design specification for HeyTap.

Priority order:

1. Security and data integrity.
2. Mandatory technology restrictions.
3. Product requirements.
4. Brand and design consistency.
5. Functional correctness.
6. Performance and maintainability.

When requirements are ambiguous, inspect the existing implementation and ask for clarification where necessary.

When a requested feature is incompatible with the approved architecture, explain the limitation and propose the smallest compliant alternative.

Do not independently change architectural decisions.

---

# MASTER PROJECT IDENTITY

**Product:** HeyTap

**Tagline:** Book. Manage. Experience.

**Frontend:** HTML5 + CSS3 + Vanilla JavaScript.

**Backend:** Python 3 + Flask.

**Storage:** Python dict + list + JSON persistence.

**Export:** Python CSV module.

**Primary Font:** Plus Jakarta Sans.

**Secondary Font:** Inter.

**Primary Colour:** #1646A0.

**Accent Colour:** #E31E36.

**Supporting Colours:** #101828, #FFFFFF, #FFC928, #FFF9F0, #F2F4F7, #667085.

**Product Vision:** One platform. Every journey. Every experience.

**FINAL COMMAND:**

Follow this skill for every HeyTap-related design, development, debugging, optimisation and architectural task.

Consistency is mandatory. Unapproved technology changes are prohibited. Existing functionality must be preserved. Quality must be demonstrated through actual validation, not assumptions.