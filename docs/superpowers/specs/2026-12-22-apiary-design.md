# Apiary: design

Date: 2026-12-22. Status: approved by the owner in conversation on 2026-12-22.

## 1. Intent and why

A beekeeper records what he finds in each hive and what he harvests, on a phone or tablet
at the apiary. He works with dirty, sticky hands, so he must never have to type a number:
every number is chosen from large buttons. The records are kept per hive so that he can
compare a hive over time.

The app serves one user. There are no roles, no invitations and no public sign-up.

## 2. Goals

- Create, list, view, edit and delete hives. A hive has an internal ID and a name.
  The name is free text, so it can be a number such as "7".
- For each hive, record inspections (έλεγχοι). An inspection has a date and five whole numbers:
  - population frames (πλαίσια πληθυσμού)
  - brood frames (πλαίσια γόνου)
  - food supply (επάρκεια τροφών)
  - empty frames (άχτιστα τελάρα)
  - queen age (ηλικία βασίλισσας)
- For each hive, record harvests (τρυγοι). A harvest has a date and a whole number of kilograms.
- Open a hive and see its inspections and harvests in two tabs. Each tab has a list, a create
  button, and edit and delete on every entry.
- Sign in with one password.
- The UI is entirely in Greek.

## 3. Non-goals

- Several users, roles, invitations, sign-up, password reset by email, two-factor sign-in.
- Email or any outgoing mail.
- Scheduled jobs, reminders, exports, charts, statistics.
- Offline use or an installable app. The app needs a connection.
- Free-text entry of any number.

## 4. Anti-goals

- A number that the beekeeper must type, even on a phone keyboard.
- A screen whose small targets are hard to hit with a wet or gloved finger.
- Any record that can be lost by a stray tap. Deletion always asks once more.

## 5. Constraints

- Infrastructure is that of the reforme project: Next.js 16 (App Router), React 19, TypeScript
  in strict mode, Drizzle ORM over PostgreSQL 16, Better Auth for sessions, argon2 for hashing,
  Vitest for unit and integration tests, Playwright for end-to-end tests, ESLint and Prettier,
  Docker Compose for the local database, a Dockerfile that migrates at start-up.
- Node 22, pnpm 10.
- All user-facing text lives in one catalogue, `src/i18n/el.ts`.
- Dates are shown and stored in the Athens calendar (`Europe/Athens`).
- The app runs as one instance.

## 6. Approaches considered

1. **Reuse Better Auth for sessions, with one user (chosen).** Keeps the session, cookie and
   sign-in rate-limit code that reforme already tests. Sign-up is disabled, the email, reset and
   two-factor features are switched off, and one user is created by a seed command.
   Trade-off: Better Auth's tables stay in the schema, though they hold one row.
2. **Hand-written session cookie and a `settings` row with the password hash.** Smaller, but it
   replaces security code that already exists and is tested, and it needs new tests for the same
   guarantees (constant-time comparison, cookie flags, expiry).
3. **Password in an environment variable, no database user.** No seed step, but the password is
   plain text in a local file and the app has no user to attach sessions to.

Option 1 was chosen because it reuses tested infrastructure and keeps the password hashed.

## 7. Decisions

### 7.1 Password

- The owner's password is hashed with argon2 and stored in the database, in the `user` row
  that Better Auth uses.
- `pnpm seed:owner` creates that row once. It reads `OWNER_PASSWORD` (at least 12 characters)
  from `.env.local`. It refuses to run when the owner already exists and tells the owner to
  use `pnpm owner:set-password` instead. That command sets a new password from the same variable.
- The owner's account email is the constant `owner@apiary.local`. The sign-in form shows
  only the password field. The email is never shown in the UI.
- Sign-in attempts are limited to five per minute per address (reforme's rule).

### 7.2 Data model

| Table | Columns |
|---|---|
| `users` (Better Auth) | id, email, name, emailVerified, image, createdAt, updatedAt |
| `sessions`, `accounts`, `verifications` (Better Auth) | as Better Auth creates them |
| `hives` | id (uuid, primary key), name (text, not empty, at most 40 characters), createdAt, updatedAt |
| `inspections` | id (uuid), hiveId (references hives, cascade on delete), inspectedOn (date), populationFrames, broodFrames, foodSupply, emptyFrames, queenAge (integers, each 0 to 20), createdAt, updatedAt |
| `harvests` | id (uuid), hiveId (references hives, cascade on delete), harvestedOn (date), kilograms (integer, 0 to 200), createdAt, updatedAt |

- Hives are deleted only when the hive itself is deleted. Deleting a hive deletes its inspections
  and harvests, and the confirmation says so.
- Each inspection and harvest is deleted on its own, after a confirmation.
- Indexes: `inspections(hiveId, inspectedOn)` and `harvests(hiveId, harvestedOn)`.
- CHECK constraints keep every number within its range, in the database as well as in the code.

### 7.3 Number input

- Each of the five inspection numbers is set with one button row of the numbers 0 to 20.
  The selected number is highlighted. A tap selects it at once; there is no typing and no spinner.
- The harvest's kilograms are set with four buttons: −5, −1, +1, +5, with the current value shown
  large in the middle. The value is clamped to 0 to 200.
- Buttons are at least 48 by 48 CSS pixels, with at least 8 pixels between them.
- The date defaults to today (Athens) and is changed with a date input. A date that is not today
  or yesterday is accepted without comment.

### 7.4 Screens

- **Sign in:** one password field and one button.
- **Hives (home):** the list of hives, each a large tappable row showing its name. A button
  adds a hive. Adding a hive asks for its name in a text field, because the name is text.
- **Hive:** the name at the top, then two tabs, "Έλεγχοι" and "Τρύγοι". The first tab shown is
  "Έλεγχοι". Each tab shows its list, newest first, with a button to create a new entry.
  Each entry shows its date and its numbers, with buttons to edit and delete it.
- **Edit hive:** change the name, or delete the hive after a second confirmation.
- **Create or edit an inspection or harvest:** a single screen with the date and the number
  pickers, and buttons to save and cancel.

### 7.5 Authentication flow

- Every page other than sign-in redirects to sign-in when there is no session.
- Every server action checks the session before it reads or writes anything (reforme's
  `requireOwner` pattern, a single role).
- Sign-out is in the header on every page.

### 7.6 Errors and messages

- All messages are Greek and come from `src/i18n/el.ts`. An unexpected error shows a generic
  Greek message and logs the place and the error type only, never the message text.
- Validation messages are shown beside the field that failed.

## 8. Testing

- **Unit and integration (Vitest, against `DATABASE_URL_TEST`):** the range rules; creating,
  editing and deleting hives, inspections and harvests; the cascade on hive delete; the owner
  seed refusing to run twice; the sign-in rate limit; every action refusing a request without a
  session.
- **End-to-end (Playwright, desktop and mobile projects):** sign in with the wrong and right
  password; create a hive; record an inspection by tapping the number buttons; record a harvest
  with the kilogram buttons; edit both; delete both with confirmation; delete a hive and see its
  records go. One accessibility check on the hive page.

## 9. Left to the builder

- Exact visual styling. It follows reforme's design tokens, with larger type and buttons.
- Whether tab state is kept in the URL. Prefer the URL so that a refresh keeps the tab.
- Structure of the Drizzle migration (one initial migration).
- The Dockerfile and compose file keep reforme's shape, with only the database service
  (no mail service) in the compose file.

## 10. Calls made without the owner's answer

These were settled by the design above and can be changed:

- Number range 0 to 20 for each inspection number (owner did not specify a range).
- Harvest kilograms as whole numbers, 0 to 200, with steps of 1 and 5.
- The units of food supply and queen age are not labelled; they are plain numbers.
- Hard delete (no archive).
