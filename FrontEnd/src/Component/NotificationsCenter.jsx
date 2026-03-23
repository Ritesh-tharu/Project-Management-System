import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Bell,
  CheckSquare,
  MessageSquare,
  AlertCircle,
  Mail,
  Clock,
  Users,
  Check,
  X,
  Filter,
  MoreVertical,
  Trash2,
  CheckCheck,
} from "lucide-react";
import "./NotificationsCenter.css";

const NotificationsCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, unread, read
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/notifications/${id}/read`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, read: true } : n)),
      );
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put(
        "http://localhost:5000/api/notifications/mark-all-read",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(notifications.filter((n) => n._id !== id));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const deleteSelected = async () => {
    if (selectedNotifications.length === 0) return;

    try {
      await Promise.all(
        selectedNotifications.map((id) =>
          axios.delete(`http://localhost:5000/api/notifications/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ),
      );
      setNotifications(
        notifications.filter((n) => !selectedNotifications.includes(n._id)),
      );
      setSelectedNotifications([]);
    } catch (error) {
      console.error("Error deleting notifications:", error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "task":
        return CheckSquare;
      case "comment":
        return MessageSquare;
      case "deadline":
        return AlertCircle;
      case "invitation":
        return Mail;
      case "reminder":
        return Clock;
      case "team":
        return Users;
      default:
        return Bell;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case "task":
        return "#6366f1";
      case "comment":
        return "#22d3ee";
      case "deadline":
        return "#f59e0b";
      case "invitation":
        return "#8b5cf6";
      case "reminder":
        return "#10b981";
      case "team":
        return "#ec4899";
      default:
        return "#6b7280";
    }
  };

  const formatTime = (date) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diffMs = now - notifDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    return notifDate.toLocaleDateString();
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread" && n.read) return false;
    if (filter === "read" && !n.read) return false;
    if (typeFilter !== "all" && n.type !== typeFilter) return false;
    return true;
  });

  const toggleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map((n) => n._id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedNotifications((prev) =>
      prev.includes(id) ? prev.filter((nId) => nId !== id) : [...prev, id],
    );
  };

  const notificationTypes = [
    { value: "all", label: "All Types" },
    { value: "task", label: "Tasks" },
    { value: "comment", label: "Comments" },
    { value: "deadline", label: "Deadlines" },
    { value: "invitation", label: "Invitations" },
    { value: "reminder", label: "Reminders" },
    { value: "team", label: "Team" },
  ];

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="notifications-center">
      <div className="notifications-header">
        <div>
          <h1 className="notifications-title">Notifications Center</h1>
          <p className="notifications-subtitle">
            Stay updated with everything happening in your workspace
          </p>
        </div>
        <div className="header-actions">
          {unreadCount > 0 && (
            <button className="btn-secondary" onClick={markAllAsRead}>
              <CheckCheck size={16} />
              Mark all as read
            </button>
          )}
          <button
            className={`btn-filter ${showFilters ? "active" : ""}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            Filters
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="filters-panel">
          <div className="filter-group">
            <label>Status</label>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filter === "all" ? "active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All
              </button>
              <button
                className={`filter-btn ${filter === "unread" ? "active" : ""}`}
                onClick={() => setFilter("unread")}
              >
                Unread
              </button>
              <button
                className={`filter-btn ${filter === "read" ? "active" : ""}`}
                onClick={() => setFilter("read")}
              >
                Read
              </button>
            </div>
          </div>

          <div className="filter-group">
            <label>Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="filter-select"
            >
              {notificationTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {selectedNotifications.length > 0 && (
        <div className="bulk-actions">
          <span>{selectedNotifications.length} selected</span>
          <button className="btn-delete" onClick={deleteSelected}>
            <Trash2 size={16} />
            Delete selected
          </button>
          <button
            className="btn-clear"
            onClick={() => setSelectedNotifications([])}
          >
            <X size={16} />
            Clear
          </button>
        </div>
      )}

      <div className="notifications-list-header">
        <div className="select-all">
          <input
            type="checkbox"
            checked={
              filteredNotifications.length > 0 &&
              selectedNotifications.length === filteredNotifications.length
            }
            onChange={toggleSelectAll}
          />
          <span>Select all</span>
        </div>
        <div className="list-stats">
          {filteredNotifications.length} notification
          {filteredNotifications.length !== 1 ? "s" : ""}
          {filter !== "all" && ` (${filter})`}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading notifications...</p>
        </div>
      ) : (
        <div className="notifications-list">
          {filteredNotifications.length === 0 ? (
            <div className="empty-notifications">
              <Bell size={48} />
              <h3>No notifications</h3>
              <p>You're all caught up!</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              const color = getNotificationColor(notification.type);

              return (
                <div
                  key={notification._id}
                  className={`notification-item ${!notification.read ? "unread" : ""} ${
                    selectedNotifications.includes(notification._id)
                      ? "selected"
                      : ""
                  }`}
                >
                  <div className="notification-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedNotifications.includes(notification._id)}
                      onChange={() => toggleSelect(notification._id)}
                    />
                  </div>

                  <div
                    className="notification-icon"
                    style={{ backgroundColor: `${color}20` }}
                  >
                    <Icon size={20} color={color} />
                  </div>

                  <div className="notification-content">
                    <div className="notification-header">
                      <h4>{notification.title}</h4>
                      <span className="notification-time">
                        {formatTime(notification.createdAt)}
                      </span>
                    </div>
                    <p>{notification.message}</p>
                    {notification.metadata && (
                      <div className="notification-metadata">
                        {notification.metadata.taskId && (
                          <span className="metadata-badge">Task</span>
                        )}
                        {notification.metadata.projectId && (
                          <span className="metadata-badge">Project</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="notification-actions">
                    {!notification.read && (
                      <button
                        className="action-btn"
                        onClick={() => markAsRead(notification._id)}
                        title="Mark as read"
                      >
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      className="action-btn delete"
                      onClick={() => deleteNotification(notification._id)}
                      title="Delete"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationsCenter;
