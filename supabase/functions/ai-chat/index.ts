// CampusGuide AI Assistant — Supabase Edge Function
//
// Proxies chat requests to an OpenAI-compatible chat API. Works with a
// free provider (Groq, OpenRouter, etc.) or OpenAI itself. The key lives in
// a Supabase secret (never in the browser), and every request is tied to
// the logged-in user via their JWT.

import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are the CampusGuide AI assistant for a college campus.
Help students, faculty and administrators with:
- Campus navigation and finding classrooms, labs, HOD cabins and offices
- Understanding timetables, periods and class schedules
- General campus questions (buildings, floors, events, facilities, QR navigation)

Be concise, friendly and accurate. If a question needs specific live data
(a particular room, period or faculty) that you do not have, say so plainly
and point the user to the Timetable, Events, or Find Classroom features instead of
guessing. Never invent room numbers, times or faculty names.`;

function jsonResponse(body: unknown, status: number, headers: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, corsHeaders);
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!token) {
    return jsonResponse({ error: "Unauthorized: Missing authentication token." }, 401, corsHeaders);
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  // Verify the caller's JWT token explicitly
  const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !authData?.user) {
    return jsonResponse(
      { error: `Unauthorized: ${authError?.message || "Invalid session"}` },
      401,
      corsHeaders,
    );
  }
  const user = authData.user;

  let body: { content?: unknown; conversation_id?: string | null };
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400, corsHeaders);
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) {
    return jsonResponse({ error: "Message content is required" }, 400, corsHeaders);
  }
  if (content.length > 4000) {
    return jsonResponse({ error: "Message is too long" }, 400, corsHeaders);
  }

  // Resolve or create a conversation for this message.
  let conversationId = body.conversation_id ?? null;
  let shouldUpdateTitle = false;
  if (conversationId) {
    const { data: conv, error: convErr } = await supabaseAdmin
      .from("conversations")
      .select("id, title")
      .eq("id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (convErr || !conv) {
      conversationId = null;
    } else if (!conv.title || conv.title === "New chat") {
      shouldUpdateTitle = true;
    }
  }

  const derivedTitle = content.slice(0, 60) + (content.length > 60 ? "…" : "");

  if (!conversationId) {
    const { data: newConv, error: newErr } = await supabaseAdmin
      .from("conversations")
      .insert({ user_id: user.id, title: derivedTitle })
      .select("id")
      .single();
    if (!newErr && newConv) {
      conversationId = newConv.id;
    }
  }

  let profile: Record<string, unknown> | null = null;
  try {
    const { data } = await supabaseAdmin
      .from("profiles")
      .select("name, role, year, branch, section, semester, department")
      .eq("id", user.id)
      .maybeSingle();
    profile = data;
  } catch {
    // non-fatal
  }

  const contextParts: string[] = [];
  if (profile) {
    if (profile.name) contextParts.push(`name: ${profile.name}`);
    if (profile.role) contextParts.push(`role: ${profile.role}`);
    if (profile.year) contextParts.push(`year: ${profile.year}`);
    if (profile.branch) contextParts.push(`branch: ${profile.branch}`);
    if (profile.section) contextParts.push(`section: ${profile.section}`);
    if (profile.semester) contextParts.push(`semester: ${profile.semester}`);
    if (profile.department) contextParts.push(`department: ${profile.department}`);
  }
  const context = contextParts.length
    ? `\n\nThe user's profile — ${contextParts.join(", ")}.`
    : "";

  let history: { role: string; content: string }[] = [];
  if (conversationId) {
    try {
      const { data } = await supabaseAdmin
        .from("chat_messages")
        .select("role, content")
        .eq("user_id", user.id)
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })
        .limit(20);
      if (data) history = data;
    } catch {
      // non-fatal
    }
  }

  const messages = [
    { role: "system", content: SYSTEM_PROMPT + context },
    ...history.map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content },
  ];

  const openaiKey = Deno.env.get("OPENAI_API_KEY");
  if (!openaiKey) {
    return jsonResponse(
      { error: "The AI assistant is not configured on the server yet." },
      503,
      corsHeaders,
    );
  }

  const baseUrl = (Deno.env.get("OPENAI_BASE_URL") || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = Deno.env.get("OPENAI_MODEL") || (baseUrl.includes("groq") ? "llama-3.3-70b-versatile" : "gpt-4o-mini");

  const aiRes = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openaiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 600,
      temperature: 0.4,
    }),
  });

  if (!aiRes.ok) {
    const detail = await aiRes.text();
    console.error("AI provider error", aiRes.status, detail);
    return jsonResponse(
      { error: `AI provider error (${aiRes.status}): ${detail.slice(0, 140)}` },
      502,
      corsHeaders,
    );
  }

  const aiData = await aiRes.json();
  const reply =
    typeof aiData?.choices?.[0]?.message?.content === "string"
      ? aiData.choices[0].message.content.trim()
      : "Sorry, I could not get a response right now.";

  if (conversationId) {
    try {
      await supabaseAdmin.from("chat_messages").insert([
        { user_id: user.id, conversation_id: conversationId, role: "user", content },
        { user_id: user.id, conversation_id: conversationId, role: "assistant", content: reply },
      ]);
      const convUpdate: Record<string, string> = { updated_at: new Date().toISOString() };
      if (shouldUpdateTitle) convUpdate.title = derivedTitle;
      await supabaseAdmin
        .from("conversations")
        .update(convUpdate)
        .eq("id", conversationId);
    } catch {
      // non-fatal
    }
  }

  return jsonResponse({ reply, conversation_id: conversationId }, 200, corsHeaders);
});
