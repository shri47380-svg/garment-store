# Supabase setup

This site uses Supabase for its catalogue, enquiry submissions, customer accounts, staff sign-in, and admin dashboard.

## 1. Create the database

1. Create a Supabase project.
2. Open **SQL Editor**, paste in `database/schema.sql`, and run it.
3. In **Project Settings → API**, copy the project URL and the `anon`/publishable key.
4. Put those two public values in `js/config.js`. Do not put a `service_role` or secret key in this website.

The anon key is intended for browser use. Row-level security in `schema.sql` limits what it can do.

For an existing project created before customer accounts were added, run `database/customer-accounts.sql` once in SQL Editor. Fresh projects receive these changes through `database/schema.sql`.
For an existing project, also run `database/admin-inventory-and-directory.sql` in SQL Editor to enable size/colour stock and the admin-only customer directory.

## 2. Create the first admin

The admin sign-in page has a **Register the first admin** flow. It is protected by a one-time setup code and is disabled as soon as an admin role exists.

1. For an existing database, run `database/admin-bootstrap.sql` in SQL Editor. Fresh databases get the table from `database/schema.sql`.
2. In **Edge Functions → Secrets**, set `SITE_URL` to `https://shri47380-svg.github.io/garment-store/`.
3. Generate a strong setup code locally with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Set the output as the `ADMIN_BOOTSTRAP_TOKEN` Edge Function secret. Do not commit the code or put it in `js/config.js`.
4. Add `https://shri47380-svg.github.io/garment-store/admin.html?staff_invite=1` to **Authentication → URL Configuration → Redirect URLs**.
5. Deploy the `bootstrap-admin` Edge Function with the Supabase CLI: `supabase functions deploy bootstrap-admin`.
6. Visit `https://shri47380-svg.github.io/garment-store/admin.html`, choose **Register the first admin**, and enter your email and setup code. The function sends an invitation; follow its email link to choose a password.
7. Remove `ADMIN_BOOTSTRAP_TOKEN` from Edge Function secrets after the invitation is sent. The database claim and existing-admin check also prevent using the setup flow again.

The function verifies the one-time code on the server and uses the service-role key only in the Edge Function environment. Never put the service-role key or setup code in browser-delivered files.

## 3. Invite additional staff

The signed-in admin dashboard includes **Invite staff**. Deploy the `supabase/functions/invite-staff` Edge Function with the Supabase CLI. Set `SITE_URL` to `https://shri47380-svg.github.io/garment-store/` (or `http://localhost:3000/` for local testing):

```sh
supabase functions deploy invite-staff
```

Add `https://shri47380-svg.github.io/garment-store/admin.html?staff_invite=1` to **Authentication → URL Configuration → Redirect URLs** in Supabase. Invited staff receive an email, choose a password on the invitation page, and are granted the admin role by the function. The function checks the caller's signed-in admin role and uses the service-role key only in the Edge Function environment; never put that key in browser code.

## 4. Load the sample catalogue

Visit `admin.html`, sign in as an administrator, and choose **Import sample catalogue**. This inserts the current 17 sample products, marked as sample content. It may be used again to refresh those sample entries; it will overwrite edits to products with the same sample IDs. Use the dashboard for real catalogue changes after the import.

The sample images are representative Unsplash stock photographs, not photos of the exact garments. Replace them with your own product photos before launch. The image files and source/license information are in `images/product-photos/` and `images/product-photos/credits.txt`.

The admin product editor records quantities for every listed size/colour combination. Newly added combinations start at zero; enter verified physical counts. Enquiry submissions do not decrement stock automatically because this site does not process orders or payments.

The Customers section lists registered Supabase accounts (email, registration date, and last sign-in). Enquiry contacts who have not registered are listed separately under Enquiries. It does not expose passwords or provide account deletion.

## 5. Customer accounts

Customers can create an account at `account.html`, sign in, and view enquiry records submitted while signed in. Guest enquiries remain available only to staff. Customer accounts cannot access the admin dashboard; staff must be explicitly granted the `admin` role above. If email confirmation is enabled, add `http://localhost:8000/account.html` and the deployed account URL under **Authentication → URL Configuration → Redirect URLs**. For this GitHub Pages site, the account URL is `https://shri47380-svg.github.io/garment-store/account.html`.

## 6. Run and publish

Serve this folder over HTTP (not `file://`) with `npx --yes serve -s -c serve.json . -l 8000` and open `http://localhost:8000/`. The `-s` option serves `index.html` at the root URL, and the `serve.json` setting preserves query parameters on the existing `.html` links. For launch, deploy the static files to an HTTPS host such as Netlify, Cloudflare Pages, or a web server. Configure the Supabase project's allowed redirect URLs for the deployed domain if you later enable email-based auth flows.

The GitHub Pages workflow publishes the static site from the `main` branch. GitHub Pages does not run Supabase Edge Functions; first-admin setup and staff invitations require deploying their functions to Supabase.

## Data access

- Visitors can read categories and published products.
- Visitors can submit enquiries, but cannot read or update enquiry records.
- Signed-in customers can read enquiries linked to their own account; they cannot read or update anyone else's enquiries.
- Signed-in users can read their own role; only users granted the `admin` role can manage products and size/colour inventory, view registered customer accounts, or view/update enquiries.
- The enquiry table has field constraints and only exposes insert permissions for visitor-submitted fields and a signed-in customer's own account ID.

The anon key is public by design. Never add a Supabase service-role key to `js/config.js` or any browser-delivered file. Configure CAPTCHA/rate limiting and email notifications before relying on the form for high-volume or business-critical lead handling.
