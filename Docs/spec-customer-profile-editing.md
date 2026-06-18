# Spec and TDD Plan: Customer Profile Editing Route

## Scope

Implement `/dashboard/customers/[id]` as an editable customer profile page with validation and persistence.

## Architecture and Integration Points

- Data access: add `fetchCustomerById(id)` in `app/lib/data.ts`.
- Server action: add `updateCustomer(id, prevState, formData)` in `app/lib/actions.ts`.
- Types: add `CustomerForm` in `app/lib/definitions.ts`.
- Route: add `app/dashboard/customers/[id]/page.tsx`.
- Form UI: add `app/ui/customers/edit-form.tsx`.
- Navigation affordance: add edit button/link in `app/ui/customers/table.tsx`.

## Behavior Details

- When route is opened, fetch customer data by id.
- If customer does not exist, trigger `notFound()`.
- Render form with prefilled `name`, `email`, `image_url`.
- Validate server-side:
  - `name`: non-empty string.
  - `email`: valid email.
  - `imageUrl`: valid URL.
- On success:
  - Update database record.
  - Revalidate `/dashboard/customers`.
  - Redirect to `/dashboard/customers`.
- On failure:
  - Return field errors for rendering in form.

## TDD Flow (pragmatic for current repo)

This repository has no automated test runner configured beyond linting. We will still apply red/green discipline with verification steps:

### RED checks

- Define expected failure/edge scenarios before coding:
  - invalid email should show validation error
  - missing name should show validation error
  - malformed image URL should show validation error
  - unknown customer id should return not-found page

### GREEN implementation

- Implement minimal server action + form + route + table edit link to satisfy scenarios.

### REFACTOR and verification

- Run lint: `pnpm lint`.
- Run app and manually verify:
  - open a customer edit page from customers table
  - submit invalid values and confirm field errors
  - submit valid changes and confirm redirect + list reflects update

## Acceptance Checklist

- [ ] Customer edit route exists at `/dashboard/customers/[id]`
- [ ] Existing values are prefilled
- [ ] Field-level validation messages appear
- [ ] Valid save updates DB and redirects
- [ ] Unknown id shows not-found
- [ ] Customers table provides edit navigation
- [ ] Lint passes
