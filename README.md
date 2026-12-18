# Creators.app — Frontend assignment

A standalone Next.js implementation of the supplied creator login, onboarding, bookings, and availability flows. Desktop layouts follow the Figma reference; mobile layouts are responsive adaptations because separate mobile frames were not confirmed in the supplied file.

**Live demo:** https://creators-assignment.vercel.app

**Design:** https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment

## Run locally

Requires Node.js 22.22+ and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3005. No API keys, database, paid plan, or external service is needed for the default demo.

```sh
npm run build
npm start
npm test
npm run typecheck
```

The lockfile pins installed dependencies. `npm run format` formats source files.

## Demo walkthrough

- Existing account: **aanya@example.com**, password **Creator123!**.
- New account: any other valid email, then a password with at least 8 characters.
- Phone / email verification: **123456**. Other codes show the error state.
- Recovery: request a code, enter **123456**, and choose a new password. This previews recovery; the fixed demo account password remains `Creator123!`.
- Google / Apple buttons preview onboarding in demo mode. They do not claim to authenticate a social account.
- Finish your profile, upload/crop a photo, customize the website, then go to the dashboard.
- Accept/decline requests, inspect details, reschedule/cancel upcoming calls, and view history.
- Under **Preview other states**, preview the first-time introduction and join-call window. The call room is a UI preview; it never accesses camera/microphone.
- Change weekly hours, copy hours, block dates, edit booking rules/prices, and save. Invalid/overlapping slots are rejected; navigating away with unsaved edits prompts you.
- Use **Reset demo** in the sidebar account menu to restore sample data.

Demo profiles, bookings, settings, and appearance are stored only in this browser under `creators:v1:*`. Demo mode is not authentication or a production booking backend. Calls, payments/refunds, notifications, username availability, and AI conversations are simulated. New demo accounts and passwords are not stored. Sample dates/timers intentionally match the design rather than a live scheduling clock.

## Optional real Clerk authentication

The custom Figma-style forms have a Clerk adapter. Copy `.env.example` to `.env.local` and set the publishable/secret keys from your own Clerk application. Do not commit `.env.local`.

In Clerk:

1. Enable email sign-up/sign-in and password authentication.
2. Enable email verification codes. Require only the fields handled by this flow; profile names are collected after authentication. Store the creator username as profile metadata.
3. Enable the Google connection. Configure the required provider credentials for your deployment according to Clerk's dashboard.
4. Apple needs its own provider configuration. The button displays Clerk's error if that connection is unavailable; it is not silently faked in Clerk mode.
5. Register the deployment domain and allow `/sso-callback` as the OAuth callback. The application uses `/login` for sign-in/sign-up and `/onboarding` after social authentication.

With keys configured, protected pages enforce Clerk authentication on the server. Email/password sign-in, email verification, password reset, Google/Apple OAuth redirect, and email-based second-factor handling are wired through Clerk's supported custom-flow API. These integrations compile but **were not exercised against a live Clerk application**, since no keys were provided. Extra MFA strategies/session tasks beyond the implemented email-code flow require additional UI.

**No paid SMS is enabled.** Real phone auth is disabled by default in Clerk mode. For development-only testing, configure a Clerk development instance, enable phone sign-in and the appropriate SMS countries/test numbers, then set `NEXT_PUBLIC_ENABLE_PHONE_AUTH=true`. Production phone authentication requires Clerk's paid offering; leave the flag false for a free production deployment. The standalone demo preserves the complete phone-screen/OTP interaction without sending SMS.

Clerk references:

- https://clerk.com/docs/guides/configure/auth-strategies/sign-up-sign-in-options
- https://clerk.com/docs/guides/development/custom-flows/authentication/legacy/email-password

Booking data remains local demo data even when Clerk is enabled. A database, payment provider, conferencing integration, globally unique username service, and actual booking notifications are outside this frontend assignment.

## Deploy to Vercel

1. Push this **folder as its own GitHub repository**.
2. Import the repository into Vercel; select the Next.js preset.
3. Use the default `npm run build` build command.
4. Leave Clerk variables empty for the reviewer-friendly demo, or configure your Clerk keys and domain for real email/Google authentication. Rebuild after changing `NEXT_PUBLIC_*` variables.
5. Submit the GitHub repository and deployed URL using the HR submission form.

Production demo deployed to https://creators-assignment.vercel.app on Vercel. The public URL does not require a Vercel login. Clerk keys are not configured, so authentication and bookings use the documented demo mode.

## Implementation notes

- Next.js App Router, React, TypeScript, custom responsive CSS, Lucide icons, Clerk adapter.
- Native dialogs provide focus trapping, Escape handling, and accessible labels.
- Six model tests cover schedule validation and isolated booking state transitions.
- Browser checks covered login errors/success, OTP errors/success, profile validation/photo crop, theme/font persistence, booking accept/decline, copy hours, blocked dates, unsaved changes, and mobile navigation.
- Figma node references and fidelity limits are in `design/README.md`.
- Website preview uses bundled substitute Unsplash photos where source exports were unavailable; those images are not exact Figma assets. SVG branding and placeholder content follow the supplied lo-fi states. Fonts are bundled locally from Google Fonts (Geist, Figtree, DM Sans, Urbanist).
