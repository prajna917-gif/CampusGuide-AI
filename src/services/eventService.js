import { supabase } from "../supabase";

const READ_EVENTS_PREFIX = "campusguide_read_events_";
const DISMISSED_EVENTS_PREFIX = "campusguide_deleted_events_";
export const EVENTS_UPDATED_EVENT = "cg-events-updated";

function emitEventsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENTS_UPDATED_EVENT));
  }
}

function userScopeKey(role = null, userId = null) {
  return String(userId || role || "guest");
}

function getIdSet(prefix, role = null, userId = null) {
  try {
    const raw = localStorage.getItem(`${prefix}${userScopeKey(role, userId)}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveIdSet(prefix, role = null, userId = null, idSet) {
  try {
    localStorage.setItem(
      `${prefix}${userScopeKey(role, userId)}`,
      JSON.stringify(Array.from(idSet)),
    );
  } catch {}
}

const EVENT_TYPE_META = {
  college_fest: { label: "College Fest", icon: "🎉", color: "#7c3aed" },
  hackathon:   { label: "Hackathon",   icon: "💻", color: "#2563eb" },
  workshop:    { label: "Workshop",    icon: "🛠️", color: "#059669" },
  seminar:     { label: "Seminar",     icon: "🎤", color: "#d97706" },
  sports:      { label: "Sports",      icon: "⚽", color: "#dc2626" },
  cultural:    { label: "Cultural",    icon: "🎭", color: "#db2777" },
  exam:        { label: "Exam",        icon: "📝", color: "#475569" },
  other:       { label: "Other",       icon: "📌", color: "#64748b" },
};

export function getEventMeta(type) {
  return EVENT_TYPE_META[type] || EVENT_TYPE_META.other;
}

export async function getEvents({ status, upcoming = true, today = false, past = false, role, userId } = {}) {
  let query = supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (status) {
    query = query.eq("status", status);
  } else if (upcoming && !today && !past) {
    query = query.in("status", ["upcoming", "today"]);
  } else if (past) {
    query = query.eq("status", "past");
  }

  if (role) {
    query = query.contains("target_roles", [role]);
  }

  const { data, error } = await query;
  if (error) {
    console.warn("Events fetch error:", error.message);
    return [];
  }

  const list = data ?? [];
  if (!role && !userId) {
    return list;
  }

  const readSet = getIdSet(READ_EVENTS_PREFIX, role, userId);
  const dismissedSet = getIdSet(DISMISSED_EVENTS_PREFIX, role, userId);
  return list
    .filter((ev) => !dismissedSet.has(String(ev.id)))
    .map((ev) => ({
      ...ev,
      is_read: readSet.has(String(ev.id)),
    }));
}

export async function getEventById(id) {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.warn("Event fetch error:", error.message);
    return null;
  }
  return data;
}

export function markEventRead(eventId, role = null, userId = null) {
  const readSet = getIdSet(READ_EVENTS_PREFIX, role, userId);
  readSet.add(String(eventId));
  saveIdSet(READ_EVENTS_PREFIX, role, userId, readSet);
  emitEventsUpdated();
}

export function markAllEventsRead(eventsList = [], role = null, userId = null) {
  const readSet = getIdSet(READ_EVENTS_PREFIX, role, userId);
  for (const ev of eventsList) {
    readSet.add(String(ev.id));
  }
  saveIdSet(READ_EVENTS_PREFIX, role, userId, readSet);
  emitEventsUpdated();
}

export function dismissEventForUser(eventId, role = null, userId = null) {
  const dismissedSet = getIdSet(DISMISSED_EVENTS_PREFIX, role, userId);
  dismissedSet.add(String(eventId));
  saveIdSet(DISMISSED_EVENTS_PREFIX, role, userId, dismissedSet);
  emitEventsUpdated();
}

export async function createEvent(event) {
  const { data, error } = await supabase
    .from("events")
    .insert(event)
    .select()
    .single();

  if (error) throw error;
  emitEventsUpdated();
  return data;
}

export async function updateEvent(id, updates) {
  const { data, error } = await supabase
    .from("events")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  emitEventsUpdated();
  return data;
}

export async function deleteEvent(id) {
  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", id);

  if (error) throw error;
  emitEventsUpdated();
}

export function formatEventTime(timeStr) {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function formatEventDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
