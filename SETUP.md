# DLC secure login setup

This local update is not deployed. Back up the live database and export browser data before upgrading. Old browser-only passwords are intentionally not migrated.

1. In Supabase SQL Editor, review and run supabase_schema.sql. It adds missing columns and replaces the named public-access policies supplied by this project. Inspect any other existing policies separately.
2. Create the first admin in Supabase Authentication > Users using an email and strong password. Then run the following SQL with the actual user UUID:

    UPDATE public.profiles SET role = 'SUPER_ADMIN' WHERE id = 'ADMIN-USER-UUID';
    DELETE FROM public.students WHERE user_id = 'ADMIN-USER-UUID';

   For existing Auth users created before the trigger, insert their profile first:

    INSERT INTO public.profiles(id, role, first_name) VALUES ('ADMIN-USER-UUID', 'SUPER_ADMIN', 'Admin');

3. Deploy the admin-only function: supabase functions deploy manage-teachers. The service role key remains only in the Edge Function environment; never put it in VITE variables.
4. Copy .env.example to .env and configure the project URL and publishable/anon key. Add the same variables to hosting settings.
5. In Supabase Auth, enable email/password login. No social provider is used. Configure SMTP and the Reset Password email template with the six-digit {{ .Token }} for the code entry screen. Configure confirmation URLs for student signup.
6. Run npm install, npm run build and npm run dev. Sign in as admin and create teachers from Teacher & Staff Pre-Set Credentials. Passwords cannot be read back; the admin can set a new one. Give each teacher their preset password separately.
7. Import verified business records deliberately. The app does not upload browser samples automatically. Link existing students.user_id to the correct Auth UUID before enabling student logins. Preserve student IDs so invoices remain linked. Parent access is not configured and requires a separate child-access model.
8. Verify two student accounts cannot see each other's invoices, a teacher cannot manage accounts, admin changes survive refresh, and deleted records stay deleted.

## Scope and remaining work

Secure authentication, teacher provisioning, student/class/invoice cloud CRUD, schema compatibility and destructive data loaders are addressed. Attendance, materials, homework, messenger and discussions still need full cloud persistence and role-specific write policies; messaging remains a demo. Do not describe those features as production ready. Existing browser storage has not been erased. The live Supabase configuration and SMTP delivery must be tested in your project before deployment.

References: https://supabase.com/docs/reference/javascript/auth-signinwithpassword and https://supabase.com/docs/guides/functions/auth


## Version 2: management screens

After running supabase_schema.sql, run supabase/management-upgrade.sql in the same Supabase SQL Editor. Both scripts are transactional and can be rerun. Back up first. Neither script has been run against your live project by this assistant.

Before upgrading, check duplicate invoice numbers:

    SELECT invoice_number, count(*) FROM public.invoices GROUP BY invoice_number HAVING count(*) > 1;

Resolve existing duplicates deliberately before applying the unique invoice-number index. Existing numbers are retained; new numbers use a database sequence (DLC-INV-YYYY-S00000001). Sequence gaps are normal. New monthly invoices have a database uniqueness rule per student and month; ordinary additional invoices remain possible. Cancelled monthly invoices can be regenerated.

Map existing class tutor_id values to the actual UUID of each teacher profile. Old placeholders such as tut-1, t-chloe and t-olivia do not represent new Supabase teacher accounts. The upgrade does not guess these mappings or silently reassign teachers. The new class form selects from admin-created teacher accounts and saves the corresponding name. Existing overlaps remain visible; resolve them by editing dates, times, rooms or teacher assignments. Future conflicting changes are blocked in the form and database. If existing student enrolments overlap, resolve them before changing their enrolment list.

Dashboard uses invoice billing month, not payment transaction month, for its collections cohort. It shows zero when there are no matching invoices. Schedule defaults to the current week. Billing defaults to the current month, except when entered from a student profile (that student's full history). Both Students and Billing show 15 records per page. Billing totals follow all filters and exclude drafts and cancellations. Dates use the browser's local calendar date.

Invoice status reversals retain the last payment date. The database captures before/after snapshots, actor ID and timestamp in invoice_history, including deletions. History starts when this upgrade is installed; previous changes cannot be reconstructed. The UI shows the latest 100 events. Payment methods are bookkeeping fields, not a bank integration. Print / PDF opens a print document; choose Save as PDF in the browser print dialog.

The management routes now use src/components/management. Original management components remain in the source for reference and the existing Google Sheets workflow. The new Schedule uses week/list views instead of the previous matrix/month controls; the new Students form handles profile details and class enrolment directly. The old auto-assignment and WhatsApp schedule tools are not on these new default pages.

Run npm test and npm run build. Optional checks are included in checks/: run npm install there, then npm test. These checks use an isolated in-memory PostgreSQL database and rendered DOM fixtures, never the live Supabase project. Browser screenshots could not be verified in this environment because Edge failed to launch and the in-app browser did not attach. Check the actual desktop/mobile appearance before deploying.
