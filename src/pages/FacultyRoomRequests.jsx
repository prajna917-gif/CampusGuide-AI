import { useState, useEffect } from "react";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import { getMyRoomRequests } from "../services/roomRequestService";

export default function FacultyRoomRequests() {
  const { profile } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, [profile?.id]);

  async function loadRequests() {
    setLoading(true);
    try {
      const all = await getMyRoomRequests();
      setItems(all.filter((r) => r.faculty_id === profile?.id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout title="My Room Requests" subtitle="Track your classroom change requests">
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
                    <td>
                      <span className={`status-badge status-${r.status}`}>{r.status}</span>
                    </td>
                    <td>{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
