import { supabase } from "../supabase";
import { CATN, FN, ROOMS, TCAT } from "./campus3dModel";
import { getClassrooms } from "./classroomService";
import { getEvents, formatEventDate, formatEventTime } from "./eventService";
import { getNotifications } from "./notificationService";
import { loadStudentTimetable, periodStatus, toHHMM, todayName } from "./timetableService";

const HISTORY_LIMIT = 100;
const LOCAL_CHATS_PREFIX = "campusguide_ai_chats_";

function scopeKey(userId = null, role = null) {
  return String(userId || role || "guest");
}

function isLocalOnlyUser(userId = null) {
  return !userId || String(userId).startsWith("demo-");
}

function readLocalStore(userId, role) {
  try {
    const raw = localStorage.getItem(`${LOCAL_CHATS_PREFIX}${scopeKey(userId, role)}`);
    if (!raw) return { conversations: [], messages: {} };
    const parsed = JSON.parse(raw);
    return {
      conversations: Array.isArray(parsed?.conversations) ? parsed.conversations : [],
      messages: parsed?.messages && typeof parsed.messages === "object" ? parsed.messages : {},
    };
  } catch {
    return { conversations: [], messages: {} };
  }
}

function writeLocalStore(userId, role, store) {
  try {
    localStorage.setItem(`${LOCAL_CHATS_PREFIX}${scopeKey(userId, role)}`, JSON.stringify(store));
  } catch {}
}

function newLocalId(prefix = "c") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/* ── Smart Campus Fallback Assistant (works offline / demo / all 3 roles) ── */
async function generateLocalCampusReply(content, profile) {
  const q = String(content || "").trim().toLowerCase();
  const role = profile?.role || "student";
  const firstName = profile?.name ? profile.name.split(" ")[0] : "there";

  // 1. Greetings
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/i.test(q) && q.length < 30) {
    const roleHint =
      role === "admin"
        ? "As an Admin, ask me about managing rooms, QR stickers, timetables, events, or users."
        : role === "faculty"
        ? "As Faculty, ask me about classroom locations, your timetable, room change requests, or campus events."
        : "Ask me where any classroom, lab, HOD cabin, or facility is located, or check your timetable and campus events.";
    return `Hi ${firstName}! 👋 ${roleHint}`;
  }

  // 2. Room / Location search (3D rooms + admin classrooms)
  const cleanTokens = q
    .replace(/\b(where|is|find|how|to|get|go|show|locate|navigate|room|the|floor|which|block|lab|please|me)\b/gi, " ")
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  let extraRooms = [];
  try {
    extraRooms = await getClassrooms();
  } catch {
    extraRooms = [];
  }

  const matched3d = ROOMS.filter((r) => {
    const hay = `${r.n} ${r.s} ${CATN[TCAT[r.t]] || ""}`.toLowerCase();
    if (q.includes(r.s.toLowerCase()) || q.includes(r.n.toLowerCase())) return true;
    return cleanTokens.length > 0 && cleanTokens.every((t) => hay.includes(t));
  });

  const matchedAdmin = extraRooms.filter((cr) => {
    const num = String(cr.room_number || "").toLowerCase();
    const type = String(cr.type || "").toLowerCase();
    if (!num) return false;
    return q.includes(num) || (cleanTokens.length > 0 && cleanTokens.some((t) => num === t || type.includes(t)));
  });

  if (matched3d.length > 0 || matchedAdmin.length > 0) {
    const lines = [];
    matched3d.slice(0, 4).forEach((r) => {
      lines.push(`• **${r.n}** — ${FN[r.f]} floor (${CATN[TCAT[r.t]]})`);
    });
    matchedAdmin.slice(0, 3).forEach((cr) => {
      const already = matched3d.some((r) => r.s.toLowerCase() === String(cr.room_number).toLowerCase());
      if (!already) {
        lines.push(`• **Room ${cr.room_number}** — Floor ${cr.floor} (${cr.type}, ${cr.building || "Main Block"})`);
      }
    });
    return `Here is what I found in the campus building:\n${lines.join("\n")}\n\nOpen **Find Classroom** or **Campus Map** to see the 3D walking route there.`;
  }

  // 3. Timetable / Schedule queries
  if (/\b(timetable|schedule|period|class|classes|today|subject|lecture)\b/i.test(q)) {
    if (role === "student") {
      try {
        const res = await loadStudentTimetable(profile);
        if (res.status === "ready" && res.rows.length > 0) {
          const today = todayName();
          const todayRows = res.rows.filter((r) => r.day === today);
          if (todayRows.length > 0) {
            const now = new Date();
            const summary = todayRows
              .slice(0, 5)
              .map(
                (r) =>
                  `• P${r.period_number}: ${r.subject} (${toHHMM(r.start_time)}–${toHHMM(r.end_time)}) in Room ${r.room} [${periodStatus(r, now)}]`,
              )
              .join("\n");
            return `Here is your **${today}** schedule (${res.classKey.branch} Year ${res.classKey.year} Sec ${res.classKey.section}):\n${summary}\n\nOpen **My Timetable** for the full week view.`;
          }
        }
      } catch {}
      return "You can view your full daily and weekly schedule in **My Timetable** from the bottom bar or menu.";
    }
    if (role === "faculty") {
      return "You can view your teaching schedule in **My Timetable** or submit a room shift in **Request Classroom Change** from the menu.";
    }
    return "As an Admin, you can add, edit, and publish class schedules in **Manage Timetable**.";
  }

  // 4. Events queries
  if (/\b(event|events|fest|hackathon|workshop|seminar|upcoming)\b/i.test(q)) {
    try {
      const evs = await getEvents({ upcoming: true, past: false, role, userId: profile?.id });
      if (evs.length > 0) {
        const list = evs
          .slice(0, 3)
          .map((e) => `• **${e.title}** — ${formatEventDate(e.event_date)} (${formatEventTime(e.start_time)}) at ${e.location || "Campus"}`)
          .join("\n");
        return `Upcoming campus events:\n${list}\n\nCheck the **Events** page or tab for full details.`;
      }
    } catch {}
    return "Check the **Events** tab on your dashboard or open `/events` to see upcoming workshops, fests, and seminars.";
  }

  // 5. Notifications / Alerts
  if (/\b(notification|notifications|alert|alerts|notice|announcement)\b/i.test(q)) {
    try {
      const notifs = await getNotifications(3, role, profile?.id);
      if (notifs.length > 0) {
        const list = notifs.map((n) => `• **${n.title}**: ${n.message}`).join("\n");
        return `Latest notices:\n${list}`;
      }
    } catch {}
    return "You can view and manage alerts in the **Notifications** bell icon at the top.";
  }

  // 6. QR Code / Navigation / Role capabilities
  if (/\b(qr|scan|scanner|navigate|direction|map|3d)\b/i.test(q)) {
    if (role === "admin") {
      return "In **Manage Classrooms** and **QR Generator**, every classroom has an allocated QR code (`r_<room>`) that you can view, download as PNG, or print. Students and faculty scan it with the floating **QR Scanner** to jump directly to **Find Classroom** with that room set as their starting location.";
    }
    return "Tap **QR Scanner** on the bottom bar to scan any classroom's door QR code—it automatically sets your starting room in **Find Classroom** and builds a 3D route to your destination. You can also explore floors G–3 in **Campus Map**.";
  }

  // 7. Generic role-aware helpful response
  if (role === "admin") {
    return "I can help you with campus rooms, QR code allocation, timetables, notifications, events, and admin workflows. Try asking: *\"Where is CSE Mega Lab?\"*, *\"How do classroom QR codes work?\"*, or *\"Show upcoming events\"*.";
  }
  if (role === "faculty") {
    return "I can help you locate classrooms, labs, and HOD cabins, check campus events and notices, or guide you to **Request Classroom Change**. Try asking: *\"Where is Classroom 405?\"* or *\"Show upcoming events\"*.";
  }
  return "I can help you find any classroom, lab, HOD cabin, or facility (e.g. *\"Where is Classroom 301?\"*, *\"Where is Library?\"*, *\"Where is CSE Lab?\"*), check today's timetable, or view campus events.";
}

/* ── Conversations ── */

export async function getConversations(userId = null, role = null) {
  if (!isLocalOnlyUser(userId)) {
    try {
      const { data, error } = await supabase
        .from("conversations")
        .select("id, title, created_at, updated_at")
        .order("updated_at", { ascending: false });

      if (!error && data) return data;
    } catch {}
  }
  return readLocalStore(userId, role).conversations;
}

export async function createConversation(title = "New chat", userId = null, role = null) {
  if (!isLocalOnlyUser(userId)) {
    try {
      const { data, error } = await supabase
        .from("conversations")
        .insert({ title })
        .select("id, title, created_at, updated_at")
        .single();

      if (!error && data) return data;
    } catch {}
  }

  const store = readLocalStore(userId, role);
  const now = new Date().toISOString();
  const conv = { id: newLocalId("conv"), title, created_at: now, updated_at: now };
  store.conversations = [conv, ...store.conversations];
  store.messages[conv.id] = [];
  writeLocalStore(userId, role, store);
  return conv;
}

export async function updateConversationTitle(id, title, userId = null, role = null) {
  if (!isLocalOnlyUser(userId) && !String(id).startsWith("conv-")) {
    try {
      const { error } = await supabase
        .from("conversations")
        .update({ title, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (!error) return;
    } catch {}
  }

  const store = readLocalStore(userId, role);
  store.conversations = store.conversations.map((c) =>
    c.id === id ? { ...c, title, updated_at: new Date().toISOString() } : c,
  );
  writeLocalStore(userId, role, store);
}

export async function deleteConversation(id, userId = null, role = null) {
  if (!isLocalOnlyUser(userId) && !String(id).startsWith("conv-")) {
    try {
      const { error } = await supabase.from("conversations").delete().eq("id", id);
      if (!error) return true;
    } catch {}
  }

  const store = readLocalStore(userId, role);
  store.conversations = store.conversations.filter((c) => c.id !== id);
  delete store.messages[id];
  writeLocalStore(userId, role, store);
  return true;
}

/* ── Messages ── */

export async function getChatHistory(conversationId = null, userId = null, role = null) {
  if (!conversationId) return [];
  if (!isLocalOnlyUser(userId) && !String(conversationId).startsWith("conv-")) {
    try {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("id, role, content, created_at, sender_role")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })
        .limit(HISTORY_LIMIT);

      if (!error && data) return data;
    } catch {}
  }

  const store = readLocalStore(userId, role);
  // Filter messages based on role for faculty view
  let messages = store.messages[conversationId] || [];
  if (role === 'faculty') {
    // Faculty only see CR messages and assistant messages
    messages = messages.filter((m) => m.sender_role === 'cr' || m.sender_role === 'assistant');
  }
  return messages;
}

async function extractInvokeError(error) {
  if (!error) return null;
  if (error.context) {
    if (typeof error.context.json === "function") {
      try {
        const body = await error.context.json();
        return body?.error || body?.message || null;
      } catch {
        try {
          return await error.context.text();
        } catch {}
      }
    } else if (typeof error.context === "object") {
      return error.context.error || error.context.message || null;
    }
  }
  return error.message || null;
}

/**
 * Sends one message. Uses the Supabase Edge Function for signed-in Supabase
 * accounts when available, and automatically falls back to the built-in
 * CampusGuide local assistant for demo users or if the Edge Function is offline.
 */
export async function sendChatMessage(content, conversationId = null, profile = null) {
  const userId = profile?.id || null;
  const role = profile?.role || null;
  const useLocalOnly = isLocalOnlyUser(userId) || String(conversationId || "").startsWith("conv-");

  // Determine sender_role based on user role
  let senderRole = 'student';
  if (role === 'cr' || (role === 'student' && /* check if this student is a CR */ true)) {
    senderRole = 'cr';
  }

  if (!useLocalOnly) {
    try {
      const { data, error } = await supabase.functions.invoke("ai-chat", {
        body: { content, conversation_id: conversationId, sender_role: senderRole },
      });

      if (!error && data && !data.error && typeof data.reply === "string") {
        return data;
      }

      const detail = data?.error || (await extractInvokeError(error));
      console.warn("Edge ai-chat unavailable, using local campus assistant:", detail);
    } catch (err) {
      console.warn("Edge ai-chat failed, using local campus assistant:", err?.message);
    }
  }

  const reply = await generateLocalCampusReply(content, profile);
  const store = readLocalStore(userId, role);
  let convId = conversationId;
  const now = new Date().toISOString();
  const shortTitle = content.slice(0, 60) + (content.length > 60 ? "…" : "");

  if (!convId || !store.conversations.some((c) => c.id === convId)) {
    convId = newLocalId("conv");
    store.conversations = [
      { id: convId, title: shortTitle, created_at: now, updated_at: now },
      ...store.conversations,
    ];
    store.messages[convId] = [];
  } else {
    store.conversations = store.conversations
      .map((c) =>
        c.id === convId
          ? {
              ...c,
              title: !c.title || c.title === "New chat" ? shortTitle : c.title,
              updated_at: now,
            }
          : c,
      )
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  }

  const list = store.messages[convId] || [];
  list.push(
    { id: newLocalId("msg"), role: "user", content, created_at: now, sender_role: senderRole },
    { id: newLocalId("msg"), role: "assistant", content: reply, created_at: now },
  );
  store.messages[convId] = list.slice(-HISTORY_LIMIT);
  writeLocalStore(userId, role, store);

  return { reply, conversation_id: convId };
}

export async function clearChatHistory(conversationId = null, userId = null, role = null) {
  if (!isLocalOnlyUser(userId) && conversationId && !String(conversationId).startsWith("conv-")) {
    try {
      const { error } = await supabase
        .from("chat_messages")
        .delete()
        .eq("conversation_id", conversationId);
      if (!error) return true;
    } catch {}
  }

  const store = readLocalStore(userId, role);
  if (conversationId) {
    store.messages[conversationId] = [];
  }
  writeLocalStore(userId, role, store);
  return true;
}
