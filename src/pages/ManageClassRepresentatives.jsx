import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { assignClassRepresentative, getClassGroups, getStudents } from "../services/classRepresentativeService";

function groupKey(student) {
  const number = (value) => String(value || "").replace(/\D/g, "");
  return `${number(student.year)}|${String(student.branch || "").trim().toUpperCase()}|${String(student.section || "").trim().toUpperCase()}|${number(student.semester)}`;
}

function formatGroup(group) {
  return `${group.branch} · Year ${group.year} · Section ${group.section} · Semester ${group.semester}`;
}

export default function ManageClassRepresentatives() {
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState({ message: "", type: "" });
  const [activeTab, setActiveTab] = useState("assign"); // "assign" or "messages"

  useEffect(() => {
    Promise.all([getClassGroups(), getStudents()])
      .then(([classGroups, studentRows]) => {
        setGroups(classGroups);
        setStudents(studentRows);
      })
      .catch((error) => setToast({ message: error.message || "Could not load class groups", type: "error" }))
      .finally(() => setLoading(false));
  }, []);

  const studentsByGroup = useMemo(() => {
    return students.reduce((map, student) => {
      const key = groupKey(student);
      (map[key] ||= []).push(student);
      return map;
    }, {});
  }, [students]);

  const visibleGroups = groups.filter((group) => {
    const text = `${group.branch} ${group.year} ${group.section} ${group.semester}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  async function handleAssign(group, studentId) {
    setSavingId(group.id);
    try {
      const updated = await assignClassRepresentative(group.id, studentId);
      setGroups((current) => current.map((item) => item.id === group.id ? updated : item));
      setToast({ message: studentId ? "Class representative granted permission" : "Class representative permission removed", type: "success" });
    } catch (error) {
      setToast({ message: error.message || "Could not update class representative", type: "error" });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <AdminLayout title="Class Representatives" subtitle="Give one student in each class permission to update class status">
      {toast.message && <div className={`toast-notification ${toast.type}`}>{toast.type === "success" ? "✓ " : "✕ "}{toast.message}</div>}
      <div className="manage-page">
        <div className="section-toolbar">
          <div className="tab-navigation">
            <button
              className={`tab-button ${activeTab === "assign" ? "active" : ""}`}
              onClick={() => setActiveTab("assign")}
              disabled={savingId !== null}
            >
              Assign CR
            </button>
            <button
              className={`tab-button ${activeTab === "messages" ? "active" : ""}`}
              onClick={() => setActiveTab("messages")}
            >
              View CR Messages
            </button>
          </div>
          <div className="search-box">
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search branch, year or section..." />
          </div>
        </div>
        {activeTab === "assign" ? (
          <div className="table-card">
            {loading ? (
              <div className="loading-state"><div className="spinner" /><p>Loading class groups...</p></div>
            ) : visibleGroups.length === 0 ? (
              <div className="empty-state"><h3>No class groups found</h3><p>Students need year, branch, section and semester values before they can be assigned.</p></div>
            ) : (
              <div className="table-responsive">
                <table className="custom-data-table">
                  <thead><tr><th>Class group</th><th>Students</th><th>Class representative</th></tr></thead>
                  <tbody>{visibleGroups.map((group) => {
                    const options = studentsByGroup[`${group.year}|${String(group.branch).toUpperCase()}|${String(group.section).toUpperCase()}|${group.semester}`] || [];
                    const crStudent = options.find((s) => s.id === group.cr_id);
                    return <tr key={group.id}>
                      <td><strong>{formatGroup(group)}</strong><div className="cell-muted">Status: {group.class_status === "has_class" ? "Class scheduled" : "Empty"}</div></td>
                      <td>{options.length}</td>
                      <td>
                        {options.length > 0 ? (
                          <div className="cr-actions">
                            <span className="cr-student-name">{crStudent ? crStudent.name : "No CR assigned"}</span>
                            {crStudent ? (
                              <span className="cr-status-badge" style={{ marginLeft: "8px", background: "#e2e8f0", color: "#64748b", padding: "4px 8px", borderRadius: "4px", fontSize: "0.7rem" }}>CR</span>
                            ) : null}
                            <select onChange={(event) => handleAssign(group, event.target.value)} disabled={savingId === group.id}>
                              <option value="">Select student</option>
                              {options.map((student) => <option key={student.id} value={student.id}>{student.name || student.email} {student.usn ? `(${student.usn})` : ""}</option>)}
                            </select>
                            <button
                              className="cr-grant-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                const firstStudent = options[0];
                                if (firstStudent) {
                                  handleAssign(group, firstStudent.id);
                                }
                              }}
                              disabled={savingId === group.id || options.length === 0}
                              style={{ marginLeft: "8px", background: "#3b6cf6", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px", fontSize: "0.8rem", cursor: options.length > 0 ? "pointer" : "default" }}
                            >
                              Grant
                            </button>
                          </div>
                        ) : (
                          <span className="cr-no-students">No students</span>
                        )}
                      </td>
                    </tr>;
                  })}</tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="messages-view">
            <h3>Class Representative Messages</h3>
            <p>Messages sent by class representatives will appear here.</p>
            <div className="empty-state" style={{ padding: "40px 20px" }}>
              <p>No messages found. CRs can update class status from their dashboard.</p>
            </div>
            {/* TODO: Implement message fetching from Supabase notifications or chat messages */}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}