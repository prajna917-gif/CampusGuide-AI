import { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/AppLayout";
import { friendlyError } from "../utils";
import { decodeProfileQR, generateProfileQRDataUrl } from "../utils/profileQr";

/* ──────────────────────────────────────────────
   Field configs per role — ALL fields editable
   ────────────────────────────────────────────── */
const STUDENT_FIELDS = [
  { key: "name", label: "Full Name", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "usn", label: "USN / Student ID", type: "text", required: true },
  { key: "department", label: "Branch / Program", type: "text", placeholder: "e.g. B.E. Computer Science" },
  { key: "branch", label: "Branch Code", type: "select", options: ["CSE", "ECE", "MECH", "CIVIL", "ISE", "AIML", "MATHS"] },
  { key: "year", label: "Year", type: "select", options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"] },
  { key: "section", label: "Section", type: "select", options: ["A", "B", "C", "D", "E", "F"] },
  { key: "semester", label: "Current Semester", type: "select", options: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"] },
  { key: "classroom", label: "Base Classroom", type: "text", placeholder: "e.g. Room 204 - CS Block" },
  { key: "cgpa", label: "CGPA", type: "text", placeholder: "e.g. 9.15" },
  { key: "credits", label: "Credits", type: "text", placeholder: "e.g. 120/180" },
  { key: "valid_thru", label: "Valid Thru", type: "text", placeholder: "e.g. July 2028" },
  { key: "blood_group", label: "Blood Group", type: "select", options: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
  { key: "emergency_contact", label: "Emergency Contact", type: "tel", placeholder: "+91 XXXXXXXXXX" },
];

const FACULTY_FIELDS = [
  { key: "name", label: "Full Name", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "employee_id", label: "Employee ID", type: "text", required: true },
  { key: "department", label: "Department", type: "text", required: true },
  { key: "designation", label: "Designation", type: "text", placeholder: "e.g. Associate Professor" },
  { key: "cabin", label: "Cabin / Office", type: "text", placeholder: "e.g. Cabin F-12, 2nd Floor" },
  { key: "office_hours", label: "Office Hours", type: "text", placeholder: "e.g. Mon & Wed: 2:30-4:00 PM" },
  { key: "intercom", label: "Intercom / Ext", type: "text", placeholder: "e.g. Ext: 402" },
  { key: "valid_thru", label: "Valid Thru", type: "text", placeholder: "e.g. July 2028" },
  { key: "blood_group", label: "Blood Group", type: "select", options: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
  { key: "emergency_contact", label: "Emergency Contact", type: "tel", placeholder: "+91 XXXXXXXXXX" },
];

const ADMIN_FIELDS = [
  { key: "name", label: "Full Name", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "employee_id", label: "Admin / Employee ID", type: "text", placeholder: "e.g. ADM-001" },
  { key: "department", label: "Department", type: "text" },
  { key: "valid_thru", label: "Valid Thru", type: "text", placeholder: "e.g. July 2028" },
  { key: "blood_group", label: "Blood Group", type: "select", options: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
  { key: "emergency_contact", label: "Emergency Contact", type: "tel", placeholder: "+91 XXXXXXXXXX" },
];

const BASE_FIELDS = {
  student: STUDENT_FIELDS,
  faculty: FACULTY_FIELDS,
  admin: ADMIN_FIELDS,
};

function getDetailEntries(person) {
  if (!person) return [];
  const fields = BASE_FIELDS[person.role] || (person.employee_id ? FACULTY_FIELDS : STUDENT_FIELDS);
  return fields
    .map((f) => ({ label: f.label, value: person[f.key] }))
    .filter((entry) => entry.value !== undefined && entry.value !== null && String(entry.value).trim() !== "");
}

/* ──────────────────────────────────────────────
   Main Component
   ────────────────────────────────────────────── */
export default function Profile() {
  const { profile, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("id"); // "id" | "info" | "account"
  const [formData, setFormData] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Real QR Code for this user's ID card
  const [profileQr, setProfileQr] = useState(null); // { dataUrl, url }

  // Real Profile QR Scanner modal state
  const [scannerOpen, setScannerOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [scanError, setScanError] = useState("");
  const [scannedProfile, setScannedProfile] = useState(null);
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const scannerActiveRef = useRef(false);

  const config = BASE_FIELDS[profile?.role] || BASE_FIELDS.student;

  // Generate real scannable QR code whenever profile details change
  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    generateProfileQRDataUrl(profile).then((res) => {
      if (!cancelled && res?.dataUrl) {
        setProfileQr(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [profile]);

  // Handle ?scan=... deep link (from external camera or floating QR scanner)
  useEffect(() => {
    const scanParam = searchParams.get("scan");
    if (!scanParam) return;
    const decoded = decodeProfileQR(scanParam);
    if (decoded) {
      setScannedProfile(decoded);
      setActiveTab("id");
    }
  }, [searchParams]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  async function startScanner() {
    setScannedProfile(null);
    setCameraError("");
    setScanError("");
    setScannerOpen(true);
    scannerActiveRef.current = true;
    try {
      const zxing = await import("@zxing/browser");
      const BrowserQRCodeReader = zxing.BrowserQRCodeReader || zxing.default?.BrowserQRCodeReader;
      if (!scannerActiveRef.current || !videoRef.current) return;
      const reader = new BrowserQRCodeReader();
      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: "environment" } },
        videoRef.current,
        (result) => {
          if (!result || !scannerActiveRef.current) return;
          handleDecodedQR(result.getText());
        },
      );
      if (!scannerActiveRef.current) {
        controls?.stop?.();
        return;
      }
      controlsRef.current = controls;
    } catch (err) {
      console.error("Profile scanner camera error:", err);
      setCameraError("Camera permission denied or unavailable. Upload a Profile QR image below.");
    }
  }

  function stopScanner() {
    scannerActiveRef.current = false;
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // ignore
      }
      controlsRef.current = null;
    }
  }

  function closeScannerModal() {
    stopScanner();
    setScannerOpen(false);
    setScanError("");
    if (searchParams.get("scan")) {
      const next = new URLSearchParams(searchParams);
      next.delete("scan");
      setSearchParams(next, { replace: true });
    }
  }

  function handleDecodedQR(rawText) {
    const decoded = decodeProfileQR(rawText);
    if (!decoded) {
      setScanError("Not a valid Student/Faculty Profile QR code. Please scan an ID card QR.");
      return;
    }
    scannerActiveRef.current = false;
    stopScanner();
    setScanError("");
    setScannerOpen(false);
    setScannedProfile(decoded);
  }

  async function handleQrImageUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setScanError("");
    const objectUrl = URL.createObjectURL(file);
    try {
      const zxing = await import("@zxing/browser");
      const BrowserQRCodeReader = zxing.BrowserQRCodeReader || zxing.default?.BrowserQRCodeReader;
      const reader = new BrowserQRCodeReader();
      const result = await reader.decodeFromImageUrl(objectUrl);
      handleDecodedQR(result.getText());
    } catch (err) {
      console.error("QR upload decode error:", err);
      setScanError("Could not read a valid Profile QR code from that image.");
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  // Sync form when editing starts
  const startEdit = () => {
    const init = {};
    config.forEach((f) => {
      init[f.key] = profile?.[f.key] || "";
    });
    setFormData(init);
    setEditing(true);
    setActiveTab("info");
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const updates = { ...formData };
      if (profile?.role === "student" && updates.usn) {
        updates.usn = updates.usn.toUpperCase().trim();
      }
      if (updates.email) {
        updates.email = updates.email.trim();
      }
      await updateProfile(updates);
      setSuccess("Profile updated!");
      setEditing(false);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  // Photo upload handler — stores as base64 in localStorage
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Photo must be under 2 MB.");
      return;
    }
    setPhotoUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const dataUrl = ev.target.result;
        await updateProfile({ avatar_url: dataUrl });
        setPhotoUploading(false);
        setSuccess("Photo updated!");
      };
      reader.onerror = () => {
        setError("Failed to read file.");
        setPhotoUploading(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setError("Failed to upload photo.");
      setPhotoUploading(false);
    }
  };

  const handleNavigateToRoom = () => {
    const dest = profile?.classroom_id || profile?.cabin_id || profile?.classroom || profile?.cabin || "r_204";
    navigate(`/find-classroom?dest=${encodeURIComponent(dest)}`);
  };

  const handleDownloadProfileQR = () => {
    if (!profileQr?.dataUrl) return;
    const a = document.createElement("a");
    a.href = profileQr.dataUrl;
    const slug = (profile?.usn || profile?.employee_id || profile?.name || "profile").replace(/[^a-z0-9_-]+/gi, "_");
    a.download = `CampusGuide-ID-QR-${slug}.png`;
    a.click();
  };

  const handleDownloadID = () => {
    const card = document.getElementById("id-card-printable");
    if (!card) return;
    const w = window.open("", "_blank");
    w.document.write(`
      <html><head><title>Campus ID – ${profile?.name}</title>
      <style>
        body { margin: 0; font-family: sans-serif; background: #f3f5f9; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
        .id-card { width: 360px; border-radius: 18px; overflow: hidden; box-shadow: 0 8px 32px rgba(0,0,0,0.2); }
      </style></head><body>
      ${card.outerHTML}
      <script>window.onload=()=>{ window.print(); }</scr` + `ipt>
      </body></html>
    `);
    w.document.close();
  };

  if (!profile) return <div className="center-screen">Loading profile…</div>;

  const idCode = profile.usn || profile.employee_id || profile.email;
  const avatarUrl = profile.avatar_url;
  const roomLabel =
    profile.role === "faculty" ? profile.cabin || "Not set" : profile.classroom || "Not set";
  const navigateLabel = profile.role === "faculty" ? "🗺️ Navigate to Cabin" : "🗺️ Navigate to Room";

  return (
    <AppLayout title="My Profile" subtitle="Your CampusGuide account">
      <div className="profile-page-root">
        {/* ── TAB BAR ── */}
        <div className="profile-tabs-bar">
          {[
            { key: "id", label: "🪪 My ID Card" },
            { key: "info", label: "📋 Details" },
            { key: "account", label: "⚙️ Account" },
          ].map((t) => (
            <button
              key={t.key}
              className={`profile-tab-btn${activeTab === t.key ? " active" : ""}`}
              onClick={() => {
                setActiveTab(t.key);
                setEditing(false);
                setError("");
                setSuccess("");
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ════════════════════════════════════
            TAB 1 – DIGITAL ID CARD
            ════════════════════════════════════ */}
        {activeTab === "id" && (
          <div className="profile-tab-content">
            {/* The printable ID Card */}
            <div id="id-card-printable" className="digital-id-card">
              {/* Header Bar */}
              <div className="id-card-header">
                <div className="id-header-college">
                  <span className="id-college-icon">🎓</span>
                  <div>
                    <div className="id-college-name">KVG College of Engineering</div>
                    <div className="id-college-sub">Sullia, Karnataka</div>
                  </div>
                </div>
                <div className="id-app-brand">CampusGuide</div>
              </div>

              {/* Body */}
              <div className="id-card-body">
                {/* Left: Photo + name */}
                <div className="id-card-left">
                  {/* Profile Photo */}
                  <div className="id-photo-wrapper">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Profile" className="id-photo-img" />
                    ) : (
                      <div className="id-photo-initials">{profile.name?.charAt(0)?.toUpperCase() || "?"}</div>
                    )}
                    <button
                      className="id-photo-edit-btn"
                      onClick={() => fileInputRef.current?.click()}
                      title="Change photo"
                      disabled={photoUploading}
                    >
                      {photoUploading ? "⏳" : "📷"}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      style={{ display: "none" }}
                      onChange={handlePhotoChange}
                    />
                  </div>

                  {/* Identity */}
                  <div className="id-identity">
                    <div className="id-name">{profile.name}</div>
                    <div className="id-verified-badge">
                      ✅ Verified {profile.role === "faculty" ? "Faculty" : profile.role === "admin" ? "Admin" : "Student"}
                    </div>
                    <div className="id-meta-row">
                      <span className="id-meta-label">
                        {profile.role === "faculty" || profile.role === "admin" ? "Emp ID" : "USN"}
                      </span>
                      <span className="id-meta-val">{idCode}</span>
                    </div>
                    <div className="id-meta-row">
                      <span className="id-meta-label">Branch</span>
                      <span className="id-meta-val">
                        {profile.department || (profile.role === "student" ? "B.E. Computer Science" : "—")}
                      </span>
                    </div>
                    {profile.role === "student" && (
                      <div className="id-meta-row">
                        <span className="id-meta-label">Year / Sec</span>
                        <span className="id-meta-val">
                          {profile.year || "—"} · Sec {profile.section || "—"}
                        </span>
                      </div>
                    )}
                    {profile.role === "faculty" && profile.designation && (
                      <div className="id-meta-row">
                        <span className="id-meta-label">Designation</span>
                        <span className="id-meta-val">{profile.designation}</span>
                      </div>
                    )}
                    <div className="id-meta-row">
                      <span className="id-meta-label">Valid Thru</span>
                      <span className="id-meta-val">{profile.valid_thru || "July 2028"}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Real Scannable QR Code + Scan Here Scanner Trigger */}
                <div className="id-card-right">
                  <div className="id-qr-section">
                    <div className="id-qr-title">CAMPUS &amp; LIBRARY ACCESS</div>
                    <button
                      type="button"
                      className="id-qr-box id-qr-btn"
                      onClick={startScanner}
                      title="Tap to open real QR scanner and view student/faculty complete profile details"
                    >
                      {profileQr?.dataUrl ? (
                        <img
                          src={profileQr.dataUrl}
                          alt={`QR code for ${profile.name}`}
                          className="id-qr-real-img"
                          width={88}
                          height={88}
                        />
                      ) : (
                        <div className="id-qr-loading">QR</div>
                      )}
                      <span className="id-qr-label">📷 Scan Here</span>
                    </button>
                  </div>
                  {profile.blood_group && <div className="id-blood-badge">🩸 {profile.blood_group}</div>}
                </div>
              </div>

              {/* Footer stripe */}
              <div className="id-card-footer">
                <span>⚠️ If found, please return to the college administration</span>
              </div>
            </div>

            {success && (
              <div className="alert alert-success" style={{ marginTop: 12 }}>
                {success}
              </div>
            )}
            {error && (
              <div className="alert alert-error" style={{ marginTop: 12 }}>
                {error}
              </div>
            )}

            {/* Action Buttons */}
            <div className="id-card-actions">
              <button className="btn btn-outline btn-sm" onClick={startEdit}>
                ✏️ Edit Info
              </button>
              <button className="btn btn-sm" style={{ background: "#1f5fd1" }} onClick={startScanner}>
                📷 Scan ID QR
              </button>
              <button className="btn btn-sm" style={{ background: "#059669" }} onClick={handleNavigateToRoom}>
                {navigateLabel}
              </button>
              {profileQr?.dataUrl && (
                <button className="btn btn-outline btn-sm" onClick={handleDownloadProfileQR}>
                  Save QR PNG
                </button>
              )}
              <button className="btn btn-sm" onClick={handleDownloadID}>
                ⬇️ Download ID
              </button>
            </div>

            {/* Quick Info Cards below ID */}
            <div className="id-info-cards-grid">
              <div className="id-info-card">
                <div className="id-info-card-title">
                  {profile.role === "faculty" ? "📋 Faculty Details" : "📚 Academic Info"}
                </div>
                {profile.role === "student" && (
                  <>
                    <div className="id-info-row">
                      <span>Semester</span>
                      <b>{profile.semester || "5th"}</b>
                    </div>
                    <div className="id-info-row">
                      <span>CGPA</span>
                      <b>{profile.cgpa || "—"}</b>
                    </div>
                    <div className="id-info-row">
                      <span>Credits</span>
                      <b>{profile.credits || "—"}</b>
                    </div>
                  </>
                )}
                {profile.role === "faculty" && (
                  <>
                    <div className="id-info-row">
                      <span>Designation</span>
                      <b>{profile.designation || "—"}</b>
                    </div>
                    <div className="id-info-row">
                      <span>Office Hours</span>
                      <b>{profile.office_hours || "—"}</b>
                    </div>
                    <div className="id-info-row">
                      <span>Intercom</span>
                      <b>{profile.intercom || "—"}</b>
                    </div>
                  </>
                )}
                {profile.role === "admin" && (
                  <>
                    <div className="id-info-row">
                      <span>Department</span>
                      <b>{profile.department || "Administration"}</b>
                    </div>
                    <div className="id-info-row">
                      <span>Access Level</span>
                      <b>Full Admin</b>
                    </div>
                  </>
                )}
              </div>

              {(profile.role === "student" || profile.role === "faculty") && (
                <div className="id-info-card id-room-card">
                  <div className="id-info-card-title">
                    {profile.role === "faculty" ? "🚪 My Cabin" : "🏫 Base Classroom"}
                  </div>
                  <div className="id-room-display">{roomLabel}</div>
                  <button className="btn btn-sm" style={{ marginTop: 10, width: "100%" }} onClick={handleNavigateToRoom}>
                    {navigateLabel}
                  </button>
                </div>
              )}

              {(profile.blood_group || profile.emergency_contact) && (
                <div className="id-info-card id-emergency-card">
                  <div className="id-info-card-title">🚨 Emergency Info</div>
                  {profile.blood_group && (
                    <div className="id-info-row">
                      <span>Blood Group</span>
                      <b className="blood-tag">🩸 {profile.blood_group}</b>
                    </div>
                  )}
                  {profile.emergency_contact && (
                    <div className="id-info-row">
                      <span>Emergency</span>
                      <a href={`tel:${profile.emergency_contact}`} style={{ fontWeight: 700, color: "#dc2626" }}>
                        📞 {profile.emergency_contact}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════
            TAB 2 – DETAILS / ALL FIELDS EDITABLE
            ════════════════════════════════════ */}
        {activeTab === "info" && (
          <div className="profile-tab-content">
            <div className="profile-detail-card card">
              <div className="profile-detail-header">
                <div className="profile-mini-avatar">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="avatar" className="profile-mini-img" />
                  ) : (
                    <span>{profile.name?.charAt(0)?.toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <div className="profile-detail-name">{profile.name}</div>
                  <div className="profile-detail-role">{profile.email}</div>
                </div>
                {!editing && (
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ marginLeft: "auto", marginTop: 0 }}
                    onClick={startEdit}
                  >
                    ✏️ Edit All Fields
                  </button>
                )}
              </div>

              {error && <div className="alert alert-error">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <form onSubmit={handleSubmit}>
                <dl className="profile-view">
                  {config.map((field) => (
                    <div key={field.key} className="profile-row">
                      <dt>{field.label}</dt>
                      <dd>
                        {editing ? (
                          field.type === "select" ? (
                            <select
                              value={formData[field.key] || ""}
                              onChange={(e) => handleChange(field.key, e.target.value)}
                              disabled={busy}
                            >
                              <option value="">— select —</option>
                              {field.options?.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={field.type}
                              value={formData[field.key] || ""}
                              onChange={(e) => handleChange(field.key, e.target.value)}
                              disabled={busy}
                              required={field.required}
                              placeholder={field.placeholder || field.label}
                            />
                          )
                        ) : (
                          <span>{profile[field.key] || <span className="muted">Not set</span>}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>

                {editing && (
                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={handleCancel} disabled={busy}>
                      Cancel
                    </button>
                    <button type="submit" className="btn" disabled={busy}>
                      {busy ? "Saving…" : "Save Changes"}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════
            TAB 3 – ACCOUNT & SETTINGS
            ════════════════════════════════════ */}
        {activeTab === "account" && (
          <div className="profile-tab-content">
            <div className="profile-detail-card card">
              <h2 style={{ marginBottom: 20 }}>⚙️ Account Settings</h2>
              <div className="account-section">
                <div className="account-section-title">Profile Photo</div>
                <div className="account-photo-row">
                  <div className="account-avatar">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="avatar" className="account-avatar-img" />
                    ) : (
                      <span>{profile.name?.charAt(0)?.toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={photoUploading}
                    >
                      {photoUploading ? "⏳ Uploading…" : "📷 Upload New Photo"}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      style={{ display: "none" }}
                      onChange={handlePhotoChange}
                    />
                    <p className="muted" style={{ marginTop: 6, fontSize: "0.8rem" }}>
                      JPG, PNG or WebP, max 2 MB
                    </p>
                    {avatarUrl && (
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ borderColor: "#dc2626", color: "#dc2626", marginTop: 4 }}
                        onClick={async () => {
                          await updateProfile({ avatar_url: "" });
                          setSuccess("Photo removed.");
                        }}
                      >
                        🗑️ Remove Photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="account-section">
                <div className="account-section-title">Role &amp; Access</div>
                <div className="profile-row" style={{ borderBottom: "none" }}>
                  <dt>Account Type</dt>
                  <dd>
                    <span className={`role-badge role-${profile.role}`}>{profile.role?.toUpperCase()}</span>
                  </dd>
                </div>
                <div className="profile-row" style={{ borderBottom: "none" }}>
                  <dt>Account Email</dt>
                  <dd>{profile.email}</dd>
                </div>
              </div>

              <div className="account-section" style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #e2e8f0" }}>
                <div className="account-section-title" style={{ color: "#dc2626" }}>
                  Danger Zone
                </div>
                <div className="account-danger-row">
                  <div>
                    <div style={{ fontWeight: 600, color: "#dc2626" }}>Sign Out</div>
                    <div className="muted" style={{ fontSize: "0.8rem", marginTop: 2 }}>
                      Log out of your CampusGuide account on this device
                    </div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={logout}
                    style={{ background: "#dc2626", borderColor: "#dc2626", height: 36 }}
                  >
                    Logout
                  </button>
                </div>
              </div>

              {success && <div className="alert alert-success">{success}</div>}
              {error && <div className="alert alert-error">{error}</div>}
            </div>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════
          REAL PROFILE QR SCANNER MODAL
          ════════════════════════════════════ */}
      {scannerOpen && (
        <div className="cg-qr-overlay" onClick={closeScannerModal}>
          <div className="cg-qr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cg-qr-header">
              <h3>Scan Student / Faculty ID QR</h3>
              <button type="button" className="cg-qr-close" onClick={closeScannerModal} aria-label="Close">
                ✕
              </button>
            </div>
            <div className="cg-qr-body">
              {cameraError ? (
                <div className="cg-qr-error">
                  <p>{cameraError}</p>
                </div>
              ) : (
                <>
                  <div className="cg-qr-scanner-wrapper">
                    <video ref={videoRef} className="cg-qr-video" playsInline muted />
                    <div className="cg-qr-viewfinder">
                      <div className="cg-qr-corner cg-qr-corner-tl"></div>
                      <div className="cg-qr-corner cg-qr-corner-tr"></div>
                      <div className="cg-qr-corner cg-qr-corner-bl"></div>
                      <div className="cg-qr-corner cg-qr-corner-br"></div>
                    </div>
                  </div>
                  <p className="cg-qr-hint">
                    Point camera at a Student or Faculty ID QR code to view complete profile details
                  </p>
                </>
              )}

              {scanError && <div className="cg-qr-scan-err">{scanError}</div>}

              <div className="cg-qr-upload-wrap">
                <label className="cg-btn cg-btn-primary" style={{ width: "100%" }}>
                  Upload Profile QR Image
                  <input type="file" accept="image/*" onChange={handleQrImageUpload} hidden />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════
          SCANNED PROFILE DETAILS MODAL
          ════════════════════════════════════ */}
      {scannedProfile && (
        <div
          className="cg-qr-overlay"
          onClick={() => {
            setScannedProfile(null);
            if (searchParams.get("scan")) {
              const next = new URLSearchParams(searchParams);
              next.delete("scan");
              setSearchParams(next, { replace: true });
            }
          }}
        >
          <div className="cg-scanned-profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cg-scanned-profile-head">
              <div>
                <span className="cg-qr-detected-badge">✅ Verified Campus ID</span>
                <h3>{scannedProfile.name || "Campus Member"}</h3>
                <span className="cg-scanned-role-tag">
                  {(scannedProfile.role || "student").toUpperCase()}
                </span>
              </div>
              <button
                type="button"
                className="cg-qr-close"
                onClick={() => {
                  setScannedProfile(null);
                  if (searchParams.get("scan")) {
                    const next = new URLSearchParams(searchParams);
                    next.delete("scan");
                    setSearchParams(next, { replace: true });
                  }
                }}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="cg-scanned-profile-body">
              <dl className="cg-scanned-dl">
                {getDetailEntries(scannedProfile).map((item) => (
                  <div key={item.label} className="cg-scanned-row">
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="cg-scanned-profile-foot">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setScannedProfile(null);
                  startScanner();
                }}
              >
                📷 Scan Another
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setScannedProfile(null);
                  if (searchParams.get("scan")) {
                    const next = new URLSearchParams(searchParams);
                    next.delete("scan");
                    setSearchParams(next, { replace: true });
                  }
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
