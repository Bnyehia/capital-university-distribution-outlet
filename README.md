# Capital University Distribution Outlet

Arabic right-to-left card lookup and delivery tracking web app. Developed by **A.Yehia**.

## Deployment
- Vercel project: `capital-university-distribution-outlet`
- Framework: Other; Output directory: `public`
- Private PostgreSQL required. Configure `DATABASE_URL` and a random `SESSION_SECRET` (32+ bytes) in Vercel.
- Never commit the supplied Excel workbook, student records, national IDs, CSV exports, passwords, or `.env` files.
- The Excel workbook is intentionally excluded from GitHub and Vercel.
- Set up a private database, run `npm install`, `npm run import -- "/secure/path/Distribution outlet .xlsx"`, and create authorized employee accounts with `NEW_USER_PASSWORD="..." npm run user -- username`.
- Verify source column mapping and records before any production import. Imported card serial numbers are not guaranteed unique.
- Add login rate limits and audit review before enabling use with real personal records.

## Features
National ID: exactly 14 digits; card serial: 1-4 digits; member/student code: 9 digits; atomic mark-delivered operation, prevention of repeat delivery, Arabic responsive interface, session cookie, A.Yehia copyright.

**Status:** deployment of source code alone does not mean that personal data has been imported or that login/search functionality is active.
