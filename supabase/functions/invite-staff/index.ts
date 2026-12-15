import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function respond(status: number, body: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return respond(405, { error: "Method not allowed." });
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return respond(401, { error: "Sign in as an administrator to invite staff." });
  }

  let email: string;
  try {
    const body = await request.json();
    email = typeof body.email === "string" ? body.email.trim() : "";
  } catch {
    return respond(400, { error: "A valid email address is required." });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return respond(400, { error: "Enter a valid staff email address." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const siteUrl = Deno.env.get("SITE_URL");
  if (!supabaseUrl || !anonKey || !serviceRoleKey || !siteUrl) {
    console.error("Staff invitation function is missing required environment configuration.");
    return respond(500, { error: "Staff invitations are not configured on the server." });
  }

  let redirectTo: string;
  try {
    const site = new URL(siteUrl);
    if (site.protocol !== "https:" && site.hostname !== "localhost") {
      return respond(500, { error: "The staff invitation site URL must use HTTPS." });
    }
    if (!site.pathname.endsWith("/")) site.pathname += "/";
    redirectTo = new URL("admin.html?staff_invite=1", site).toString();
  } catch {
    return respond(500, { error: "The staff invitation site URL is invalid." });
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerError } = await callerClient.auth.getUser();
  if (callerError || !callerData.user) {
    return respond(401, { error: "Your session is invalid or expired. Sign in again." });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: role, error: roleError } = await adminClient
    .from("user_roles")
    .select("role")
    .eq("user_id", callerData.user.id)
    .maybeSingle();
  if (roleError) {
    console.error("Could not verify staff inviter role:", roleError.message);
    return respond(500, { error: "Could not verify administrator access." });
  }
  if (!role || role.role !== "admin") {
    return respond(403, { error: "Only an administrator can invite staff." });
  }

  const { data: inviteData, error: inviteError } = await adminClient.auth.admin
    .inviteUserByEmail(email, { redirectTo });
  if (inviteError || !inviteData.user) {
    return respond(400, { error: inviteError?.message || "Could not create the staff invitation." });
  }

  const { error: grantError } = await adminClient
    .from("user_roles")
    .upsert({ user_id: inviteData.user.id, role: "admin" }, { onConflict: "user_id" });
  if (grantError) {
    const { error: cleanupError } = await adminClient.auth.admin.deleteUser(inviteData.user.id);
    if (cleanupError) {
      console.error("Could not roll back staff invite after role grant failed:", cleanupError.message);
    }
    console.error("Could not grant admin role to invited staff:", grantError.message);
    return respond(500, { error: "The invitation could not be granted admin access. Try again or contact support." });
  }

  return respond(200, { message: "Staff invitation sent." });
});
