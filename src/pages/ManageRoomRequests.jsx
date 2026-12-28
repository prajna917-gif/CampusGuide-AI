import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { postNotification } from "../services/notificationService";

const STORAGE_KEY = "campusguide_room_requests";

function loadRequests() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveRequests(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
}

export function addRoomRequest(req) {
  const list = loadRequests();
  list.unshift({ ...req, id: `req-${Date.now()}`, status: "pending", created_at: new Date().toISOString() });
  saveRequests(list);
}

export default function ManageRoomRequests() {
  const [items, setItems] = useState([]);

  useEffect(() => { setItems(loadRequests()); }, []);

  async function handleApprove(req) {
    const list = loadRequests().map((r) => (r.id === req.id ? { ...r, status: "approved" } : r));
    saveRequests(list);
    setItems(list);

    try {
      await postNotification({
        title: "Room Change Approved",
        message: `Your request to move ${req.subject} from ${req.oldRoom} to ${req.newRoom} (${req.time}) was approved.`,
        type: "success",
        role: "faculty",
      });
    } catch {}
    try {
      await postNotification({
        title: "Classroom Changed",
        message: `${req.subject} (${req.time}) moved from ${req.oldRoom} to ${req.newRoom}.`,
        type: "room_change",
        role: "student",
      });
    } catch {}
  }

  function handleReject(req) {
    const list = loadRequests().map((r) => (r.id === req.id ? { ...r, status: "rejected" } : r));
    saveRequests(list);
    setItems(list);
    postNotification({
      title: "Room Change Rejected",
      message: `Your request to move ${req.subject} from ${req.oldRoom} to ${req.newRoom} (${req.time}) was rejected.`,
      type: "warning",
      role: "faculty",
    }).catch(() => {});
  }

  return (
    <AdminLayout title="Request Room" subtitle="Approve or reject faculty room change requests">
      <div className="manage-page">
        {items.length === 0 ? (
          <div className="cg-empty">No room change requests yet.</div>
        ) : (
          <div className="manage-table-wrapper">
            <table className="manage-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id}>
                    <td>{r.subject}</td>
                    <td>{r.oldRoom}</td>
                    <td>{r.newRoom}</td>
                    <td>{r.time}</td>
                    <td className="cell-truncate">{r.reason || "—"}</td>
                    <td>{r.status}</td>
                    <td>{new Date(r.created_at).toLocaleDateString()}</td>
                    <td>
                      {r.status === "pending" && (
                        <div className="table-actions">
                          <button className="btn-sm btn-primary" onClick={() => handleApprove(r)}>Approve</button>
                          <button className="btn-sm btn-danger" onClick={() => handleReject(r)}>Reject</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
