import { useState } from "react";
import AppLayout from "../components/AppLayout";
import { postNotification } from "../services/notificationService";

export default function FacultyManageNotification() {
  const [form, setForm] = useState({ subject: "", oldRoom: "", newRoom: "", time: "", reason: "" });
  const [toast, setToast] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await postNotification({
        title: "Classroom Changed",
        message: `${form.subject} (${form.time}) moved from ${form.oldRoom} to ${form.newRoom}. ${form.reason}`.trim(),
        type: "room_change",
        role: "student",
      });
      setToast("Students notified of classroom change.");
    } catch {
      setToast("Failed to notify students.");
    }
  }

  return (
    <AppLayout title="Manage Notification" subtitle="Directly change classroom and notify students">
      {toast && <div className="toast-notification success">✓ {toast}</div>}
      <form className="manage-form" onSubmit={handleSubmit}>
        <label>Subject</label>
        <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <label>Old Room</label>
        <input required value={form.oldRoom} onChange={(e) => setForm({ ...form, oldRoom: e.target.value })} />
        <label>New Room</label>
        <input required value={form.newRoom} onChange={(e) => setForm({ ...form, newRoom: e.target.value })} />
        <label>Time</label>
        <input required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
        <label>Reason (optional)</label>
        <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        <button type="submit" className="btn btn-primary">Change & Notify Students</button>
      </form>
    </AppLayout>
  );
}
