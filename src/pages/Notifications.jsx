import { useState, useEffect } from "react";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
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
  const [items, setItems] = useState([]);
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
        setItems(list);
        if (list.some((n) => !n.is_read)) {
          await markAllAsRead(profile?.role, profile?.id);
          if (!cancelled) {
            setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
          }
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

  async function handleRowClick(notif) {
    if (selectMode) {
      toggle(notif.id);
      return;
    }
    if (!notif.is_read) {
      await markAsRead(notif.id, profile?.role, profile?.id);
      setItems((prev) => prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n)));
    }
  }

  async function handleMarkSelectedRead() {
    if (selected.size === 0) {
      await markAllAsRead(profile?.role, profile?.id);
      setItems((p) => p.map((n) => ({ ...n, is_read: true })));
    } else {
      for (const id of selected) {
        await markAsRead(id, profile?.role, profile?.id);
      }
      setItems((p) => p.map((n) => (selected.has(n.id) ? { ...n, is_read: true } : n)));
    }
    setSelected(new Set());
  }

  return (
    <AppLayout hideBottomNav>
      <div className="cg-notif-page">
        <div className="cg-notif-head">
          <h1>Notifications</h1>
          <div className="cg-notif-actions">
            <button className="cg-link-btn" onClick={() => setSelectMode((v) => !v)}>
              {selectMode ? "Done" : "Select"}
            </button>
            <button className="cg-icon-btn" onClick={() => window.history.back()} aria-label="Close">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {selectMode && items.length > 0 && (
          <div className="cg-notif-bulk">
            <span>{selected.size} selected</span>
            <button className="cg-link-btn" onClick={handleMarkSelectedRead}>
              Mark read
            </button>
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
            {items.map((n) => (
              <li
                key={n.id}
                className={`cg-notif-row ${n.is_read ? "read" : ""}`}
                onClick={() => handleRowClick(n)}
                style={{ cursor: "pointer" }}
              >
                {selectMode && (
                  <span className={`cg-check ${selected.has(n.id) ? "checked" : ""}`}>
                    {selected.has(n.id) ? "✓" : ""}
                  </span>
                )}
                <div className="cg-notif-iconbox">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </div>
                <div className="cg-notif-body">
                  <div className="cg-notif-msg">{n.message || n.title}</div>
                  <div className="cg-notif-time">
                    {n.title && n.message ? `${n.title} · ` : ""}
                    {timeLabel(n.created_at)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppLayout>
  );
}
