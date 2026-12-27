# وعدك — Ramadan promise site

Arabic, mobile-first static frontend with Vercel serverless API and Supabase storage.

## Before launch
1. Create a Supabase project.
2. In Supabase SQL Editor, run `schema.sql`.
3. In Vercel, import this folder as a project (static site; no build command, output directory `.`).
4. Add environment variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from Supabase Project Settings → API. Never expose the service role key in browser code.
5. Deploy. Test creating a promise and opening its private URL on another device.
6. Confirm the Saudi Ramadan calendar date, then update `REVIEW_UNLOCK_AT` in `app.js` to the local start of 15 Ramadan (Asia/Riyadh, UTC+3), redeploy.

## Notes
- The unique, unguessable URL is the private access key. Anyone who receives that URL can view the promise and submit its review. Users should not post their personal link publicly.
- This starter intentionally does not collect names, email addresses, or phone numbers.
- The site is not live until Supabase and Vercel are configured with your accounts and deployed.
