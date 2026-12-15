import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://shri47380-svg.github.io",
  "http://localhost:3000",
  "http://localhost:8000",
]);

function headersFor(origin: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function respond(status: number, body: Record<string, string>, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headersFor(origin), "Content-Type": "application/json" },
  });
}

function tokenMatches(candidate: string, expected: string) {
  const left = new TextEncoder().encode(candidate);
  const right = new TextEncoder().encode(expected);
  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index++) {
    difference |= (left[index] || 0) ^ (right[index] || 0);
  }
  return difference === 0;
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  if (origin && !allowedOrigins.has(origin)) {
    return respond(403, { error: "This site is not allowed to use admin setup." }, origin);
  }
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: headersFor(origin) });
  }
  if (request.method !== "POST") {
    return respond(405, { error: "Method not allowed." }, origin);
  }

  let email: string;
  let setupCode: string;
  try {
    const body = await request.json();
    email = typeof body.email === "string" ? body.email.trim() : "";
    setupCode = typeof body.setupCode === "string" ? body.setupCode : "";
  } catch {
    return respond(400, { error: "A valid email and setup code are required." }, origin);
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return respond(400, { error: "Enter a valid email address." }, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const bootstrapToken = Deno.env.get("ADMIN_BOOTSTRAP_TOKEN");
  const siteUrl = Deno.env.get("SITE_URL");
  if (!supabaseUrl || !serviceRoleKey || !bootstrapToken || !siteUrl) {
    console.error("First-admin setup is missing required server configuration.");
    return respond(500, { error: "First-admin setup is not configured on the server." }, origin);
  }
  if (bootstrapToken.length < 32) {
    console.error("ADMIN_BOOTSTRAP_TOKEN must contain at least 32 characters.");
    return respond(500, { error: "The first-admin setup code is not configured securely." }, origin);
  }
  if (!tokenMatches(setupCode, bootstrapToken)) {
    return respond(401, { error: "The setup code is invalid." }, origin);
  }

  let redirectTo: string;
  try {
    const site = new URL(siteUrl);
    const isPages = site.protocol === "https:" && site.hostname === "shri47380-svg.github.io";
    const isLocalhost = site.protocol === "http:" && site.hostname === "localhost";
    if (!isPages && !isLocalhost) {
      return respond(500, { error: "The configured admin setup URL is not allowed." }, origin);
    }
    if (!site.pathname.endsWith("/")) site.pathname += "/";
    redirectTo = new URL("admin.html?staff_invite=1", site).toString();
  } catch {
    return respond(500, { error: "The configured admin setup URL is invalid." }, origin);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: admins, error: adminsError } = await adminClient
    .from("user_roles")
    .select("user_id")
    .eq("role", "admin")
    .limit(1);
  if (adminsError) {
    console.error("Could not check for existing administrators:", adminsError.message);
    return respond(500, { error: "Could not check whether first-admin setup is still available." }, origin);
  }
  if (admins.length) {
    return respond(409, { error: "An administrator already exists. Sign in or ask an administrator to invite staff." }, origin);
  }

  const { error: claimError } = await adminClient
    .from("admin_bootstrap_claims")
    .insert({ id: 1 });
  if (claimError) {
    if (claimError.code === "23505") {
      return respond(409, { error: "First-admin setup has already been used." }, origin);
    }
    console.error("Could not claim first-admin setup:", claimError.message);
    return respond(500, { error: "Run database/admin-bootstrap.sql before using first-admin setup." }, origin);
  }

  const releaseClaim = async () => {
    const { error } = await adminClient.from("admin_bootstrap_claims").delete().eq("id", 1);
    if (error) console.error("Could not release first-admin setup claim:", error.message);
  };

  const { data: inviteData, error: inviteError } = await adminClient.auth.admin
    .inviteUserByEmail(email, { redirectTo });
  if (inviteError || !inviteData.user) {
    if (inviteData.user) {
      const { error: cleanupError } = await adminClient.auth.admin.deleteUser(inviteData.user.id);
      if (cleanupError) console.error("Could not remove incomplete admin invitation:", cleanupError.message);
    }
    await releaseClaim();
    return respond(400, { error: inviteError?.message || "Could not send the setup invitation." }, origin);
  }

  const { error: grantError } = await adminClient
    .from("user_roles")
    .insert({ user_id: inviteData.user.id, role: "admin" });
  if (grantError) {
    const { error: cleanupError } = await adminClient.auth.admin.deleteUser(inviteData.user.id);
    if (cleanupError) console.error("Could not remove admin user after role assignment failed:", cleanupError.message);
    await releaseClaim();
    console.error("Could not grant first-admin role:", grantError.message);
    return respond(500, { error: "Could not finish first-admin setup. Try again or contact support." }, origin);
  }

  return respond(200, { message: "Setup invitation sent. Check your email to set a password." }, origin);
});
