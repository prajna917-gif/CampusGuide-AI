import { supabase } from "../supabase";

const HISTORY_LIMIT = 100;

/* ── Conversations ── */

export async function getConversations() {
  const { data, error } = await supabase
    .from("conversations")
    .select("id, title, created_at, updated_at")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createConversation(title = "New chat") {
  const { data, error } = await supabase
    .from("conversations")
    .insert({ title })
    .select("id, title, created_at, updated_at")
    .single();

  if (error) throw error;
  return data;
}

export async function updateConversationTitle(id, title) {
  const { error } = await supabase
    .from("conversations")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function deleteConversation(id) {
  const { error } = await supabase.from("conversations").delete().eq("id", id);
  if (error) throw error;
  return true;
}

/* ── Messages ── */

/**
 * Loads messages for a conversation, oldest first.
 * RLS guarantees a user only ever sees their own rows.
 */
export async function getChatHistory(conversationId = null) {
  let query = supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .order("created_at", { ascending: true })
    .limit(HISTORY_LIMIT);

  if (conversationId) {
    query = query.eq("conversation_id", conversationId);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data || [];
}

/**
 * Sends one message to the ai-chat Edge Function and returns
 * the assistant's reply. The function owns the OpenAI key and
 * persists the exchange server-side.
 */
export async function sendChatMessage(content, conversationId = null) {
  const { data, error } = await supabase.functions.invoke("ai-chat", {
    body: { content, conversation_id: conversationId },
  });

  if (error) {
    const detail =
      error?.context?.error ?? error?.context ?? error?.message;
    throw new Error(
      typeof detail === "string" && detail
        ? detail
        : "Could not reach the assistant.",
    );
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

/** Deletes the caller's own messages for a conversation (or all if none given). */
export async function clearChatHistory(conversationId = null) {
  let query = supabase.from("chat_messages").delete();
  if (conversationId) {
    query = query.eq("conversation_id", conversationId);
  }
  const { error } = await query;
  if (error) throw error;
  return true;
}
