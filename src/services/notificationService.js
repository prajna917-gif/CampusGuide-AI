import { supabase } from "../supabase";

const LOCAL_STORAGE_KEY = "campusguide_notifications_data";
const READ_STORAGE_PREFIX = "campusguide_read_notifications_";
const DELETED_STORAGE_PREFIX = "campusguide_deleted_notifications_";
export const NOTIF_UPDATED_EVENT = "cg-notifications-updated";

function generateId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function emitNotificationsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(NOTIF_UPDATED_EVENT));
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

function isVisible(notif, role, userId) {
  if (role === "admin") return true;
  if (userId && notif.user_id === userId) return true;
  if (notif.user_id === null || notif.user_id === undefined) {
    if (notif.role === null || notif.role === undefined) return true;
    if (role && notif.role === role) return true;
  }
  return false;
}

const DEFAULT_NOTIFICATIONS = [
  {
    id: "demo-1",
    user_id: null,
    role: null,
    title: "Welcome to CampusGuide!",
    message: "Navigate your campus easily using the indoor map.",
    type: "info",
    related_room_id: null,
    related_allocation_id: null,
    is_read: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    user_id: null,
    role: "faculty",
    title: "Room Booking System Live",
    message: "You can now request classroom changes directly from your dashboard.",
    type: "success",
    related_room_id: null,
    related_allocation_id: null,
    is_read: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-3",
    user_id: null,
    role: null,
    title: "Holiday Notice",
    message: "College will remain closed on Oct 15th for a public holiday.",
    type: "warning",
    related_room_id: null,
    related_allocation_id: null,
    is_read: false,
    created_at: new Date().toISOString(),
  },
];

// ─── ICON / COLOR MAP ────────────────────────────────────────────────────────
export const NOTIF_ICON = {
  info: "ℹ️",
  warning: "⚠️",
  success: "✅",
  error: "🔴",
  room_change: "🏫",
};

function getLocalNotifications() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_NOTIFICATIONS));
      return DEFAULT_NOTIFICATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_NOTIFICATIONS;
  }
}

function setLocalNotifications(items) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

function mergeNotifications(remote, local) {
  const byId = new Map();
  for (const n of local) byId.set(String(n.id), n);
  for (const n of remote) byId.set(String(n.id), n);
  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

// ─── FETCH ────────────────────────────────────────────────────────────────────

/**
 * Fetch notifications for the current user (personal + role-broadcasts).
 * Merges per-user read state so broadcast notifications (user_id IS NULL)
 * stay marked as read once seen even when Supabase RLS disallows UPDATE on broadcasts.
 */
export async function getNotifications(limit = 30, role = null, userId = null) {
  const readSet = getIdSet(READ_STORAGE_PREFIX, role, userId);
  const deletedSet = getIdSet(DELETED_STORAGE_PREFIX, role, userId);
  const local = getLocalNotifications();

  let sourceList = local;
  try {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(Math.max(limit, 50));

    if (error) {
      console.warn("Notifications fetch error:", error.message);
      throw error;
    }
    const remote = data ?? [];
    // Include any offline/local-only notifications alongside remote notifications
    const localOnly = local.filter((n) => String(n.id).startsWith("local-"));
    sourceList = remote.length > 0 ? mergeNotifications(remote, localOnly) : local;
  } catch {
    sourceList = local;
  }

  return sourceList
    .filter((n) => !deletedSet.has(String(n.id)))
    .filter((n) => (role || userId ? isVisible(n, role, userId) : true))
    .slice(0, limit)
    .map((n) => ({
      ...n,
      is_read: Boolean(n.is_read) || readSet.has(String(n.id)),
    }));
}

/**
 * Count unread notifications for the current user.
 */
export async function getUnreadCount(role = null, userId = null) {
  const items = await getNotifications(100, role, userId);
  return items.filter((n) => !n.is_read).length;
}

// ─── MARK AS READ ─────────────────────────────────────────────────────────────

/**
 * Mark a single notification as read (without deleting it).
 */
export async function markAsRead(notificationId, role = null, userId = null) {
  const idStr = String(notificationId);
  const readSet = getIdSet(READ_STORAGE_PREFIX, role, userId);
  readSet.add(idStr);
  saveIdSet(READ_STORAGE_PREFIX, role, userId, readSet);

  const local = getLocalNotifications();
  const updated = local.map((n) => (String(n.id) === idStr ? { ...n, is_read: true } : n));
  setLocalNotifications(updated);

  if (userId && !String(userId).startsWith("demo-") && !idStr.startsWith("demo-") && !idStr.startsWith("local-")) {
    try {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notificationId)
        .eq("user_id", userId);
    } catch {}
  }

  emitNotificationsUpdated();
}

/**
 * Delete a notification for the current user (and from Supabase if permitted).
 */
export async function deleteNotification(notificationId, role = null, userId = null) {
  const idStr = String(notificationId);
  const deletedSet = getIdSet(DELETED_STORAGE_PREFIX, role, userId);
  deletedSet.add(idStr);
  saveIdSet(DELETED_STORAGE_PREFIX, role, userId, deletedSet);

  const local = getLocalNotifications();
  const updated = local.filter((n) => String(n.id) !== idStr);
  setLocalNotifications(updated);

  try {
    await supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId);
  } catch {}

  emitNotificationsUpdated();
}

/**
 * Mark all visible notifications as read for the current user.
 */
export async function markAllAsRead(role = null, userId = null) {
  const visible = await getNotifications(100, role, userId);
  const readSet = getIdSet(READ_STORAGE_PREFIX, role, userId);
  for (const n of visible) {
    readSet.add(String(n.id));
  }
  saveIdSet(READ_STORAGE_PREFIX, role, userId, readSet);

  const local = getLocalNotifications();
  const updated = local.map((n) =>
    isVisible(n, role, userId) ? { ...n, is_read: true } : n,
  );
  setLocalNotifications(updated);

  if (userId && !String(userId).startsWith("demo-")) {
    try {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false);
    } catch {}
  }

  emitNotificationsUpdated();
}

// ─── ADMIN: POST NOTIFICATION ─────────────────────────────────────────────────

/**
 * Post a notification (admin only).
 */
export async function postNotification({ title, message, type = "info", role = null, userId = null }) {
  const notif = {
    id: generateId(),
    user_id: userId || null,
    role: role || null,
    title,
    message,
    type,
    is_read: false,
    created_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from("notifications")
      .insert({ title, message, type, role, user_id: userId })
      .select();
    if (error) throw error;
    if (data?.[0]) {
      emitNotificationsUpdated();
      return data[0];
    }
  } catch {}

  const local = getLocalNotifications();
  setLocalNotifications([notif, ...local]);
  emitNotificationsUpdated();
  return notif;
}

// ─── RELATIVE TIME HELPER ─────────────────────────────────────────────────────
export function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? "s" : ""} ago`;
}
