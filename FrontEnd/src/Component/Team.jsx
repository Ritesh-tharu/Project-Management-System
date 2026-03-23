// Frontend/src/Component/Team.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Mail, UserPlus, Check, Clock, X } from "lucide-react";
import "./Team.css";

const Team = () => {
  const [email, setEmail] = useState("");
  const [invitations, setInvitations] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchInvitations();
    fetchTeamMembers();
  }, []);

  const fetchInvitations = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/invitations/list",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setInvitations(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTeamMembers = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/invitations/team",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setTeamMembers(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(
        "http://localhost:5000/api/invitations/send",
        { email },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      alert("Invitation sent successfully!");
      setEmail("");
      setShowInviteModal(false);
      fetchInvitations();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to send invitation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="team-container">
      <div className="team-header">
        <h2 className="team-title">Team Management</h2>
        <button className="invite-btn" onClick={() => setShowInviteModal(true)}>
          <UserPlus size={18} />
          Invite Member
        </button>
      </div>

      {/* Team Members */}
      <div className="section">
        <h3>Team Members ({teamMembers.length})</h3>
        <div className="members-grid">
          {teamMembers.map((member) => (
            <div key={member._id} className="member-card">
              <div className="member-avatar">{member.name.charAt(0)}</div>
              <div>
                <div className="member-name">{member.name}</div>
                <div className="member-email">{member.email}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invitations */}
      <div className="section">
        <h3>
          Pending Invitations (
          {invitations.filter((i) => i.status === "pending").length})
        </h3>
        <div className="invitations-list">
          {invitations.map((invite) => (
            <div key={invite._id} className="invite-card">
              <Mail size={20} color="#6366f1" />
              <div className="invite-info">
                <div className="invite-email">{invite.email}</div>
                <div className="invite-date">
                  Sent {new Date(invite.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className={`status-badge ${invite.status}`}>
                {invite.status === "pending" && <Clock size={14} />}
                {invite.status === "accepted" && <Check size={14} />}
                {invite.status === "declined" && <X size={14} />}
                {invite.status}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowInviteModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Invite Team Member</h3>
            <form onSubmit={handleSendInvite}>
              <input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="invite-input"
              />
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowInviteModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-send" disabled={loading}>
                  {loading ? "Sending..." : "Send Invite"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;
