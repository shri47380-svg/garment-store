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

1. In **Authentication → Users**, create the first administrator account.
2. In SQL Editor, grant the first administrator role (replace the address):

```sql
insert into public.user_roles (user_id)
select id from auth.users where email = 'staff@example.com'
on conflict (user_id) do nothing;
```

Only run this statement for trusted staff. The browser app cannot grant itself admin access.

## 3. Invite additional staff

The signed-in admin dashboard includes **Invite staff**. To enable it, deploy the `supabase/functions/invite-staff` Edge Function and set its `SITE_URL` secret to the website origin (for example, `http://localhost:3000` during local testing). Deploy with the Supabase CLI:

```sh
supabase secrets set SITE_URL=http://localhost:3000
supabase functions deploy invite-staff
```

Add the same origin plus `/admin.html?staff_invite=1` to **Authentication → URL Configuration → Redirect URLs** in Supabase. Use the actual HTTPS site origin after deployment. Invited staff receive an email, choose a password on the invitation page, and are granted the admin role by the function. The function checks the caller's signed-in admin role and uses the service-role key only in the Edge Function environment; never put that key in browser code.

## 4. Load the sample catalogue

Visit `admin.html`, sign in as an administrator, and choose **Import sample catalogue**. This inserts the current 17 sample products, marked as sample content. It may be used again to refresh those sample entries; it will overwrite edits to products with the same sample IDs. Use the dashboard for real catalogue changes after the import.

The sample images are representative Unsplash stock photographs, not photos of the exact garments. Replace them with your own product photos before launch. The image files and source/license information are in `images/product-photos/` and `images/product-photos/credits.txt`.

The admin product editor records quantities for every listed size/colour combination. Newly added combinations start at zero; enter verified physical counts. Enquiry submissions do not decrement stock automatically because this site does not process orders or payments.

The Customers section lists registered Supabase accounts (email, registration date, and last sign-in). Enquiry contacts who have not registered are listed separately under Enquiries. It does not expose passwords or provide account deletion.

## 5. Customer accounts

Customers can create an account at `account.html`, sign in, and view enquiry records submitted while signed in. Guest enquiries remain available only to staff. Customer accounts cannot access the admin dashboard; staff must be explicitly granted the `admin` role above. If email confirmation is enabled, add `http://localhost:8000/account.html` and the deployed account URL under **Authentication → URL Configuration → Redirect URLs**. For this GitHub Pages site, the account URL is `https://shri47380-svg.github.io/garment-store/account.html`.

## 6. Run and publish

Serve this folder over HTTP (not `file://`) with `npx --yes serve -s -c serve.json . -l 8000` and open `http://localhost:8000/`. The `-s` option serves `index.html` at the root URL, and the `serve.json` setting preserves query parameters on the existing `.html` links. For launch, deploy the static files to an HTTPS host such as Netlify, Cloudflare Pages, or a web server. Configure the Supabase project's allowed redirect URLs for the deployed domain if you later enable email-based auth flows.

The GitHub Pages workflow publishes the static site from the `main` branch. GitHub Pages does not run Supabase Edge Functions; staff invitations still require deploying `supabase/functions/invite-staff` to Supabase. For this repository, set the Edge Function `SITE_URL` to `https://shri47380-svg.github.io/garment-store/` and allow `https://shri47380-svg.github.io/garment-store/admin.html?staff_invite=1` in Supabase's redirect URL settings.

## Data access

- Visitors can read categories and published products.
- Visitors can submit enquiries, but cannot read or update enquiry records.
- Signed-in customers can read enquiries linked to their own account; they cannot read or update anyone else's enquiries.
- Signed-in users can read their own role; only users granted the `admin` role can manage products and size/colour inventory, view registered customer accounts, or view/update enquiries.
- The enquiry table has field constraints and only exposes insert permissions for visitor-submitted fields and a signed-in customer's own account ID.

The anon key is public by design. Never add a Supabase service-role key to `js/config.js` or any browser-delivered file. Configure CAPTCHA/rate limiting and email notifications before relying on the form for high-volume or business-critical lead handling.
