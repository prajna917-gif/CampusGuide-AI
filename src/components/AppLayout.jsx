import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import InstallPwaPrompt from "./InstallPwaPrompt";
import { getUnreadCount, NOTIF_UPDATED_EVENT } from "../services/notificationService";
import QRScannerPage from "../pages/QRScanner";

const Icon = ({ name, size = 22 }) => {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" };
  const icons = {
    menu: <svg {...p}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    close: <svg {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    collapse: <svg {...p}><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg>,
    search: <svg {...p}><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    bell: <svg {...p}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    chat: <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
    home: <svg {...p}><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9 20v-6h6v6"/></svg>,
    map: <svg {...p}><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,
    pin: <svg {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>,
    calendar: <svg {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    users: <svg {...p}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    lab: <svg {...p}><path d="M10 2v7.5L5.5 19A2 2 0 0 0 7.3 22h9.4a2 2 0 0 0 1.8-3L14 9.5V2"/><line x1="8" y1="2" x2="16" y2="2"/></svg>,
    alert: <svg {...p}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    spark: <svg {...p}><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"/></svg>,
    folder: <svg {...p}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
    clock: <svg {...p}><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>,
    chevronDown: <svg {...p}><polyline points="6 9 12 15 18 9"/></svg>,
    arrow: <svg {...p}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    plus: <svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    bookmark: <svg {...p}><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>,
    compass: <svg {...p}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>,
    settings: <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1h-12a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1.51-1V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1h12a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
    // New clean icons for bottom nav
    myclass: <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="16" rx="3" ry="3"/>
      <path d="M7 15h10M7 10h10M7 5v16"/>
    </svg>,
    exploreMap: <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
      <path d="M12 12l2 2 4-4"/>
    </svg>,
    qrScanner: <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="3"/>
      {/* Finder patterns */}
      <rect x="5" y="5" width="4" height="4" strokeWidth="1.5"/>
      <rect x="15" y="5" width="4" height="4" strokeWidth="1.5"/>
      <rect x="5" y="15" width="4" height="4" strokeWidth="1.5"/>
      {/* Inner squares */}
      <rect x="6" y="6" width="2" height="2" fill="currentColor"/>
      <rect x="16" y="6" width="2" height="2" fill="currentColor"/>
      <rect x="6" y="16" width="2" height="2" fill="currentColor"/>
      {/* Center scan line */}
      <line x1="12" y1="9" x2="12" y2="15" strokeDasharray="3 2" strokeWidth="1.5"/>
    </svg>,
  };
  return icons[name] || null;
};

export default function AppLayout({ children, title, subtitle, hideBottomNav = false }) {
  const { profile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [viewAs, setViewAs] = useState(profile?.role || "student");
  const [unread, setUnread] = useState(0);
  const [showQRScanner, setShowQRScanner] = useState(false);

  const role = profile?.role || "student";
  const allowedRoles = role === "admin" ? ["student", "faculty", "admin"] : role === "faculty" ? ["student", "faculty"] : ["student"];
  const displayName = profile?.name || "User";

  useEffect(() => { setViewAs(role); }, [role]);
  useEffect(() => {
    let cancelled = false;
    const refreshUnread = () => {
      getUnreadCount(role, profile?.id)
        .then((c) => { if (!cancelled) setUnread(c || 0); })
        .catch(() => {});
    };
    refreshUnread();
    window.addEventListener(NOTIF_UPDATED_EVENT, refreshUnread);
    return () => {
      cancelled = true;
      window.removeEventListener(NOTIF_UPDATED_EVENT, refreshUnread);
    };
  }, [location.pathname, role, profile?.id]);
  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

  const menu = [
    { label: "Home", path: "/home", icon: "home" },
    { label: "Campus Map", path: "/map", icon: "map" },
    { label: "Find Classroom", path: "/find-classroom", icon: "pin" },
    { label: "My Timetable", path: role === "faculty" ? "/faculty/timetable" : "/student/timetable", icon: "calendar" },
    { label: "Faculty Directory", path: "/profile", icon: "users" },
    { role: "faculty", label: "Manage Notification", path: "/faculty/manage-notification", icon: "alert" },
    { role: "faculty", label: "My Room Requests", path: "/faculty/requests", icon: "clock" },
    { label: "Request Classroom Change", path: role === "faculty" ? "/faculty/request-change" : "/notifications", icon: "alert" },
    { label: "Room Shift Alerts", path: "/notifications", icon: "alert" },
    { label: "AI Guide", path: "/chat", icon: "spark" },
    { label: "Settings", path: "/settings", icon: "settings" },
  ];

  const adminMenu = [
    { label: "Dashboard", path: "/admin", icon: "home" },
    { label: "Manage Classrooms", path: "/admin/classrooms", icon: "map" },
    { label: "Room Requests", path: "/admin/room-requests", icon: "alert" },
    { label: "Manage Timetable", path: "/admin/timetable", icon: "calendar" },
    { label: "Manage Notifications", path: "/admin/notifications", icon: "alert" },
    { label: "Manage Events", path: "/admin/events", icon: "spark" },
    { label: "Manage Locations", path: "/admin/locations", icon: "pin" },
    { label: "QR Generator", path: "/admin/qr-generator", icon: "qrScanner" },
    { label: "User Management", path: "/admin/users", icon: "users" },
    { label: "Class Representatives", path: "/admin/class-representatives", icon: "users" },
    { label: "Activity Log", path: "/admin/activity", icon: "clock" },
    { label: "AI Guide", path: "/chat", icon: "spark" },
    { label: "Settings", path: "/settings", icon: "settings" },
  ];

  const bottomTabs = [
    { label: "My Class", path: role === "faculty" ? "/faculty/timetable" : "/student/timetable", icon: "myclass" },
    { label: "Explore Map", path: "/map", icon: "exploreMap" },
    { label: "QR Scanner", action: "qr-scanner", icon: "qrScanner" },
  ];

  const isActive = (p) => location.pathname === p;

  const handleBottomTab = (tab) => {
    if (tab.action === "qr-scanner") {
      setShowQRScanner(true);
      return;
    }
    if (tab.path) navigate(tab.path);
  };

  return (
    <div className="cg-shell">
      {drawerOpen && <div className="cg-drawer-backdrop" onClick={() => setDrawerOpen(false)} />}

      <aside className={`cg-drawer ${drawerOpen ? "open" : ""}`}>
        <div className="cg-drawer-top">
          <button className="cg-icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Collapse"><Icon name="collapse" /></button>
        </div>

        <div className="cg-viewas-card">
          <div className="cg-viewas-label">You&apos;re viewing as</div>
          <div className="cg-select-wrap">
            <select value={viewAs} onChange={(e) => setViewAs(e.target.value)} className="cg-select">
              {allowedRoles.map((r) => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
            <span className="cg-select-caret"><Icon name="chevronDown" size={16} /></span>
          </div>
        </div>

        {(role === "admin") && (
          <button className="cg-update-room-btn" onClick={() => navigate("/admin/classrooms")}>
            <span className="cg-plus"><Icon name="plus" size={18} /></span> Update Room
          </button>
        )}

        <nav className="cg-drawer-nav">
          {(role === "admin" ? adminMenu : menu).filter((item) => !item.role || item.role === role).map((item) => (
            <Link key={item.label} to={item.path} className={`cg-drawer-item ${isActive(item.path) ? "active" : ""}`}>
              <span className="cg-drawer-icon"><Icon name={item.icon} /></span>
              <span>{item.label}</span>
            </Link>
          ))}
          <button className={`cg-drawer-item cg-drawer-collapse ${activityOpen ? "open" : ""}`} onClick={() => setActivityOpen((v) => !v)}>
            <span className="cg-drawer-icon"><Icon name="folder" /></span>
            <span>My Activity</span>
            <span className="cg-chevron"><Icon name="chevronDown" size={16} /></span>
          </button>
          {activityOpen && (
            <div className="cg-drawer-sub">
              <Link to="/saved" className="cg-drawer-subitem"><Icon name="bookmark" size={16} /> Saved Rooms</Link>
              <Link to="/explore" className="cg-drawer-subitem"><Icon name="clock" size={16} /> Recent Searches</Link>
            </div>
          )}
        </nav>

        <div className="cg-drawer-bottom">
          <InstallPwaPrompt />
          {role === "admin" && (
            <Link to="/admin" className="cg-admin-banner">
              <span>Admin Panel</span>
              <span className="cg-admin-arrow"><Icon name="arrow" size={18} /></span>
            </Link>
          )}
          <button className="cg-logout-link" onClick={logout}>Log out</button>
        </div>
      </aside>

      <div className="cg-main">
        <header className="cg-topbar">
          <button className="cg-icon-btn" onClick={() => setDrawerOpen(true)} aria-label="Menu"><Icon name="menu" /></button>
          <Link to="/home" className="cg-brand">
            <span className="cg-brand-pin"><Icon name="pin" size={18} /></span>
            <span className="cg-brand-text">CampusGuide <span className="cg-brand-ai">AI</span></span>
          </Link>
          <div className="cg-top-actions">
            <Link to="/explore" className="cg-icon-btn" aria-label="Search"><Icon name="search" /></Link>
            <Link to="/notifications" className="cg-icon-btn cg-badge-wrap" aria-label="Notifications">
              <Icon name="bell" />
              {unread > 0 && <span className="cg-badge">{unread > 9 ? "9+" : unread}</span>}
            </Link>
            <Link to="/chat" className="cg-icon-btn" aria-label="AI Guide"><Icon name="chat" /></Link>
            <Link to="/profile" className="cg-avatar" aria-label="Profile">
              {profile?.avatar_url ? <img src={profile.avatar_url} alt="" /> : displayName.charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        <main className={`cg-content ${hideBottomNav ? "" : "has-bottom-nav"}`}>
          {(title || subtitle) && (
            <div className="cg-page-head">
              {title && <h1>{title}</h1>}
              {subtitle && <p>{subtitle}</p>}
            </div>
          )}
          {children}
        </main>

        {!hideBottomNav && (
          <nav className="cg-bottom-nav cg-bottom-nav-new">
            {bottomTabs.map((t) => (
              <button
                key={t.label}
                className={`cg-bottom-item-new ${t.path && isActive(t.path) ? "active" : ""}`}
                onClick={() => handleBottomTab(t)}
              >
                <span className="cg-bottom-icon-new"><Icon name={t.icon} size={24} /></span>
                <span className="cg-bottom-label-new">{t.label}</span>
                {t.path && isActive(t.path) && <span className="cg-bottom-indicator" />}
              </button>
            ))}
          </nav>
        )}

        {showQRScanner && (
          <QRScannerPage
            onClose={() => setShowQRScanner(false)}
            onScanned={(scanResult) => {
              setShowQRScanner(false);
              if (scanResult?.kind === "profile") {
                try {
                  const url = new URL(scanResult.rawText, window.location.origin);
                  const scanToken = url.searchParams.get("scan");
                  if (scanToken) {
                    navigate(`/profile?scan=${encodeURIComponent(scanToken)}`);
                    return;
                  }
                } catch {}
                navigate("/profile");
                return;
              }
              const locationId =
                typeof scanResult === "string" ? scanResult : scanResult?.locationId;
              const label = typeof scanResult === "object" ? scanResult?.label : "";
              if (locationId) {
                const params = new URLSearchParams({
                  from: locationId,
                  scanned: "1",
                });
                if (label) params.set("room", label);
                navigate(`/find-classroom?${params.toString()}`);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
