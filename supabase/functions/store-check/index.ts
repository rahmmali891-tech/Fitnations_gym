const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, xclient-info, apikey",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS });
  }
  try {
    const code = new URL(req.url).searchParams.get("code");
    if (!code) {
      return new Response(JSON.stringify({ error: "missing code" }), {
        status: 400,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }
    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data, error } = await db
      .from("stores")
      .select("id,code,name,logo_url,active,created_at")
      .eq("code", code)
      .maybeSingle();
    if (error) throw error;
    return new Response(JSON.stringify({ store: data }), {
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  } catch (_e) {
    return new Response(JSON.stringify({ error: "failed to load store" }), {
      status: 500,
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  }
});
