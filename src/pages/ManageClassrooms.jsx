import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import {
  getClassrooms,
  addClassroom,
  updateClassroom,
  deleteClassroom
} from "../services/classroomService";
import { generateQRForLocation, openPrintSheet } from "../utils/qrGenerator";
import { makeRoomQrId } from "../utils/qrLocationResolver";

export default function ManageClassrooms() {
  const [classrooms, setClassrooms] = useState([]);
  const [qrMap, setQrMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [floorFilter, setFloorFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    room_number: "",
    floor: 1,
    type: "Classroom",
    capacity: 60,
    building: "Main Block",
  });

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });
  const [qrModal, setQrModal] = useState(null); // { dataUrl, roomNumber, label, nodeId, floor, type, url }
  const [qrLoading, setQrLoading] = useState(false);

  useEffect(() => {
    loadClassrooms();
  }, []);

  async function allocateRoomQRs(list) {
    const next = {};
    for (const room of list) {
      const nodeId = makeRoomQrId(room.room_number);
      if (!nodeId) continue;
      const label = /^\d+$/.test(String(room.room_number).trim())
        ? `Room ${room.room_number}`
        : String(room.room_number);
      const qr = await generateQRForLocation(nodeId, label, { sizeKey: "door_sticker" });
      if (qr?.dataUrl) {
        const key = room.id ?? nodeId;
        next[key] = { ...qr, floor: room.floor, type: room.type };
        setQrMap((prev) => ({ ...prev, [key]: next[key] }));
      }
    }
  }

  async function loadClassrooms() {
    setLoading(true);
    const data = await getClassrooms();
    setClassrooms(data);
    setLoading(false);
    allocateRoomQRs(data);
  }

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3500);
  }

  function openAddModal() {
    setEditingRoom(null);
    setFormData({
      room_number: "",
      floor: 1,
      type: "Classroom",
      capacity: 60,
      building: "Main Block",
    });
    setIsModalOpen(true);
  }

  function openEditModal(room) {
    setEditingRoom(room);
    setFormData({
      room_number: room.room_number,
      floor: room.floor,
      type: room.type,
      capacity: room.capacity || 60,
      building: room.building || "Main Block",
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingRoom(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.room_number.trim()) {
      showToast("Please enter a room number", "error");
      return;
    }

    setSaving(true);
    try {
      if (editingRoom) {
        await updateClassroom(editingRoom.id, formData);
        showToast(`Room ${formData.room_number} updated successfully!`);
      } else {
        await addClassroom(formData);
        showToast(`Room ${formData.room_number} added successfully!`);
      }
      closeModal();
      await loadClassrooms();
    } catch (err) {
      showToast(err.message || "Failed to save classroom", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(room) {
    const confirmed = window.confirm(
      `Are you sure you want to delete Room ${room.room_number} (${room.type}, Floor ${room.floor})?`
    );
    if (!confirmed) return;

    try {
      await deleteClassroom(room.id);
      showToast(`Room ${room.room_number} deleted successfully.`);
      await loadClassrooms();
    } catch (err) {
      showToast("Failed to delete classroom", "error");
    }
  }

  async function handleShowQR(room) {
    const key = room.id ?? makeRoomQrId(room.room_number);
    const cached = qrMap[key];
    const nodeId = makeRoomQrId(room.room_number);
    const label = /^\d+$/.test(String(room.room_number).trim())
      ? `Room ${room.room_number}`
      : String(room.room_number);

    if (cached?.dataUrl) {
      setQrModal({
        dataUrl: cached.dataUrl,
        roomNumber: room.room_number,
        nodeId,
        label,
        floor: room.floor,
        type: room.type,
        url: cached.url,
      });
      return;
    }

    setQrLoading(true);
    try {
      const qr = await generateQRForLocation(nodeId, label, { sizeKey: "door_sticker" });
      if (qr?.dataUrl) {
        const entry = { ...qr, floor: room.floor, type: room.type };
        setQrMap((prev) => ({ ...prev, [key]: entry }));
        setQrModal({
          dataUrl: qr.dataUrl,
          roomNumber: room.room_number,
          nodeId,
          label,
          floor: room.floor,
          type: room.type,
          url: qr.url,
        });
      } else {
        showToast("Could not generate QR code", "error");
      }
    } catch (err) {
      showToast("QR generation failed", "error");
    } finally {
      setQrLoading(false);
    }
  }

  function handlePrintSingleQR() {
    if (!qrModal?.dataUrl) return;
    const opened = openPrintSheet(
      [
        {
          dataUrl: qrModal.dataUrl,
          label: qrModal.label,
          locationId: qrModal.nodeId,
          floor: qrModal.floor,
        },
      ],
      { sizeKey: "door_sticker", title: `CampusGuide — ${qrModal.label} QR Code` },
    );
    if (!opened) showToast("Pop-up blocked. Allow pop-ups to print.", "error");
  }

  async function handlePrintAllQRs() {
    setQrLoading(true);
    try {
      const codes = [];
      for (const room of filteredRooms) {
        const key = room.id ?? makeRoomQrId(room.room_number);
        const nodeId = makeRoomQrId(room.room_number);
        const label = /^\d+$/.test(String(room.room_number).trim())
          ? `Room ${room.room_number}`
          : String(room.room_number);
        const qr = qrMap[key] || (await generateQRForLocation(nodeId, label, { sizeKey: "door_sticker" }));
        if (qr?.dataUrl) {
          codes.push({ ...qr, floor: room.floor });
        }
      }
      if (codes.length === 0) {
        showToast("No rooms available to print", "error");
        return;
      }
      const opened = openPrintSheet(codes, {
        sizeKey: "door_sticker",
        title: "CampusGuide — Allocated Classroom QR Codes",
      });
      if (!opened) showToast("Pop-up blocked. Allow pop-ups to print.", "error");
      else showToast(`Opened print sheet for ${codes.length} rooms.`);
    } catch {
      showToast("Failed to prepare print sheet", "error");
    } finally {
      setQrLoading(false);
    }
  }

  function downloadQR() {
    if (!qrModal?.dataUrl) return;
    const a = document.createElement("a");
    a.href = qrModal.dataUrl;
    a.download = `QR-Room-${qrModal.roomNumber}.png`;
    a.click();
  }

  // Filtering
  const filteredRooms = classrooms.filter((room) => {
    const matchesSearch =
      room.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFloor =
      floorFilter === "all" || String(room.floor) === String(floorFilter);

    const matchesType =
      typeFilter === "all" || room.type.toLowerCase() === typeFilter.toLowerCase();

    return matchesSearch && matchesFloor && matchesType;
  });

  return (
    <AdminLayout 
      title="Manage Classrooms" 
      subtitle="Manage rooms, labs & facilities."
    >
      {toast.message && (
        <div className={`toast-notification ${toast.type}`}>
          {toast.type === "success" ? "✓ " : "✕ "}
          {toast.message}
        </div>
      )}

      {/* Top Action Bar */}
      <div className="section-toolbar">
        <div className="search-filter-group">
          <div className="search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search by room or type (e.g. 204, Lab)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="clear-btn" onClick={() => setSearchTerm("")}>✕</button>
            )}
          </div>

          <div className="floor-filter-pills">
            <button
              className={`pill-btn ${floorFilter === "all" ? "active" : ""}`}
              onClick={() => setFloorFilter("all")}
            >
              All Floors
            </button>
            <button
              className={`pill-btn ${floorFilter === "0" ? "active" : ""}`}
              onClick={() => setFloorFilter("0")}
            >
              Ground
            </button>
            <button
              className={`pill-btn ${floorFilter === "1" ? "active" : ""}`}
              onClick={() => setFloorFilter("1")}
            >
              Floor 1
            </button>
            <button
              className={`pill-btn ${floorFilter === "2" ? "active" : ""}`}
              onClick={() => setFloorFilter("2")}
            >
              Floor 2
            </button>
            <button
              className={`pill-btn ${floorFilter === "3" ? "active" : ""}`}
              onClick={() => setFloorFilter("3")}
            >
              Floor 3
            </button>
          </div>

          <select 
            className="type-select-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="Classroom">Classrooms</option>
            <option value="Lab">Labs</option>
            <option value="Office">Offices</option>
            <option value="Seminar Hall">Seminar Halls</option>
          </select>
        </div>

        <div className="toolbar-action-group">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handlePrintAllQRs}
            disabled={qrLoading || filteredRooms.length === 0}
            title="Print all allocated classroom QR codes"
          >
            Print All QRs
          </button>
          <button className="btn-primary-add" onClick={openAddModal}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Classroom
          </button>
        </div>
      </div>

      {/* Classroom Table Card */}
      <div className="table-card">
        <div className="table-header-meta">
          <span className="total-badge">
            {filteredRooms.length} {filteredRooms.length === 1 ? "room" : "rooms"} listed
          </span>
          {floorFilter !== "all" && <span className="active-tag">Floor {floorFilter}</span>}
          {typeFilter !== "all" && <span className="active-tag">{typeFilter}</span>}
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading campus classrooms...</p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏫</div>
            <h3>No classrooms found</h3>
            <p>Try clearing your filters or click "+ Add Classroom" to register a new room.</p>
            <button className="btn btn-sm" onClick={() => { setSearchTerm(""); setFloorFilter("all"); setTypeFilter("all"); }}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="classrooms-view">
            {/* Desktop Table */}
            <div className="table-responsive desktop-only">
              <table className="custom-data-table">
                <thead>
                  <tr>
                    <th style={{ width: "60px" }}>ID</th>
                    <th>Room Number</th>
                    <th>Allocated QR Code</th>
                    <th>Floor</th>
                    <th>Type</th>
                    <th>Capacity</th>
                    <th>Building</th>
                    <th style={{ width: "120px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRooms.map((room, index) => {
                    const qrKey = room.id ?? makeRoomQrId(room.room_number);
                    const qr = qrMap[qrKey];
                    const qrCodeId = makeRoomQrId(room.room_number);
                    return (
                    <tr key={room.id || index}>
                      <td className="cell-id">{room.id}</td>
                      <td className="cell-room">
                        <span className="room-pill">Room {room.room_number}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-qr-cell-btn"
                          onClick={() => handleShowQR(room)}
                          title={`Click to view/download QR for Room ${room.room_number}`}
                        >
                          {qr?.dataUrl ? (
                            <img
                              src={qr.dataUrl}
                              alt={`QR for Room ${room.room_number}`}
                              className="admin-qr-thumb"
                              width={48}
                              height={48}
                            />
                          ) : (
                            <span className="admin-qr-placeholder">QR</span>
                          )}
                          <span className="admin-qr-code-meta">
                            <strong>{qrCodeId}</strong>
                            <small>Allocated</small>
                          </span>
                        </button>
                      </td>
                      <td>
                        <span className="floor-badge">Floor {room.floor}</span>
                      </td>
                      <td>
                        <span className={`type-badge type-${room.type.toLowerCase().replace(/\s+/g, "-")}`}>
                          {room.type}
                        </span>
                      </td>
                      <td className="cell-capacity">
                        <strong>{room.capacity || 60}</strong> seats
                      </td>
                      <td className="cell-muted">{room.building || "Main Block"}</td>
                      <td style={{ textAlign: "right" }}>
                        <div className="action-buttons">
                          <button 
                            className="icon-action-btn qr-btn"
                            title="View / Print QR Code"
                            onClick={() => handleShowQR(room)}
                            disabled={qrLoading}
                          >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="3" width="7" height="7" rx="1" />
                              <rect x="14" y="3" width="7" height="7" rx="1" />
                              <rect x="3" y="14" width="7" height="7" rx="1" />
                              <line x1="14" y1="14" x2="14" y2="17" />
                              <line x1="17" y1="14" x2="21" y2="14" />
                              <line x1="17" y1="17" x2="17" y2="21" />
                              <line x1="21" y1="17" x2="21" y2="21" />
                              <line x1="14" y1="21" x2="14" y2="21" />
                            </svg>
                          </button>
                          <button 
                            className="icon-action-btn edit-btn"
                            title="Edit Classroom"
                            onClick={() => openEditModal(room)}
                          >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>
                          <button 
                            className="icon-action-btn delete-btn"
                            title="Delete Classroom"
                            onClick={() => handleDelete(room)}
                          >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <line x1="10" y1="11" x2="10" y2="17" />
                              <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="classroom-cards mobile-only">
              {filteredRooms.map((room, index) => {
                const qrKey = room.id ?? makeRoomQrId(room.room_number);
                const qr = qrMap[qrKey];
                const qrCodeId = makeRoomQrId(room.room_number);
                return (
                <div key={room.id || index} className="classroom-card">
                  <div className="classroom-card-header">
                    <span className="room-pill">Room {room.room_number}</span>
                    <span className="floor-badge">Floor {room.floor}</span>
                  </div>
                  <div className="classroom-card-body">
                    <div className="classroom-card-row">
                      <span className={`type-badge type-${room.type.toLowerCase().replace(/\s+/g, "-")}`}>
                        {room.type}
                      </span>
                      <span className="cell-capacity">
                        <strong>{room.capacity || 60}</strong> seats
                      </span>
                    </div>
                    <div className="classroom-card-row">
                      <span className="cell-muted">{room.building || "Main Block"}</span>
                    </div>
                    <button
                      type="button"
                      className="admin-qr-mobile-row"
                      onClick={() => handleShowQR(room)}
                    >
                      {qr?.dataUrl && (
                        <img
                          src={qr.dataUrl}
                          alt={`QR for Room ${room.room_number}`}
                          className="admin-qr-thumb"
                          width={52}
                          height={52}
                        />
                      )}
                      <span className="admin-qr-code-meta">
                        <strong>QR ID: {qrCodeId}</strong>
                        <small>Tap to enlarge, download or print</small>
                      </span>
                    </button>
                  </div>
                  <div className="classroom-card-actions">
                    <button 
                      className="icon-action-btn qr-btn"
                      title="Show QR Code"
                      onClick={() => handleShowQR(room)}
                      disabled={qrLoading}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                        <line x1="14" y1="14" x2="14" y2="17" />
                        <line x1="17" y1="14" x2="21" y2="14" />
                      </svg>
                    </button>
                    <button 
                      className="icon-action-btn edit-btn"
                      title="Edit Classroom"
                      onClick={() => openEditModal(room)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                    </button>
                    <button 
                      className="icon-action-btn delete-btn"
                      title="Delete Classroom"
                      onClick={() => handleDelete(room)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <line x1="10" y1="11" x2="10" y2="17" />
                        <line x1="14" y1="11" x2="14" y2="17" />
                      </svg>
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Classroom Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingRoom ? "Edit Classroom" : "Add New Classroom"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Room Number / Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 204, Lab 2, Seminar Hall A"
                    value={formData.room_number}
                    onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                  />
                  <span className="field-hint">Used by students in indoor navigation search</span>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Floor *</label>
                    <select
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: Number(e.target.value) })}
                    >
                      <option value={0}>Floor 0 (Ground)</option>
                      <option value={1}>Floor 1 (First)</option>
                      <option value={2}>Floor 2 (Second)</option>
                      <option value={3}>Floor 3 (Third)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Room Type *</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                      <option value="Classroom">Classroom</option>
                      <option value="Lab">Lab</option>
                      <option value="Office">Office / HOD</option>
                      <option value="Seminar Hall">Seminar Hall</option>
                      <option value="Staff Room">Staff Room</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Seating Capacity</label>
                    <input
                      type="number"
                      min="5"
                      max="300"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Building / Block</label>
                    <input
                      type="text"
                      value={formData.building}
                      onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                      placeholder="e.g. Main Block"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : editingRoom ? "Update Room" : "Add Classroom"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrModal && (
        <div className="modal-overlay" onClick={() => setQrModal(null)}>
          <div className="modal-dialog qr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>QR Code — {qrModal.label}</h3>
              <button className="modal-close-btn" onClick={() => setQrModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ textAlign: "center" }}>
              <img src={qrModal.dataUrl} alt={`QR code for ${qrModal.label}`} className="qr-modal-img" />
              <div className="qr-modal-meta-pill">
                QR ID: <strong>{qrModal.nodeId}</strong> · Floor {qrModal.floor} · {qrModal.type}
              </div>
              <p className="qr-modal-url">{qrModal.url}</p>
              <p className="qr-modal-hint">Students &amp; faculty scan this to set {qrModal.label} as their starting location.</p>
            </div>
            <div className="modal-footer" style={{ justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
              <button className="btn btn-primary" onClick={downloadQR}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ verticalAlign: "middle", marginRight: "4px" }}>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download PNG
              </button>
              <button className="btn btn-outline" onClick={handlePrintSingleQR}>
                Print Sticker
              </button>
              <button className="btn btn-outline" onClick={() => setQrModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
