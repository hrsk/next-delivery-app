This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Code quality

ESLint checks Next.js, React, TypeScript, and Unicorn rules. Unicorn 64 is used
with ESLint 9. React names such as `ButtonProps` and `ref` are allowed, as are
PascalCase component filenames and `null` values used by React.

Prettier formats TypeScript, TSX, SCSS, JSON, and documentation.
`eslint-config-prettier` disables lint rules that conflict with formatting.
Stylelint checks CSS and SCSS using `stylelint-config-standard-scss`, with
camelCase class names allowed in SCSS modules.

```bash
npm run lint          # Check code; warnings also fail the command
npm run lint:js       # Check JavaScript and TypeScript
npm run lint:styles   # Check CSS and SCSS
npm run lint:fix      # Apply available ESLint fixes
npm run format       # Format files
npm run format:check # Check formatting without modifying files
```

### Git pre-commit hook

The repository includes a native Git hook in `.githooks/pre-commit`.
Enable it once after cloning:

```bash
npm run hooks:install
```

This sets the repository-local `core.hooksPath` to `.githooks`.
Before each commit, Git runs `npm run lint`. Errors or warnings cancel the commit.
The hook checks the entire working tree and does not modify or stage files.
Node.js and npm must be available in the environment where Git runs.

### Application libraries

Zod, React Hook Form, and `@hookform/resolvers` are installed for form validation.
The delivery calculation and parcel tracking forms use these validation libraries.
Zustand is available for shared client state.

### End-to-end tests

Playwright covers the parcel size dropdown and first delivery step at widths of
1440, 768, and 320 px: validation, keyboard navigation, scrolling, route guards,
calculation transfer, and draft persistence across reloads.

Install the matching Chromium browser once, then run the tests:

```bash
npx playwright install chromium
npm run test:e2e
```

To use an existing Google Chrome installation instead:

```bash
PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

`npm run test:e2e:ui` opens the interactive runner. Playwright builds the app and
starts a production server on port 3100 automatically; keep that port free.
Failure screenshots and traces are saved in `test-results/` and ignored by Git.

### Delivery flow

The home calculation form opens `/delivery/type` after validation.
The first step shows the two demonstration tariffs from the design; selecting a
tariff stays on the page. Prices and delivery times are fixed sample values,
not quotes from a server.

After selecting a tariff, Continue opens `/delivery/recipient`. This screen
requires a selected tariff and redirects to the first step otherwise. It collects
the recipient's last name, first name, optional middle name, and Russian phone
number (+7 or 8 followed by ten digits). The order summary displays the selected
tariff and valid recipient details. Back and breadcrumbs return to tariff selection.
Recipient inputs are saved while typing, including incomplete values, and survive
reloads. Continue validates the form and opens `/delivery/sender`.

The sender screen uses the same contact fields and validation, with a separate
draft and autocomplete section. It requires a selected tariff and valid recipient
details. The summary shows both contacts as full name and phone number. Back and
breadcrumbs return to the recipient without losing either contact. Continue saves
the sender and opens the pickup address step.

A per-provider Zustand store persists the calculation, selected tariff, contacts, addresses, and payer in
`sessionStorage` under `delivery-draft`. The draft survives reloads in the same
tab. Changing the calculation clears the old tariff. Invalid stored drafts are
ignored.

The seven step identifiers are defined in `src/entities/delivery/model/steps.ts`.
All seven steps are implemented. `/delivery` redirects to `/delivery/type`;
unknown step identifiers show 404. Later steps redirect to the earliest missing
required step. Breadcrumbs link to previous steps without discarding inputs.

Pickup and destination cities come from the home calculation. Street and house
are required; apartment and courier note are optional. Both tariffs support leaving
the order at the door. The help button opens an accessible description that closes
with Escape or its close button. The payer defaults to the recipient.

Review shows the selected tariff price. Edit returns to the first step with all
data intact. Submit creates a local order, saves it before clearing the draft,
and opens `/delivery/success/[orderId]`. Order snapshots, generated numbers, status,
and prices persist in `localStorage` under `delivery-orders`. Refreshing success
does not create another order. History at `/history` shows actual local orders,
newest first; Details opens `/history/[orderId]`. No example orders are inserted.
Malformed saved history is ignored. A failed order write leaves the draft intact.

This is a local demonstration: there are no order API calls, real payments, SMS
messages, or automatic status updates. Only the created status is assigned by the
flow; the history styles also support delivered and cancelled orders.

The promotional banner currently contains its text and background. The original
parcel-stack illustration is still needed as a separate asset.

### Typography

Shared SCSS tokens and complete text styles live in
`src/shared/styles/typography.scss`. Use a semantic mixin in SCSS modules:

```scss
@use "@/shared/styles/typography";

.title {
  @include typography.title-md;
}
```

Mixins include `title-md`, `title-lg`, `body-lg`, `body-md`, `body-sm`, `link`,
`caption`, `button`, and `input`. Weight and tracking overrides are available
where components need them. Nunito remains loaded through `next/font/google`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
