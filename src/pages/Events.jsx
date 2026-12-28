import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/AppLayout";
import {
  getEvents,
  getEventMeta,
  formatEventDate,
  formatEventTime,
  markEventRead,
  markAllEventsRead,
  dismissEventForUser,
} from "../services/eventService";

export default function Events() {
  const { profile } = useAuth();
  const role = profile?.role;
  const userId = profile?.id;
  const [events, setEvents] = useState([]);
  const [freshUnreadIds, setFreshUnreadIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("upcoming"); // upcoming | today | past

  useEffect(() => {
    let cancelled = false;
    async function loadEvents() {
      setLoading(true);
      try {
        const data = await getEvents({
          upcoming: tab !== "past",
          past: tab === "past",
          role,
          userId,
        });
        if (cancelled) return;
        const unreadIds = new Set(data.filter((ev) => !ev.is_read).map((ev) => ev.id));
        setEvents(data);
        setFreshUnreadIds(unreadIds);
        if (unreadIds.size > 0) {
          markAllEventsRead(data, role, userId);
        }
      } catch (err) {
        console.error("Failed to load events:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadEvents();
    return () => {
      cancelled = true;
    };
  }, [tab, role, userId]);

  const isDarkUnread = (ev) => !ev.is_read || freshUnreadIds.has(ev.id);

  function handleMarkRead(ev) {
    if (!isDarkUnread(ev)) return;
    markEventRead(ev.id, role, userId);
    setFreshUnreadIds((prev) => {
      const next = new Set(prev);
      next.delete(ev.id);
      return next;
    });
    setEvents((prev) => prev.map((e) => (e.id === ev.id ? { ...e, is_read: true } : e)));
  }

  function handleMarkAllRead() {
    markAllEventsRead(events, role, userId);
    setFreshUnreadIds(new Set());
    setEvents((prev) => prev.map((e) => ({ ...e, is_read: true })));
  }

  function handleDeleteEvent(e, id) {
    e.stopPropagation();
    dismissEventForUser(id, role, userId);
    setFreshUnreadIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
  }

  const upcomingEvents = events.filter((e) => e.status === "upcoming");
  const todayEvents = events.filter((e) => e.status === "today");
  const pastEvents = events.filter((e) => e.status === "past");

  const displayEvents =
    tab === "today" ? todayEvents : tab === "past" ? pastEvents : [...todayEvents, ...upcomingEvents];

  const hasUnreadVisible = displayEvents.some(isDarkUnread);

  return (
    <AppLayout title="Events" subtitle="College events, workshops & announcements">
      <div className="events-page">
        <div className="events-tabs-bar">
          <div className="events-tabs">
            <button className={`events-tab ${tab === "upcoming" ? "active" : ""}`} onClick={() => setTab("upcoming")}>
              Upcoming
              {upcomingEvents.length > 0 && <span className="tab-count">{upcomingEvents.length}</span>}
            </button>
            <button className={`events-tab ${tab === "today" ? "active" : ""}`} onClick={() => setTab("today")}>
              Today
              {todayEvents.length > 0 && <span className="tab-count">{todayEvents.length}</span>}
            </button>
            <button className={`events-tab ${tab === "past" ? "active" : ""}`} onClick={() => setTab("past")}>
              Past
              {pastEvents.length > 0 && <span className="tab-count">{pastEvents.length}</span>}
            </button>
          </div>
          {hasUnreadVisible && (
            <button type="button" className="mark-all-read-btn cg-link-btn" onClick={handleMarkAllRead}>
              Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p className="muted">Loading events…</p>
          </div>
        ) : displayEvents.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🎉</span>
            <h3>No events found</h3>
            <p className="muted">Check back later for upcoming events.</p>
          </div>
        ) : (
          <div className="events-list">
            {displayEvents.map((ev) => {
              const meta = getEventMeta(ev.event_type);
              const unread = isDarkUnread(ev);
              return (
                <div
                  key={ev.id}
                  className={`event-card ${unread ? "event-unread" : "event-read"}`}
                  style={{ borderLeftColor: meta.color, cursor: unread ? "pointer" : "default" }}
                  onClick={() => unread && handleMarkRead(ev)}
                >
                  <div className="event-header">
                    <div className="event-title-row">
                      <span className="event-icon">{meta.icon}</span>
                      <h3 className="event-title">
                        {ev.title}
                        {unread && <span className="cg-notif-new-pill">New</span>}
                      </h3>
                    </div>
                    <div className="event-header-actions">
                      <span className="event-status-badge" data-status={ev.status}>
                        {ev.status}
                      </span>
                      {unread && (
                        <button
                          type="button"
                          className="btn-sm btn-outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkRead(ev);
                          }}
                        >
                          Read
                        </button>
                      )}
                      <button
                        type="button"
                        className="cg-notif-del-btn"
                        onClick={(e) => handleDeleteEvent(e, ev.id)}
                        aria-label="Delete event"
                        title="Delete event"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {ev.description && <p className="event-description">{ev.description}</p>}

                  <div className="event-details-grid">
                    <div className="event-detail">
                      <span className="detail-label">📅 Date</span>
                      <span className="detail-value">{formatEventDate(ev.event_date)}</span>
                    </div>
                    <div className="event-detail">
                      <span className="detail-label">⏰ Time</span>
                      <span className="detail-value">
                        {formatEventTime(ev.start_time)} - {formatEventTime(ev.end_time)}
                      </span>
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
    </AppLayout>
  );
}
