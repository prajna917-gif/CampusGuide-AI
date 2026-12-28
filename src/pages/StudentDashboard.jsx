import { useState, useEffect, useCallback, useMemo } from "react";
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
import {
  loadStudentTimetable,
  todayName,
  periodStatus,
  toHHMM,
  TIMETABLE_DAYS,
} from "../services/timetableService";
import { getMyClassGroup, updateClassStatus } from "../services/classRepresentativeService";

function classImageKey(cls) {
  if (!cls) return null;
  const ord = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th" }[cls.year] || `${cls.year}th`;
  return `timetable-${ord}-${String(cls.branch).toLowerCase()}-${String(cls.section).toLowerCase()}`;
}

function TimetableImage({ cls }) {
  const key = classImageKey(cls);
  const [hasImage, setHasImage] = useState(Boolean(key));
  if (!key) return null;
  return (
    <div className="cg-timetable-image-wrapper">
      <img
        src={`/timetable-${key}.jpeg`}
        alt={`Timetable for ${cls.branch} Year ${cls.year} Sec ${cls.section} Sem ${cls.semester}`}
        className="cg-timetable-image"
        onError={() => setHasImage(false)}
      />
      {!hasImage && <div className="cg-tt-empty">No timetable image available for this class.</div>}
    </div>
  );
}

function groupByDay(rows) {
  return rows.reduce((acc, row) => {
    (acc[row.day] ||= []).push(row);
    return acc;
  }, {});
}

function TodayTimetablePanel({ timetableRows, classKey, now }) {
  const today = todayName(now);
  const byDay = useMemo(() => groupByDay(timetableRows), [timetableRows]);
  const todayRows = byDay[today] || [];

  const todayWithStatus = todayRows.map((row) => ({
    row,
    status: periodStatus(row, now),
  }));

  const current = todayWithStatus.find((p) => p.status === "current")?.row;
  const upcoming = todayWithStatus.find((p) => p.status === "upcoming")?.row;

  if (todayRows.length === 0) {
    return (
      <div className="cg-timetable-panel cg-card">
        <div className="cg-timetable-header">
          <div className="cg-timetable-title-row">
            <h3>Today's Timetable</h3>
            <span className="cg-timetable-date">
              {now.toLocaleDateString("en-US", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </span>
          </div>
          {classKey && (
            <div className="cg-class-info">
              {classKey.branch} · Year {classKey.year} · Sec {classKey.section} · Sem {classKey.semester}
            </div>
          )}
        </div>
        <TimetableImage cls={classKey} />
        <div className="cg-tt-empty">No classes scheduled for today.</div>
      </div>
    );
  }

  return (
    <div className="cg-timetable-panel cg-card">
      <div className="cg-timetable-header">
        <div className="cg-timetable-title-row">
          <h3>Today's Timetable</h3>
          <span className="cg-timetable-date">
            {now.toLocaleDateString("en-US", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </span>
        </div>
        {classKey && (
          <div className="cg-class-info">
            {classKey.branch} · Year {classKey.year} · Sec {classKey.section} · Sem {classKey.semester}
          </div>
        )}
      </div>

      <TimetableImage cls={classKey} />

      <div className="cg-timetable-content">
        <div className="cg-now-grid">
          <div className="cg-now-card current">
            <div className="cg-now-head">
              <span className="cg-now-dot current" />
              <span className="cg-now-title">Current Period</span>
            </div>
            {current ? (
              <>
                <div className="cg-now-subject">{current.subject}</div>
                <div className="cg-now-meta">{current.faculty} · {current.room}</div>
                <div className="cg-now-time">
                  {toHHMM(current.start_time)} – {toHHMM(current.end_time)}
                  {current.period_number ? ` · P${current.period_number}` : ""}
                </div>
              </>
            ) : (
              <div className="cg-now-empty">No class in progress</div>
            )}
          </div>

          <div className="cg-now-card upcoming">
            <div className="cg-now-head">
              <span className="cg-now-dot upcoming" />
              <span className="cg-now-title">Upcoming Period</span>
            </div>
            {upcoming ? (
              <>
                <div className="cg-now-subject">{upcoming.subject}</div>
                <div className="cg-now-meta">{upcoming.faculty} · {upcoming.room}</div>
                <div className="cg-now-time">
                  {toHHMM(upcoming.start_time)} – {toHHMM(upcoming.end_time)}
                  {upcoming.period_number ? ` · P${upcoming.period_number}` : ""}
                </div>
              </>
            ) : (
              <div className="cg-now-empty">All periods done for today</div>
            )}
          </div>
        </div>

        <div className="cg-progress-list">
          {todayWithStatus.map(({ row, status: st }) => (
            <div key={row.id} className={`cg-progress-row st-${st}`}>
              <span className="cg-period">P{row.period_number}</span>
              <div className="cg-progress-main">
                <strong>{row.subject}</strong>
                <span>{row.faculty}</span>
              </div>
              <span className="cg-room-sm">Room {row.room}</span>
              <span className={`cg-status ${st}`}>
                {st === "current" ? "In Progress" : st === "upcoming" ? "Upcoming" : "Completed"}
              </span>
            </div>
          ))}
        </div>

        <Link to="/student/timetable" className="cg-view-full-timetable">
          View Full Timetable →
        </Link>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { profile } = useAuth();
  const studentName = profile?.name || "Manya";
  const [activeTab, setActiveTab] = useState("cards");
  const [notifications, setNotifications] = useState([]);
  const [freshUnreadIds, setFreshUnreadIds] = useState(() => new Set());
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [timetableState, setTimetableState] = useState({
    loading: true,
    rows: [],
    classKey: null,
    status: "ready",
  });
  const [now, setNow] = useState(() => new Date());
  const [classGroup, setClassGroup] = useState(null);
  const [classGroupError, setClassGroupError] = useState("");
  const [savingClassStatus, setSavingClassStatus] = useState(false);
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

  const loadTimetable = useCallback(async () => {
    setTimetableState((s) => ({ ...s, loading: true }));
    const result = await loadStudentTimetable(profile);
    setTimetableState({
      loading: false,
      rows: result.rows,
      classKey: result.classKey,
      status: result.status,
    });
  }, [profile]);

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

  useEffect(() => {
    loadTimetable();
  }, [loadTimetable]);

  useEffect(() => {
    let active = true;
    if (profile?.role !== "student") return undefined;
    getMyClassGroup(profile)
      .then((group) => { if (active) setClassGroup(group); })
      .catch((error) => { if (active) setClassGroupError(error.message || "Class status unavailable"); });
    return () => { active = false; };
  }, [profile]);

  async function handleClassStatusChange(event) {
    if (!classGroup) return;
    setSavingClassStatus(true);
    setClassGroupError("");
    try {
      const updated = await updateClassStatus(classGroup.id, event.target.value);
      setClassGroup(updated);
    } catch (error) {
      setClassGroupError(error.message || "Could not update class status");
    } finally {
      setSavingClassStatus(false);
    }
  }

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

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

  const cards = [
    { label: "Find Classroom", desc: "Search & navigate", to: "/find-classroom", icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    )},
    { label: "Campus Map", desc: "Explore building map", to: "/map", icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    )},
    { label: "Your Profile", desc: "View / edit details", to: "/profile", icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    )},
  ];

  const { loading, rows, classKey, status } = timetableState;

  return (
    <AppLayout
      title="Student Dashboard"
      subtitle="Your campus overview & schedule"
    >
      <div className="dashboard-welcome-banner cg-welcome-banner">
        <h1 className="greeting-text">Good Morning, {studentName}! 👋</h1>
        <p className="greeting-sub">Here&apos;s your today&apos;s overview.</p>
      </div>

      {!loading && status === "ready" && (
        <TodayTimetablePanel timetableRows={rows} classKey={classKey} now={now} />
      )}

      {classGroup?.cr_id === profile?.id && (
        <div className="cg-card" style={{ marginBottom: "18px", padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
            <div>
              <h3 style={{ margin: 0 }}>Class status</h3>
              <p className="cg-muted" style={{ margin: "4px 0 0" }}>You are the CR for this class. Keep classmates updated.</p>
            </div>
            <select value={classGroup.class_status} onChange={handleClassStatusChange} disabled={savingClassStatus}>
              <option value="empty">Empty</option>
              <option value="has_class">Has class</option>
            </select>
          </div>
          {classGroupError && <p style={{ color: "#b91c1c", marginBottom: 0 }}>{classGroupError}</p>}
        </div>
      )}

      {loading && (
        <div className="cg-timetable-panel cg-card cg-center">
          <div className="spinner" />
          <p className="cg-muted">Loading your timetable…</p>
        </div>
      )}

      {status === "missing-class" && (
        <div className="cg-timetable-panel cg-card cg-center">
          <h3>Class information unavailable</h3>
          <p className="cg-muted">Your class information is not available. Please contact the administrator.</p>
        </div>
      )}

      {status === "empty" && (
        <div className="cg-timetable-panel cg-card cg-center">
          <h3>No timetable published yet</h3>
          <p className="cg-muted">Your timetable for this class has not been published.</p>
        </div>
      )}

      <div className="student-tab-bar cg-seg-tabs">
        {["cards", "notifications", "events"].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "cards" ? "Quick Cards" : tab === "notifications" ? (
              <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                Notifications
                {unreadCount > 0 && (
                  <span className="notif-badge cg-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
                )}
              </span>
            ) : (
              <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                Events
                {eventsLoading && (
                  <span className="spinner-small" />
                )}
                {unreadEventsCount > 0 && (
                  <span className="notif-badge cg-badge">{unreadEventsCount > 9 ? "9+" : unreadEventsCount}</span>
                )}
              </span>
            )}
          </button>
        ))}
      </div>

      {activeTab === "cards" && (
        <div className="portal-cards-grid cg-grid-2x2">
          {cards.map((card) => (
            <Link key={card.label} to={card.to} className="portal-card cg-tile">
              <div className="portal-icon-box cg-tile-icon">
                {card.icon}
              </div>
              <div className="portal-card-body">
                <h3>{card.label}</h3>
                <span className="card-link-text">{card.desc} ›</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {activeTab === "notifications" && (
        <div className="notification-panel cg-card">
          <div className="notification-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h2 style={{ margin: 0 }}>Notifications</h2>
            {unreadCount > 0 && (
              <button className="mark-all-read-btn cg-link-btn" onClick={handleMarkAllRead}>
                Mark all read
              </button>
            )}
          </div>

          {notifLoading ? (
            <div className="empty-state cg-empty"><span className="empty-icon">⏳</span><p>Loading...</p></div>
          ) : notifications.length === 0 ? (
            <div className="empty-state cg-empty">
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
                  <div className={`notification-icon cg-notif-iconbox notif-${notif.type}`}>
                    {NOTIF_ICON[notif.type] ?? "ℹ️"}
                  </div>
                  <div className="notification-content cg-notif-body">
                    <div className="notification-title">
                      {notif.title}
                      {isDarkUnread && <span className="cg-notif-new-pill">New</span>}
                    </div>
                    <div className="notification-message">{notif.message}</div>
                  </div>
                  <div className="notification-time cg-notif-time">{timeAgo(notif.created_at)}</div>
                  <div className="notification-actions cg-notif-actions">
                    {isDarkUnread && (
                      <button
                        className="btn-sm btn-outline cg-btn"
                        onClick={(e) => { e.stopPropagation(); handleMarkRead(notif.id); }}
                      >
                        Read
                      </button>
                    )}
                    <button
                      className="btn-sm btn-danger cg-btn"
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
        <div className="events-panel cg-card">
          <div className="events-panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h2 style={{ margin: 0 }}>Events</h2>
            {events.some((ev) => !ev.is_read || freshUnreadEventIds.has(ev.id)) && (
              <button className="mark-all-read-btn cg-link-btn" onClick={handleMarkAllEventsRead}>
                Mark all read
              </button>
            )}
          </div>

          {eventsLoading ? (
            <div className="loading-state cg-empty">
              <div className="spinner" />
              <p className="cg-muted">Loading events…</p>
            </div>
          ) : events.length === 0 ? (
            <div className="empty-state cg-empty">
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
                            className="btn-sm btn-outline cg-btn"
                            onClick={(e) => { e.stopPropagation(); handleMarkEventRead(ev.id); }}
                          >
                            Read
                          </button>
                        )}
                        <button
                          className="btn-sm btn-danger cg-btn"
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