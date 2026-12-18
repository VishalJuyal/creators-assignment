# Design inventory and verification

Reference file: https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment

Inspected sections: `01 — Creator Registration & Login` and `Bookings`.

Verified frame references:

- `1:1770`: Sign In or Sign Up — filled email state.
- `1:1583`: Profile Completion — initial state (1440 × 960).
- `1:1888`: Profile Completion — filled/photo state.
- `1:1909`: Creator Website — Preview + Customize.
- `3:3860`: Calls — Landing (Fans), 1440 × 1024.
- `3:4092`: Calls — Fan request details side panel.
- `3:6514`: Availability — weekly hours and booking settings, 1440 × 1024.

The layer inventory also showed invalid email, incorrect password, weak password, OTP error, password recovery/check-inbox, taken username, image upload/crop errors, first-time bookings, declining/refunding, upcoming-call menu/join notifications, add/copy hours, unavailable dates, saving/saved, and unsaved-change dialogs. These are represented as interactive states rather than separate static pages.

Desktop references use a 264px light-grey sidebar, white cards, thin neutral borders, dark buttons, compact metadata, and purple accents on onboarding/website customization. The project uses responsive breakpoints at 1250, 1050, 900, 700, and 380px. Phone views adapt navigation into a drawer and stack form/dashboard sections.

## Fidelity boundaries

This is a Figma-based implementation, not a certified pixel-perfect export of every frame. Main layouts and inspected states were recreated from the public viewer. Exact token measurements/asset export were not available through an authenticated Figma developer session. Separate mobile frames were not confirmed, so the mobile layout is an implementation choice. Pricing and call-room controls extend the shown states to make the demo navigable. Inactive sidebar modules are intentionally explained rather than represented by unrelated invented pages.

The website preview photos are substitutes, sourced from:

- https://images.unsplash.com/photo-1506126613408-eca07ce68773 (yoga cover)
- https://images.unsplash.com/photo-1517841905240-472988babdf9 (profile sample)

Some public Figma image downloads were inspected but did not correspond to these visible photos; they are not included in the project. Exact source photo exports would be needed to eliminate these differences.

## Validation performed

- Production build and TypeScript compilation.
- Six automated domain tests: valid schedule, out-of-order overlapping slots, adjacent slots, reversed/empty enabled hours, disabled days, accept/decline isolation.
- Browser: existing-account wrong/correct password; phone wrong/correct OTP; reserved username; uploaded photo and crop; website font/color saved; request details/accept/decline; copy Monday hours to Sunday; unsaved changes on switching tab; saved blocked date range; mobile menu.
- Viewport measurements: desktop 1440px and mobile 390px; bookings also checked at 320px with no horizontal overflow.
- Live Clerk, Google/Apple provider setup, real SMS, financial transactions, and live calls were not tested or performed.
