import React, { useState } from "react";
import axios from "axios";
import {
  X,
  Flag,
  Clock,
  Save,
  Plus,
  Send,
  CheckSquare,
  Paperclip,
  MessageSquare,
  Activity,
  Circle,
  CheckCircle2,
  User,
  Calendar,
  Layers,
  Tag,
} from "lucide-react";
import TaskAttachments from "./TaskAttachments";
import "./TaskModal.css";

/* ── Config ── */
const PRIORITY_CONFIG = {
  Low:    { color: "#34d399", bg: "rgba(52,211,153,0.12)"   },
  Medium: { color: "#fbbf24", bg: "rgba(251,191,36,0.12)"   },
  High:   { color: "#f87171", bg: "rgba(248,113,113,0.12)"  },
  Urgent: { color: "#a78bfa", bg: "rgba(167,139,250,0.12)"  },
};

const STATUS_CONFIG = {
  todo:      { label: "To Do",        color: "#64748b" },
  doing:     { label: "In Progress",  color: "#38bdf8" },
  completed: { label: "Completed",    color: "#34d399" },
};

const TABS = [
  { id: "details",   label: "Details",   Icon: Layers        },
  { id: "checklist", label: "Checklist", Icon: CheckSquare   },
  { id: "comments",  label: "Comments",  Icon: MessageSquare },
  { id: "activity",  label: "Activity",  Icon: Activity      },
];

/* ── Component ── */
export default function TaskModal({ task, onClose, onUpdate, users = [], projects = [] }) {
  const [editedTask, setEditedTask]     = useState(task);
  const [newComment, setNewComment]     = useState("");
  const [newCheckItem, setNewCheckItem] = useState("");
  const [activeTab, setActiveTab]       = useState("details");
  const [loading, setLoading]           = useState(false);

  const token   = localStorage.getItem("token");
  const headers = { headers: { Authorization: `Bearer ${token}` } };
  const base    = "http://localhost:5000/api/tasks";

  const patch = (fields) => setEditedTask((prev) => ({ ...prev, ...fields }));

  /* ── API handlers ── */
  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await axios.put(`${base}/${task._id}`, editedTask, headers);
      onUpdate(data);
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const { data } = await axios.post(
        `${base}/${task._id}/comments`,
        { content: newComment },
        headers,
      );
      patch({ comments: [...(editedTask.comments || []), data] });
      setNewComment("");
    } catch (err) {
      console.error("Comment failed:", err);
    }
  };

  const handleAddCheckItem = async () => {
    if (!newCheckItem.trim()) return;
    try {
      const { data } = await axios.post(
        `${base}/${task._id}/checklist`,
        { text: newCheckItem },
        headers,
      );
      patch({ checklist: [...(editedTask.checklist || []), data] });
      setNewCheckItem("");
    } catch (err) {
      console.error("Checklist failed:", err);
    }
  };

  const handleToggle = async (itemId) => {
    try {
      const { data } = await axios.put(
        `${base}/${task._id}/checklist/${itemId}/toggle`,
        {},
        headers,
      );
      patch({
        checklist: editedTask.checklist.map((i) => (i._id === itemId ? data : i)),
      });
    } catch (err) {
      console.error("Toggle failed:", err);
    }
  };

  const handleAttachmentsUpdate = (attachments) => {
    patch({ attachments });
    onUpdate({ ...editedTask, attachments });
  };

  /* ── Derived ── */
  const checklist   = editedTask.checklist || [];
  const progress    = checklist.length
    ? Math.round((checklist.filter((i) => i.completed).length / checklist.length) * 100)
    : 0;
  const statusCfg   = STATUS_CONFIG[editedTask.status]    || STATUS_CONFIG.todo;
  const priorityCfg = PRIORITY_CONFIG[editedTask.priority] || PRIORITY_CONFIG.Medium;

  /* ── Render ── */
  return (
    <div className="tm-overlay" onClick={onClose}>
      <div className="tm-shell" onClick={(e) => e.stopPropagation()}>

        {/* ── HEADER ── */}
        <header className="tm-header">
          <div className="tm-header-left">
            <span className="tm-task-id">#{task._id.slice(-7)}</span>

            <span
              className="tm-status-pill"
              style={{
                color:       statusCfg.color,
                borderColor: statusCfg.color + "55",
                background:  statusCfg.color + "14",
              }}
            >
              {statusCfg.label}
            </span>

            <span
              className="tm-status-pill"
              style={{
                color:       priorityCfg.color,
                borderColor: priorityCfg.color + "55",
                background:  priorityCfg.bg,
              }}
            >
              <Flag size={10} />
              {editedTask.priority || "Medium"}
            </span>
          </div>

          <input
            className="tm-title-input"
            value={editedTask.title}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Task title…"
          />

          <button className="tm-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>

        {/* ── TABS ── */}
        <nav className="tm-tabs">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`tm-tab${activeTab === id ? " active" : ""}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={14} />
              {label}
              {id === "checklist" && checklist.length > 0 && (
                <span className="tm-tab-count">{checklist.length}</span>
              )}
              {id === "comments" && (editedTask.comments?.length || 0) > 0 && (
                <span className="tm-tab-count">{editedTask.comments.length}</span>
              )}
            </button>
          ))}
        </nav>

        {/* ── BODY ── */}
        <div className="tm-body">

          {/* DETAILS */}
          {activeTab === "details" && (
            <div className="tm-details">

              {/* Left: main */}
              <div className="tm-main">

                <div className="tm-card">
                  <h4 className="tm-card-title">Description</h4>
                  <textarea
                    className="tm-textarea"
                    rows={5}
                    value={editedTask.description || ""}
                    onChange={(e) => patch({ description: e.target.value })}
                    placeholder="What needs to be done? Add context, links, notes…"
                  />
                </div>

                <div className="tm-card">
                  <h4 className="tm-card-title">
                    <Paperclip size={13} /> Attachments
                  </h4>
                  <TaskAttachments
                    taskId={task._id}
                    attachments={editedTask.attachments || []}
                    onUpdate={handleAttachmentsUpdate}
                  />
                </div>

                <div className="tm-card">
                  <h4 className="tm-card-title">
                    <Clock size={13} /> Recent Activity
                  </h4>
                  <div className="tm-activity-list">
                    {editedTask.activity?.slice(0, 6).map((act, i) => (
                      <div key={i} className="tm-activity-row">
                        <span className="tm-activity-dot" />
                        <p className="tm-activity-text">{act.details}</p>
                        <time className="tm-activity-time">
                          {new Date(act.timestamp).toLocaleString()}
                        </time>
                      </div>
                    ))}
                    {!editedTask.activity?.length && (
                      <p className="tm-empty">No activity yet.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: sidebar */}
              <aside className="tm-sidebar">

                <div className="tm-card">
                  <h4 className="tm-card-title"><Layers size={13} /> Status</h4>
                  <select
                    className="tm-select"
                    value={editedTask.status}
                    onChange={(e) => patch({ status: e.target.value })}
                  >
                    <option value="todo">To Do</option>
                    <option value="doing">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div className="tm-card">
                  <h4 className="tm-card-title"><Flag size={13} /> Priority</h4>
                  <div className="tm-priority-grid">
                    {Object.entries(PRIORITY_CONFIG).map(([p, cfg]) => (
                      <button
                        key={p}
                        className={`tm-priority-btn${editedTask.priority === p ? " active" : ""}`}
                        style={{ "--p-color": cfg.color, "--p-bg": cfg.bg }}
                        onClick={() => patch({ priority: p })}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="tm-card">
                  <h4 className="tm-card-title"><Calendar size={13} /> Due Date</h4>
                  <input
                    type="date"
                    className="tm-input"
                    value={editedTask.dueDate ? editedTask.dueDate.split("T")[0] : ""}
                    onChange={(e) => patch({ dueDate: e.target.value })}
                  />
                </div>

                <div className="tm-card">
                  <h4 className="tm-card-title"><Layers size={13} /> Project</h4>
                  <select
                    className="tm-select"
                    value={editedTask.project || ""}
                    onChange={(e) => patch({ project: e.target.value })}
                  >
                    <option value="">No Project</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="tm-card">
                  <h4 className="tm-card-title"><User size={13} /> Assigned To</h4>
                  <select
                    className="tm-select"
                    value={editedTask.assignedTo || ""}
                    onChange={(e) => patch({ assignedTo: e.target.value })}
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>{u.name}</option>
                    ))}
                  </select>
                </div>

                <div className="tm-card">
                  <h4 className="tm-card-title"><Tag size={13} /> Labels</h4>
                  <div className="tm-labels">
                    {editedTask.labels?.map((lbl, i) => (
                      <span
                        key={i}
                        className="tm-label"
                        style={{
                          color:       lbl.color,
                          background:  lbl.color + "18",
                          borderColor: lbl.color + "44",
                        }}
                      >
                        {lbl.text}
                      </span>
                    ))}
                    <button className="tm-label-add">
                      <Plus size={11} /> Add
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {/* CHECKLIST */}
          {activeTab === "checklist" && (
            <div className="tm-checklist-tab">
              <div className="tm-progress-bar">
                <div className="tm-progress-track">
                  <div className="tm-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <span className="tm-progress-label">{progress}% complete</span>
              </div>

              <div className="tm-checklist-list">
                {checklist.map((item) => (
                  <div
                    key={item._id}
                    className={`tm-check-item${item.completed ? " done" : ""}`}
                    onClick={() => handleToggle(item._id)}
                  >
                    <span className="tm-check-icon">
                      {item.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </span>
                    <span className="tm-check-text">{item.text}</span>
                    {item.completedBy && (
                      <span className="tm-check-by">by {item.completedBy.name}</span>
                    )}
                  </div>
                ))}
                {!checklist.length && (
                  <p className="tm-empty">No items yet. Add one below.</p>
                )}
              </div>

              <div className="tm-add-row">
                <input
                  className="tm-input"
                  placeholder="Add checklist item…"
                  value={newCheckItem}
                  onChange={(e) => setNewCheckItem(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddCheckItem()}
                />
                <button className="tm-btn-primary" onClick={handleAddCheckItem}>
                  <Plus size={15} /> Add
                </button>
              </div>
            </div>
          )}

          {/* COMMENTS */}
          {activeTab === "comments" && (
            <div className="tm-comments-tab">
              <div className="tm-comments-list">
                {editedTask.comments?.map((c) => (
                  <div key={c._id} className="tm-comment">
                    <div className="tm-comment-avatar">
                      {c.user?.profilePhoto
                        ? <img src={c.user.profilePhoto} alt={c.user.name} />
                        : <span>{c.user?.name?.charAt(0) || "U"}</span>}
                    </div>
                    <div className="tm-comment-body">
                      <div className="tm-comment-meta">
                        <strong>{c.user?.name || "User"}</strong>
                        <time>{new Date(c.createdAt).toLocaleString()}</time>
                      </div>
                      <p>{c.content}</p>
                    </div>
                  </div>
                ))}
                {!editedTask.comments?.length && (
                  <p className="tm-empty">No comments yet. Start the conversation.</p>
                )}
              </div>

              <div className="tm-comment-compose">
                <textarea
                  className="tm-textarea"
                  rows={3}
                  placeholder="Write a comment…"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleAddComment();
                  }}
                />
                <button
                  className="tm-btn-primary"
                  onClick={handleAddComment}
                  disabled={!newComment.trim()}
                >
                  <Send size={14} /> Send
                </button>
              </div>
            </div>
          )}

          {/* ACTIVITY */}
          {activeTab === "activity" && (
            <div className="tm-activity-tab">
              {editedTask.activity?.map((act, i) => (
                <div key={i} className="tm-activity-row full">
                  <div className="tm-activity-icon">
                    <Clock size={13} />
                  </div>
                  <div>
                    <p className="tm-activity-text">
                      <strong>{act.user?.name || "Someone"}</strong> {act.details}
                    </p>
                    <time className="tm-activity-time">
                      {new Date(act.timestamp).toLocaleString()}
                    </time>
                  </div>
                </div>
              ))}
              {!editedTask.activity?.length && (
                <p className="tm-empty">No activity recorded yet.</p>
              )}
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <footer className="tm-footer">
          <button className="tm-btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="tm-btn-primary"
            onClick={handleSave}
            disabled={loading}
          >
            <Save size={15} />
            {loading ? "Saving…" : "Save Changes"}
          </button>
        </footer>
      </div>
    </div>
  );
}
