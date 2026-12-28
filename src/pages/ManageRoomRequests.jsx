import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { getRoomRequests, updateRoomRequestStatus } from "../services/roomRequestService";
import { postNotification } from "../services/notificationService";

export default function ManageRoomRequests() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadRequests(); }, []);

  async function loadRequests() {
    setLoading(true);
    try { setItems(await getRoomRequests()); } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function handleApprove(req) {
    const updated = await updateRoomRequestStatus(req.id, "approved");
    setItems((prev) => prev.map((r) => (r.id === req.id ? updated : r)));

    try {
      await postNotification({
        title: "Room Change Approved",
        message: `Your request to move ${req.subject} from ${req.old_room} to ${req.new_room} (${req.time}) was approved.`,
        type: "success",
        role: "faculty",
        userId: req.faculty_id,
      });
    } catch {}
    try {
      await postNotification({
        title: "Classroom Changed",
        message: `${req.subject} (${req.time}) moved from ${req.old_room} to ${req.new_room}.`,
        type: "room_change",
        role: "student",
      });
    } catch {}
  }

  async function handleReject(req) {
    const updated = await updateRoomRequestStatus(req.id, "rejected");
    setItems((prev) => prev.map((r) => (r.id === req.id ? updated : r)));

    try {
      await postNotification({
        title: "Room Change Rejected",
        message: `Your request to move ${req.subject} from ${req.old_room} to ${req.new_room} (${req.time}) was rejected.`,
        type: "warning",
        role: "faculty",
        userId: req.faculty_id,
      });
    } catch {}
  }

  return (
    <AdminLayout title="Request Room" subtitle="Approve or reject faculty room change requests">
      <div className="manage-page">
        {loading ? (
          <div className="loading-state"><div className="spinner" /><p className="muted">Loadingâ€¦</p></div>
        ) : items.length === 0 ? (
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
                    <td>{r.old_room}</td>
                    <td>{r.new_room}</td>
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
