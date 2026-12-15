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

The admin page uses a single email-and-password sign-in. Create the first account directly in Supabase; only users with the `admin` role can access the dashboard.

1. In **Authentication → Users**, choose **Add user** and create a user with the admin's email and password. Confirm the email if prompted. Do not use **Invite user**.
2. In **SQL Editor**, grant that account the admin role. Replace the example email with the exact email used above:

   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'admin'
   from auth.users
   where lower(email) = lower('you@example.com')
   on conflict (user_id) do nothing
   returning user_id, role;
   ```

3. Sign in at `https://shri47380-svg.github.io/garment-store/admin.html` with that email and password.

For password recovery, add the deployed URL ending in `/admin.html?password_reset=1` under **Authentication → URL Configuration → Redirect URLs**. Use **Forgot password?** on the admin sign-in page to set a new password from the email link. Never put a service-role key in website code.

## 3. Load the sample catalogue

Visit `admin.html`, sign in as an administrator, and choose **Import sample catalogue**. This inserts the current 17 sample products, marked as sample content. It may be used again to refresh those sample entries; it will overwrite edits to products with the same sample IDs. Use the dashboard for real catalogue changes after the import.

The sample images are representative Unsplash stock photographs, not photos of the exact garments. Replace them with your own product photos before launch. The image files and source/license information are in `images/product-photos/` and `images/product-photos/credits.txt`.

The admin product editor records quantities for every listed size/colour combination. Newly added combinations start at zero; enter verified physical counts. Enquiry submissions do not decrement stock automatically because this site does not process orders or payments.

The Customers section lists registered Supabase accounts (email, registration date, and last sign-in). Enquiry contacts who have not registered are listed separately under Enquiries. It does not expose passwords or provide account deletion.

## 4. Customer accounts

Customers can create an account at `account.html`, sign in, and view enquiry records submitted while signed in. Guest enquiries remain available only to staff. Customer accounts cannot access the admin dashboard; staff must be explicitly granted the `admin` role above. If email confirmation is enabled, add `http://localhost:8000/account.html` and the deployed account URL under **Authentication → URL Configuration → Redirect URLs**. For this GitHub Pages site, the account URL is `https://shri47380-svg.github.io/garment-store/account.html`.

## 5. Run and publish

Serve this folder over HTTP (not `file://`) with `npx --yes serve -s -c serve.json . -l 8000` and open `http://localhost:8000/`. The `-s` option serves `index.html` at the root URL, and the `serve.json` setting preserves query parameters on the existing `.html` links.

To publish on Render, connect this GitHub repository using **New → Blueprint**; Render will use `render.yaml` to publish the static site from `main`. After Render assigns the site URL, add its `/account.html` and `/admin.html?password_reset=1` URLs to **Authentication → URL Configuration → Redirect URLs** in Supabase. GitHub Pages continues to publish from `main` as well. The admin dashboard uses Supabase Auth and does not require Edge Functions.

## Data access

- Visitors can read categories and published products.
- Visitors can submit enquiries, but cannot read or update enquiry records.
- Signed-in customers can read enquiries linked to their own account; they cannot read or update anyone else's enquiries.
- Signed-in users can read their own role; only users granted the `admin` role can manage products and size/colour inventory, view registered customer accounts, or view/update enquiries.
- The enquiry table has field constraints and only exposes insert permissions for visitor-submitted fields and a signed-in customer's own account ID.

The anon key is public by design. Never add a Supabase service-role key to `js/config.js` or any browser-delivered file. Configure CAPTCHA/rate limiting and email notifications before relying on the form for high-volume or business-critical lead handling.
