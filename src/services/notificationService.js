import { supabase } from "../supabase";

const LOCAL_STORAGE_KEY = "campusguide_notifications_data";

function generateId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function mergeNotifications(local, remote) {
  const byId = new Map();
  for (const n of local) byId.set(n.id, n);
  for (const n of remote) byId.set(n.id, n);
  return Array.from(byId.values());
}

function isVisible(notif, role, userId) {
  if (role === "admin") return true;
  if (userId && notif.user_id === userId) return true;
  if (notif.user_id === null) {
    if (notif.role === null) return true;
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
  info:        "ℹ️",
  warning:     "⚠️",
  success:     "✅",
  error:       "🔴",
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

// ─── FETCH ────────────────────────────────────────────────────────────────────

/**
 * Fetch notifications for the current user (personal + role-broadcasts).
 * Falls back to localStorage (demo mode) if Supabase is unavailable.
 */
export async function getNotifications(limit = 30, role = null) {
  try {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.warn("Notifications fetch error:", error.message);
      throw error;
    }
    return data ?? [];
  } catch {
    const local = getLocalNotifications();
    if (role) {
      return local
        .filter((n) => isVisible(n, role))
        .slice(0, limit);
    }
    return local.slice(0, limit);
  }
}

/**
 * Count unread notifications for the current user.
 */
export async function getUnreadCount(role = null) {
  try {
    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false);

    if (error) throw error;
    return count ?? 0;
  } catch {
    const local = getLocalNotifications();
    if (role) {
      return local
        .filter((n) => isVisible(n, role))
        .filter((n) => !n.is_read)
        .length;
    }
    return local.filter((n) => !n.is_read).length;
  }
}

// ─── MARK AS READ ─────────────────────────────────────────────────────────────

/**
 * Mark a single notification as read.
 */
export async function markAsRead(notificationId) {
  const local = getLocalNotifications();
  const updated = local.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n));
  setLocalNotifications(updated);

  try {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId);
  } catch {}

  // Also remove from supabase permanently
  try {
    await supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId);
  } catch {}
}

/**
 * Delete a notification permanently.
 */
export async function deleteNotification(notificationId) {
  const local = getLocalNotifications();
  const updated = local.filter((n) => n.id !== notificationId);
  setLocalNotifications(updated);

  try {
    await supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId);
  } catch {}
}

export async function markAllAsRead(role = null, userId = null) {
  const local = getLocalNotifications();
  const updated = local.map((n) => isVisible(n, role, userId) ? { ...n, is_read: true } : n);
  setLocalNotifications(updated);

  try {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);
  } catch {}
}

// ─── ADMIN: POST NOTIFICATION ─────────────────────────────────────────────────

/**
 * Post a notification (admin only).
 * @param {object} opts
 * @param {string} opts.title
 * @param {string} opts.message
 * @param {'info'|'warning'|'success'|'error'|'room_change'} [opts.type]
 * @param {'student'|'faculty'|'admin'|null} [opts.role] - null = all roles
 * @param {string|null} [opts.userId]  - null = broadcast to role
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

  // Try Supabase first; fall back to localStorage for offline/demo/RLS-blocked cases
  // so admin broadcasts still reach students and faculty.
  try {
    const { data, error } = await supabase
      .from("notifications")
      .insert({ title, message, type, role, user_id: userId })
      .select();
    if (error) throw error;
    if (data?.[0]) return data[0];
  } catch {}

  const local = getLocalNotifications();
  setLocalNotifications([notif, ...local]);
  return notif;
}

// ─── RELATIVE TIME HELPER ─────────────────────────────────────────────────────
export function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60)  return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? "s" : ""} ago`;
}
