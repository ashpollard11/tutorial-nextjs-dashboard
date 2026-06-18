# PRD: Customer Profile Editing Route

## Introduction/Overview

The dashboard currently allows viewing customers but not updating customer profile details. This feature adds a dedicated route at `/dashboard/customers/[id]` where internal users can edit a customer profile and save changes.

## Goals

- Allow authenticated dashboard users to edit an existing customer profile from a dedicated page.
- Support updates for core profile fields: name, email, and profile image URL.
- Keep validation and error handling consistent with existing dashboard forms.
- Return users to the customers list after successful save.

## User Stories

- As an internal operator, I want to open a customer record and update profile information so data stays accurate.
- As an internal operator, I want immediate validation feedback if I submit invalid values so I can correct mistakes quickly.
- As an internal operator, I want a clear way to cancel editing and return to the customer list.

## Functional Requirements

1. The app must expose a route at `/dashboard/customers/[id]` that loads an edit page for a specific customer.
2. The edit page must fetch the customer by id and prefill the form with current values.
3. The form must include editable fields for customer name, email, and image URL.
4. The form must validate inputs before attempting persistence:
   - Name is required.
   - Email is required and must be valid.
   - Image URL is required and must be a valid URL.
5. If validation fails, the page must show field-level errors without leaving the page.
6. If the customer id does not exist, the route must show a not-found experience.
7. On successful update, the app must persist changes to the database, revalidate customer-related dashboard data, and navigate back to `/dashboard/customers`.
8. The customers table must provide a clear affordance to navigate to this edit route.

## Non-Goals (Out of Scope)

- Creating new customers.
- Deleting customers.
- Editing invoice data from customer edit page.
- Uploading images/files (image URL is text input only).

## Design Considerations

- Reuse existing dashboard visual language and form controls.
- Keep interaction patterns aligned with existing invoice create/edit pages.
- Include breadcrumb navigation and consistent action buttons (Cancel/Save).

## Constraints & Dependencies

- Depends on existing Postgres schema and customers table columns.
- Must integrate with current Next.js App Router and server actions setup.
- Must preserve existing routes and customer listing behavior.

## Success Metrics

- Users can successfully update customer profile information through `/dashboard/customers/[id]`.
- Invalid submissions are blocked with clear field-level feedback.
- Updated data appears in the customers list after save.

## Open Questions

- Should image URL be optional in future iterations?
- Should customer edit include additional metadata (e.g., phone/company) in a later phase?
