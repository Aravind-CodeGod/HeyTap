# HeyTap – Complete Typography Design System

Act as a senior typography specialist and product design system architect.

Create a professional, scalable typography system for **HeyTap**, a unified travel, transportation, entertainment and accommodation booking platform.

The typography must communicate:
- Trust and reliability
- Modern technology
- Premium consumer experience
- Simplicity and accessibility
- Global brand identity

## 1. Primary Font Family

Use **Plus Jakarta Sans** as the primary typeface.

Why:
- Modern geometric character.
- Excellent readability.
- Friendly yet professional appearance.
- Strong heading and branding potential.
- Suitable for modern SaaS and consumer applications.

Use **Inter** as the secondary typeface for:
- Dense booking information.
- Tables and structured data.
- Booking references.
- Transaction details.
- Form inputs and system-generated content.

Do not introduce additional font families without a strong functional reason.

## 2. Typography Hierarchy

Establish the following type scale.

| Element | Font | Size | Weight |
|---|---|---:|---:|
| Hero heading | Plus Jakarta Sans | 56px | 700 |
| Page heading | Plus Jakarta Sans | 40px | 700 |
| Section heading | Plus Jakarta Sans | 30px | 700 |
| Card heading | Plus Jakarta Sans | 20px | 650 |
| Subheading | Plus Jakarta Sans | 18px | 600 |
| Body text | Inter | 16px | 400 |
| Secondary text | Inter | 14px | 400 |
| Navigation | Plus Jakarta Sans | 14px | 600 |
| Button text | Plus Jakarta Sans | 15px | 600 |
| Labels | Inter | 12px | 500 |
| Captions | Inter | 12px | 400 |

Use available font weights rather than assuming unsupported weights.

## 3. Brand Wordmark

Design the HeyTap wordmark with:
- Customised geometric sans-serif lettering.
- Strong and balanced letter spacing.
- Clear distinction between Hey and Tap.
- Midnight navy for Hey.
- Signal red for Tap.
- Consistent visual proportions.

The wordmark must remain recognisable without gradients or decorative effects.

## 4. Typography Across the Application

**Homepage**
- Large, confident hero headings.
- Clear section headings.
- Short and readable descriptions.
- Strong visual hierarchy.

**Booking interface**
- Highly readable search labels.
- Clear origin and destination information.
- Prominent departure and arrival times.
- Strong price hierarchy.
- Distinct booking statuses.

**Flight and transport results**
- Large departure and arrival times.
- Medium-weight location names.
- Compact airline and operator details.
- Clear fare and availability information.

**Events and movies**
- Bold titles.
- Clear venue and date information.
- Readable pricing and availability.

**Accommodation**
- Prominent property names.
- Readable location and rating details.
- Clear pricing and booking information.

**User dashboard**
- Consistent heading hierarchy.
- Compact metadata.
- Clear status indicators.
- Accessible transaction details.

## 5. Typography Behaviour

Implement:
- Responsive typography using CSS clamp().
- Consistent line heights.
- Controlled letter spacing.
- Proper text truncation.
- Accessible contrast.
- Clear focus and interaction states.
- Tabular numerals for prices, dates, times and booking references.
- Proper multilingual fallback fonts for Indian and international languages.

## 6. Design System Implementation

Create reusable typography tokens:

- font-family-primary
- font-family-secondary
- font-size-display
- font-size-heading-xl
- font-size-heading-lg
- font-size-heading-md
- font-size-body-lg
- font-size-body-md
- font-size-body-sm
- font-size-caption
- font-weight-regular
- font-weight-medium
- font-weight-semibold
- font-weight-bold
- line-height-heading
- line-height-body

Ensure all components use these shared tokens instead of arbitrary font sizes.

## 7. Final Design Objective

HeyTap must have a distinctive typography identity that looks comparable in quality to Airbnb, Stripe, Apple and Uber.

Prioritise readability over decoration.

Do not use excessive bold typography, unnecessary uppercase text, decorative fonts or inconsistent font sizes.

Deliver a complete typography specification covering desktop, tablet and mobile interfaces.

Brand: HeyTap
Tagline: Book. Manage. Experience.