import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  NOTIF_ICON,
  NOTIF_UPDATED_EVENT,
  timeAgo,
  deleteNotification,
} from "../services/notificationService";
import {
  getEvents,
  getEventMeta,
  formatEventDate,
  formatEventTime,
  markEventRead,
  markAllEventsRead,
  dismissEventForUser,
  EVENTS_UPDATED_EVENT,
} from "../services/eventService";

export default function FacultyDashboard() {
  const { profile } = useAuth();
  const facultyName = profile?.name || "Dr. Sneha";
  const [activeTab, setActiveTab] = useState("cards"); // "cards" | "notifications" | "events"
  const [notifications, setNotifications] = useState([]);
  const [freshUnreadIds, setFreshUnreadIds] = useState(() => new Set());
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [freshUnreadEventIds, setFreshUnreadEventIds] = useState(() => new Set());
  const [unreadEventsCount, setUnreadEventsCount] = useState(0);
  const [eventsLoading, setEventsLoading] = useState(false);

  const loadNotifications = useCallback(async () => {
    setNotifLoading(true);
    const [data, count] = await Promise.all([
      getNotifications(30, profile?.role, profile?.id),
      getUnreadCount(profile?.role, profile?.id),
    ]);
    setNotifications(data);
    setUnreadCount(count);
    setNotifLoading(false);
  }, [profile?.role, profile?.id]);

  const loadEvents = useCallback(async () => {
    setEventsLoading(true);
    const role = profile?.role;
    const data = await getEvents({ upcoming: true, past: false, role, userId: profile?.id });
    setEvents(data);
    setUnreadEventsCount(data.filter((ev) => !ev.is_read).length);
    setEventsLoading(false);
  }, [profile?.role, profile?.id]);

  useEffect(() => {
    loadNotifications();
    const onSync = () => {
      getNotifications(30, profile?.role, profile?.id).then((data) => {
        setNotifications(data);
        setUnreadCount(data.filter((n) => !n.is_read).length);
      }).catch(() => {});
    };
    window.addEventListener(NOTIF_UPDATED_EVENT, onSync);
    return () => window.removeEventListener(NOTIF_UPDATED_EVENT, onSync);
  }, [loadNotifications, profile?.role, profile?.id]);

  useEffect(() => {
    if (activeTab === "notifications" && unreadCount > 0) {
      const newlySeen = new Set(notifications.filter((n) => !n.is_read).map((n) => n.id));
      if (newlySeen.size > 0) {
        setFreshUnreadIds((prev) => new Set([...prev, ...newlySeen]));
      }
      markAllAsRead(profile?.role, profile?.id).then(() => {
        setUnreadCount(0);
      });
    } else if (activeTab !== "notifications" && freshUnreadIds.size > 0) {
      setFreshUnreadIds(new Set());
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  }, [activeTab, unreadCount, notifications, freshUnreadIds.size, profile?.role, profile?.id]);

  useEffect(() => {
    loadEvents();
    const onEventsSync = () => {
      getEvents({ upcoming: true, past: false, role: profile?.role, userId: profile?.id })
        .then((data) => {
          setEvents(data);
          setUnreadEventsCount(data.filter((ev) => !ev.is_read).length);
        })
        .catch(() => {});
    };
    window.addEventListener(EVENTS_UPDATED_EVENT, onEventsSync);
    return () => window.removeEventListener(EVENTS_UPDATED_EVENT, onEventsSync);
  }, [loadEvents, profile?.role, profile?.id]);

  useEffect(() => {
    if (activeTab === "events" && unreadEventsCount > 0) {
      const newlySeen = new Set(events.filter((ev) => !ev.is_read).map((ev) => ev.id));
      if (newlySeen.size > 0) {
        setFreshUnreadEventIds((prev) => new Set([...prev, ...newlySeen]));
      }
      markAllEventsRead(events, profile?.role, profile?.id);
      setUnreadEventsCount(0);
    } else if (activeTab !== "events" && freshUnreadEventIds.size > 0) {
      setFreshUnreadEventIds(new Set());
      setEvents((prev) => prev.map((ev) => ({ ...ev, is_read: true })));
    }
  }, [activeTab, unreadEventsCount, events, freshUnreadEventIds.size, profile?.role, profile?.id]);

  async function handleMarkRead(id) {
    await markAsRead(id, profile?.role, profile?.id);
    setFreshUnreadIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(next.filter((n) => !n.is_read).length);
      return next;
    });
  }

  async function handleMarkAllRead() {
    await markAllAsRead(profile?.role, profile?.id);
    setFreshUnreadIds(new Set());
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  }

  async function handleDeleteNotification(id) {
    await deleteNotification(id, profile?.role, profile?.id);
    setFreshUnreadIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setNotifications((prev) => {
      const next = prev.filter((n) => n.id !== id);
      setUnreadCount(next.filter((n) => !n.is_read).length);
      return next;
    });
  }

  function handleMarkEventRead(id) {
    markEventRead(id, profile?.role, profile?.id);
    setFreshUnreadEventIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setEvents((prev) => {
      const next = prev.map((ev) => (ev.id === id ? { ...ev, is_read: true } : ev));
      setUnreadEventsCount(next.filter((ev) => !ev.is_read).length);
      return next;
    });
  }

  function handleMarkAllEventsRead() {
    markAllEventsRead(events, profile?.role, profile?.id);
    setFreshUnreadEventIds(new Set());
    setEvents((prev) => prev.map((ev) => ({ ...ev, is_read: true })));
    setUnreadEventsCount(0);
  }

  function handleDeleteEvent(id) {
    dismissEventForUser(id, profile?.role, profile?.id);
    setFreshUnreadEventIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setEvents((prev) => {
      const next = prev.filter((ev) => ev.id !== id);
      setUnreadEventsCount(next.filter((ev) => !ev.is_read).length);
      return next;
    });
  }

  return (
    <AppLayout
      title="Faculty Dashboard"
      subtitle="Your teaching schedule & updates"
    >
      {/* Welcome Header (Matching Screen 5) */}
      <div className="dashboard-welcome-banner">
        <h1 className="greeting-text">Welcome, {facultyName}</h1>
        <p className="greeting-sub">Here's your faculty dashboard.</p>
      </div>

      {/* Tab Bar: Quick Cards, Notifications & Events */}
      <div className="faculty-tab-bar">
        {["cards", "notifications", "events"].map((tab) => (
          <button
            key={tab}
            className={`faculty-tab-btn${activeTab === tab ? " active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "cards" ? "Quick Cards" : tab === "notifications" ? (
              <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                Notifications
                {unreadCount > 0 && (
                  <span className="notif-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
                )}
              </span>
            ) : (
              <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                Events
                {eventsLoading && (
                  <span className="spinner-small" />
                )}
                {unreadEventsCount > 0 && (
                  <span className="notif-badge">{unreadEventsCount > 9 ? "9+" : unreadEventsCount}</span>
                )}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── QUICK CARDS (DEFAULT) ── */}
      {activeTab === "cards" && (
        <div className="portal-cards-grid">
          <Link to="/faculty/timetable" className="portal-card card-blue">
            <div className="portal-icon-box icon-blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div className="portal-card-body">
              <h3>My Timetable</h3>
              <span className="card-link-text">View your classes ›</span>
            </div>
          </Link>

          <Link to="/find-classroom?dest=r_204" className="portal-card card-green">
            <div className="portal-icon-box icon-green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <div className="portal-card-body">
              <h3>My Classroom</h3>
              <span className="card-link-text">View assigned room ›</span>
            </div>
          </Link>

          <Link to="/faculty/request-change" className="portal-card card-indigo">
            <div className="portal-icon-box icon-indigo">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 3h5v5" />
                <path d="M4 20L21 3" />
                <path d="M21 16v5h-5" />
                <path d="M15 15l6 6" />
                <path d="M4 4l5 5" />
              </svg>
            </div>
            <div className="portal-card-body">
              <h3>Request Change</h3>
              <span className="card-link-text">Change classroom ›</span>
            </div>
          </Link>

          <Link to="/profile" className="portal-card card-purple">
            <div className="portal-icon-box icon-purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div className="portal-card-body">
              <h3>Profile</h3>
              <span className="card-link-text">View / edit details ›</span>
            </div>
          </Link>
        </div>
      )}

      {/* ── NOTIFICATIONS ── */}
      {activeTab === "notifications" && (
        <div className="notification-panel">
          <div className="notification-header">
            <h2>Notifications</h2>
            {unreadCount > 0 && (
              <button className="mark-all-read-btn" onClick={handleMarkAllRead}>
                Mark all read
              </button>
            )}
          </div>

          {notifLoading ? (
            <div className="empty-state"><span className="empty-icon">⏳</span><p>Loading...</p></div>
          ) : notifications.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🔔</span>
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="notification-list">
              {notifications.map((notif) => {
                const isDarkUnread = !notif.is_read || freshUnreadIds.has(notif.id);
                return (
                <div
                  key={notif.id}
                  className={`notification-item cg-notif-row ${isDarkUnread ? "notif-unread unread" : "notif-read read"}`}
                  onClick={() => isDarkUnread && handleMarkRead(notif.id)}
                  style={{ cursor: isDarkUnread ? "pointer" : "default" }}
                >
                  <div className={`notification-icon notif-${notif.type}`}>
                    {NOTIF_ICON[notif.type] ?? "ℹ️"}
                  </div>
                  <div className="notification-content">
                    <div className="notification-title">
                      {notif.title}
                      {isDarkUnread && <span className="cg-notif-new-pill">New</span>}
                    </div>
                    <div className="notification-message">{notif.message}</div>
                  </div>
                  <div className="notification-time">{timeAgo(notif.created_at)}</div>
                  <div className="notification-actions">
                    {isDarkUnread && (
                      <button
                        className="btn-sm btn-outline"
                        onClick={(e) => { e.stopPropagation(); handleMarkRead(notif.id); }}
                      >
                        Read
                      </button>
                    )}
                    <button
                      className="btn-sm btn-danger"
                      onClick={(e) => { e.stopPropagation(); handleDeleteNotification(notif.id); }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── EVENTS ── */}
      {activeTab === "events" && (
        <div className="events-panel">
          <div className="events-panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h2 style={{ margin: 0 }}>Events</h2>
            {events.some((ev) => !ev.is_read || freshUnreadEventIds.has(ev.id)) && (
              <button className="mark-all-read-btn" onClick={handleMarkAllEventsRead}>
                Mark all read
              </button>
            )}
          </div>

          {eventsLoading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p className="muted">Loading events…</p>
            </div>
          ) : events.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🎉</span>
              <p>No events found</p>
            </div>
          ) : (
            <div className="events-list">
              {events.map((ev) => {
                const meta = getEventMeta(ev.event_type);
                const isDarkUnread = !ev.is_read || freshUnreadEventIds.has(ev.id);
                return (
                  <div
                    key={ev.id}
                    className={`event-card ${isDarkUnread ? "event-unread" : "event-read"}`}
                    style={{ borderLeftColor: meta.color, cursor: isDarkUnread ? "pointer" : "default" }}
                    onClick={() => isDarkUnread && handleMarkEventRead(ev.id)}
                  >
                    <div className="event-header">
                      <div className="event-title-row">
                        <span className="event-icon">{meta.icon}</span>
                        <h3 className="event-title">
                          {ev.title}
                          {isDarkUnread && <span className="cg-notif-new-pill">New</span>}
                        </h3>
                      </div>
                      <div className="event-header-actions">
                        <span className="event-status-badge" data-status={ev.status}>
                          {ev.status}
                        </span>
                        {isDarkUnread && (
                          <button
                            className="btn-sm btn-outline"
                            onClick={(e) => { e.stopPropagation(); handleMarkEventRead(ev.id); }}
                          >
                            Read
                          </button>
                        )}
                        <button
                          className="btn-sm btn-danger"
                          onClick={(e) => { e.stopPropagation(); handleDeleteEvent(ev.id); }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <p className="event-description">{ev.description}</p>

                    <div className="event-details-grid">
                      <div className="event-detail">
                        <span className="detail-label">📅 Date</span>
                        <span className="detail-value">{formatEventDate(ev.event_date)}</span>
                      </div>
                      <div className="event-detail">
                        <span className="detail-label">⏰ Time</span>
                        <span className="detail-value">{formatEventTime(ev.start_time)} - {formatEventTime(ev.end_time)}</span>
                      </div>
                      {ev.location && (
                        <div className="event-detail">
                          <span className="detail-label">📍 Location</span>
                          <span className="detail-value">{ev.location}</span>
                        </div>
                      )}
                      {ev.organizer && (
                        <div className="event-detail">
                          <span className="detail-label">👤 Organizer</span>
                          <span className="detail-value">{ev.organizer}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}
