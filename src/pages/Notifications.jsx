import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  NOTIF_ICON,
  timeAgo,
} from "../services/notificationService";

function timeLabel(ts) {
  try {
    const d = new Date(ts);
    return d.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  } catch {
    return "";
  }
}

export default function Notifications() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [freshUnreadIds, setFreshUnreadIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState(new Set());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const list = await getNotifications(30, profile?.role, profile?.id);
        if (cancelled) return;
        const unreadIds = new Set(list.filter((n) => !n.is_read).map((n) => n.id));
        setItems(list);
        setFreshUnreadIds(unreadIds);
        if (unreadIds.size > 0) {
          // Clear topbar unread badge once seen while keeping cards dark on 1st view
          await markAllAsRead(profile?.role, profile?.id);
        }
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile?.role, profile?.id]);

  const toggle = (id) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const isUnreadVisual = (n) => !n.is_read || freshUnreadIds.has(n.id);

  async function handleRowClick(notif) {
    if (selectMode) {
      toggle(notif.id);
      return;
    }
    if (isUnreadVisual(notif)) {
      await markAsRead(notif.id, profile?.role, profile?.id);
      setFreshUnreadIds((prev) => {
        const next = new Set(prev);
        next.delete(notif.id);
        return next;
      });
      setItems((prev) => prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n)));
    }
  }

  async function handleMarkSelectedRead() {
    if (selected.size === 0) {
      await markAllAsRead(profile?.role, profile?.id);
      setFreshUnreadIds(new Set());
      setItems((p) => p.map((n) => ({ ...n, is_read: true })));
    } else {
      for (const id of selected) {
        await markAsRead(id, profile?.role, profile?.id);
      }
      setFreshUnreadIds((prev) => {
        const next = new Set(prev);
        selected.forEach((id) => next.delete(id));
        return next;
      });
      setItems((p) => p.map((n) => (selected.has(n.id) ? { ...n, is_read: true } : n)));
    }
    setSelected(new Set());
  }

  async function handleDeleteOne(e, id) {
    e.stopPropagation();
    await deleteNotification(id, profile?.role, profile?.id);
    setFreshUnreadIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setItems((prev) => prev.filter((n) => n.id !== id));
    setSelected((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  async function handleDeleteSelected() {
    const targets = selected.size > 0 ? Array.from(selected) : items.map((n) => n.id);
    for (const id of targets) {
      await deleteNotification(id, profile?.role, profile?.id);
    }
    const targetSet = new Set(targets);
    setFreshUnreadIds((prev) => {
      const next = new Set(prev);
      targetSet.forEach((id) => next.delete(id));
      return next;
    });
    setItems((prev) => prev.filter((n) => !targetSet.has(n.id)));
    setSelected(new Set());
    setSelectMode(false);
  }

  function handleBack() {
    if (window.history.length > 1) navigate(-1);
    else navigate("/home");
  }

  return (
    <AppLayout hideBottomNav>
      <div className="cg-notif-page">
        <div className="cg-notif-head">
          <div className="cg-notif-head-left">
            <button type="button" className="cg-icon-btn" onClick={handleBack} aria-label="Back">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <h1>Notifications</h1>
          </div>
          <div className="cg-notif-actions">
            {items.length > 0 && freshUnreadIds.size > 0 && (
              <button
                type="button"
                className="cg-link-btn"
                onClick={() => {
                  markAllAsRead(profile?.role, profile?.id);
                  setFreshUnreadIds(new Set());
                  setItems((p) => p.map((n) => ({ ...n, is_read: true })));
                }}
              >
                Mark all read
              </button>
            )}
            {items.length > 0 && (
              <button type="button" className="cg-link-btn" onClick={() => setSelectMode((v) => !v)}>
                {selectMode ? "Done" : "Select"}
              </button>
            )}
          </div>
        </div>

        {selectMode && items.length > 0 && (
          <div className="cg-notif-bulk">
            <span>{selected.size} selected</span>
            <div className="cg-notif-bulk-actions">
              <button type="button" className="cg-link-btn" onClick={handleMarkSelectedRead}>
                Mark read
              </button>
              <button type="button" className="cg-link-btn cg-link-danger" onClick={handleDeleteSelected}>
                {selected.size > 0 ? "Delete selected" : "Delete all"}
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="cg-empty">Loading…</div>
        ) : items.length === 0 ? (
          <div className="cg-empty">
            <div className="cg-empty-icon">🔔</div>
            <p>No notifications yet</p>
          </div>
        ) : (
          <ul className="cg-notif-list">
            {items.map((n) => {
              const isDarkUnread = isUnreadVisual(n);
              return (
                <li
                  key={n.id}
                  className={`cg-notif-row ${isDarkUnread ? "unread" : "read"}`}
                  onClick={() => handleRowClick(n)}
                  style={{ cursor: "pointer" }}
                >
                  {selectMode && (
                    <span className={`cg-check ${selected.has(n.id) ? "checked" : ""}`}>
                      {selected.has(n.id) ? "✓" : ""}
                    </span>
                  )}
                  <div className="cg-notif-iconbox">
                    <span>{NOTIF_ICON[n.type] ?? "🔔"}</span>
                  </div>
                  <div className="cg-notif-body">
                    <div className="cg-notif-msg">
                      {n.title || n.message}
                      {isDarkUnread && <span className="cg-notif-new-pill">New</span>}
                    </div>
                    {n.title && n.message && (
                      <div className="cg-notif-sub">{n.message}</div>
                    )}
                    <div className="cg-notif-time">
                      {timeAgo(n.created_at)} · {timeLabel(n.created_at)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cg-notif-del-btn"
                    onClick={(e) => handleDeleteOne(e, n.id)}
                    aria-label="Delete notification"
                    title="Delete notification"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AppLayout>
  );
}
