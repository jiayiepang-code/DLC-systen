# Management update

- Replaced decorative management headers and nested panels with compact, readable layouts.
- Dashboard: selectable billing month, zero-based figures, accurate teacher account matching and date-based classes; removed hardcoded growth and financial figures.
- Students: full-width searchable table, pagination, separate profile with Overview / Classes / Billing tabs, editable records and enrolment, filtered billing navigation.
- Schedule: one toolbar for date, teacher, search and week/list view; native date picker; real teacher accounts; consistent teacher, room and student conflicts, details and class CRUD.
- Billing: current-month default, student/month/status/search filters, matching totals, pagination, invoice forms, manual payment recording, server numbering, payment audit history and print/PDF output.
- Forms await successful cloud writes before closing; failed writes retain entered values.
- New management labels support English, Simplified Chinese and Malay without stripping names or school data.

## Verification

Production build and regression checks passed. Local PostgreSQL checks cover migration reruns, numbering/upserts, duplicate monthly generation, audit immutability, student isolation, teacher/anonymous restrictions, conflicts, class enrolment capacity and cleanup. DOM checks cover pagination, profile navigation, filter totals, current-month defaults, form failure retention, conflicts, zero figures and Chinese labels. Lint has warnings, including existing legacy warnings; the build still reports a large bundle warning.

Live Supabase authentication, SMTP, deployed edge functions and actual browser appearance remain unverified. This is a local source update, not a deployment. See SETUP.md for required SQL and remaining non-management limitations.
