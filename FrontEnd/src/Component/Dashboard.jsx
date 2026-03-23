import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Dashboard.css";
import Logo from "../images/logo.png";
import TaskBoard from "./TaskBoard";
import Team from "./Team";
import SettingsComponent from "./Settings";
import Calendar from "./Calendar";
import Projects from "./Projects";
import NotificationsCenter from "./NotificationsCenter";
import Reports from "./Reports";
import SearchFilters from "./SearchFilters";
import {
  LayoutGrid,
  Folder,
  CheckSquare,
  Users,
  Settings,
  LogOut,
  Search,
  Bell,
  Plus,
  TrendingUp,
  Calendar as CalendarIcon,
  Clock,
  Award,
  Activity,
  ChevronRight,
  Menu,
  User,
  Mail,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  StickyNote,
  BarChart,
  Filter,
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    name: "Guest",
    email: "",
    profilePhoto: "",
  });
  const [activeView, setActiveView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    todoTasks: 0,
    overdueTasks: 0,
    completionRate: 0,
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [loading, setLoading] = useState(true);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotifications();
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchTaskStats(),
        fetchRecentTasks(),
        fetchNotifications(),
        fetchUnreadCount(),
      ]);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskStats = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/tasks/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching task stats:", error);
    }
  };

  const fetchRecentTasks = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRecentTasks(res.data.slice(0, 5));
    } catch (error) {
      console.error("Error fetching recent tasks:", error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/notifications/unread-count",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setUnreadCount(res.data.count);
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/notifications/${id}/read`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error("Error marking notification as read:", error);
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
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleSearchResults = (results) => {
    setSearchResults(results);
    setShowSearchResults(true);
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

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";

    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";

    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";

    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";

    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";

    return "Just now";
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High":
        return "#ef4444";
      case "Medium":
        return "#f59e0b";
      case "Low":
        return "#10b981";
      default:
        return "#6b7280";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "#10b981";
      case "doing":
        return "#6366f1";
      case "todo":
        return "#f59e0b";
      default:
        return "#6b7280";
    }
  };

  return (
    <div className="dashboard-container">
      {/* SIDEBAR */}
      <aside className={`sidebar ${!sidebarOpen ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <img src={Logo} alt="Logo" className="sidebar-logo" />
          {sidebarOpen && <span className="brand-text">EASY PM</span>}
        </div>

        <nav className="sidebar-nav">
          <div
            className={`nav-item ${activeView === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveView("dashboard")}
          >
            <LayoutGrid size={20} />
            {sidebarOpen && <span>Dashboard</span>}
          </div>

          <div
            className={`nav-item ${activeView === "projects" ? "active" : ""}`}
            onClick={() => setActiveView("projects")}
          >
            <Folder size={20} />
            {sidebarOpen && <span>Projects</span>}
          </div>

          <div
            className={`nav-item ${activeView === "tasks" ? "active" : ""}`}
            onClick={() => setActiveView("tasks")}
          >
            <CheckSquare size={20} />
            {sidebarOpen && <span>Tasks</span>}
          </div>

          <div
            className={`nav-item ${activeView === "calendar" ? "active" : ""}`}
            onClick={() => setActiveView("calendar")}
          >
            <CalendarIcon size={20} />
            {sidebarOpen && <span>Calendar</span>}
          </div>

          <div
            className={`nav-item ${activeView === "notifications" ? "active" : ""}`}
            onClick={() => setActiveView("notifications")}
          >
            <Bell size={20} />
            {sidebarOpen && <span>Notifications</span>}
            {unreadCount > 0 && (
              <span className="nav-badge">{unreadCount}</span>
            )}
          </div>

          <div
            className={`nav-item ${activeView === "reports" ? "active" : ""}`}
            onClick={() => setActiveView("reports")}
          >
            <BarChart size={20} />
            {sidebarOpen && <span>Reports</span>}
          </div>

          <div
            className={`nav-item ${activeView === "notes" ? "active" : ""}`}
            onClick={() => setActiveView("notes")}
          >
            <StickyNote size={20} />
            {sidebarOpen && <span>Notes</span>}
          </div>

          <div
            className={`nav-item ${activeView === "team" ? "active" : ""}`}
            onClick={() => setActiveView("team")}
          >
            <Users size={20} />
            {sidebarOpen && <span>Team</span>}
          </div>

          <div
            className={`nav-item ${activeView === "settings" ? "active" : ""}`}
            onClick={() => setActiveView("settings")}
          >
            <Settings size={20} />
            {sidebarOpen && <span>Settings</span>}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="nav-item logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        {/* HEADER */}
        <header className="header">
          <div className="header-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={20} />
            </button>
            <div className="search-wrapper" ref={searchRef}>
              <SearchFilters onSearchResults={handleSearchResults} />

              {/* Search Results Dropdown */}
              {showSearchResults && searchResults.length > 0 && (
                <div className="search-results-dropdown">
                  <div className="search-results-header">
                    <h4>Search Results ({searchResults.length})</h4>
                    <button onClick={() => setShowSearchResults(false)}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="search-results-list">
                    {searchResults.slice(0, 5).map((task) => (
                      <div
                        key={task._id}
                        className="search-result-item"
                        onClick={() => {
                          setActiveView("tasks");
                          setShowSearchResults(false);
                        }}
                      >
                        <CheckSquare
                          size={14}
                          color={getStatusColor(task.status)}
                        />
                        <div className="result-info">
                          <span className="result-title">{task.title}</span>
                          <span className="result-meta">
                            {task.project?.name} • {task.priority} priority
                          </span>
                        </div>
                      </div>
                    ))}
                    {searchResults.length > 5 && (
                      <div className="search-results-more">
                        +{searchResults.length - 5} more results
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="header-right">
            {/* NOTIFICATION BELL */}
            <div className="notification-wrapper" ref={notificationRef}>
              <button
                className="icon-btn"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="notification-badge">{unreadCount}</span>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN */}
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="dropdown-header">
                    <h3>Notifications</h3>
                    {unreadCount > 0 && (
                      <button className="mark-all-read" onClick={markAllAsRead}>
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="notification-list">
                    {notifications.length === 0 ? (
                      <div className="empty-notifications">
                        <Bell size={48} color="#64748b" />
                        <p>No notifications yet</p>
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((notification) => {
                        const NotifIcon = getNotificationIcon(
                          notification.type,
                        );
                        return (
                          <div
                            key={notification._id}
                            className={`notification-item ${
                              notification.read ? "read" : ""
                            }`}
                            onClick={() => {
                              if (!notification.read) {
                                markNotificationAsRead(notification._id);
                              }
                            }}
                          >
                            <div
                              className="notification-icon"
                              style={{
                                backgroundColor: `${getNotificationColor(
                                  notification.type,
                                )}20`,
                              }}
                            >
                              <NotifIcon
                                size={18}
                                color={getNotificationColor(notification.type)}
                              />
                            </div>
                            <div className="notification-content">
                              <h4>{notification.title}</h4>
                              <p>{notification.message}</p>
                              <span className="notification-time">
                                {formatTimeAgo(notification.createdAt)}
                              </span>
                            </div>
                            {!notification.read && (
                              <div className="unread-dot" />
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                  {notifications.length > 5 && (
                    <div className="dropdown-footer">
                      <button
                        className="view-all-btn"
                        onClick={() => {
                          setActiveView("notifications");
                          setShowNotifications(false);
                        }}
                      >
                        View all notifications
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* USER PROFILE */}
            <div className="profile-wrapper" ref={profileRef}>
              <div
                className="user-profile"
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
              >
                <div className="user-info">
                  <span className="user-name">{user.name}</span>
                  <span className="user-role">Manager</span>
                </div>
                <div className="user-avatar">
                  {user.profilePhoto ? (
                    <img
                      src={`http://localhost:5000${user.profilePhoto}`}
                      alt={user.name}
                      onError={(e) => {
                        e.target.style.display = "none";
                        e.target.parentElement.innerHTML = `<span>${user.name.charAt(0)}</span>`;
                      }}
                    />
                  ) : (
                    <span>{user.name.charAt(0)}</span>
                  )}
                </div>
              </div>

              {/* PROFILE DROPDOWN */}
              {showProfileMenu && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <div className="profile-avatar-large">
                      {user.profilePhoto ? (
                        <img
                          src={`http://localhost:5000${user.profilePhoto}`}
                          alt={user.name}
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.parentElement.innerHTML = `<span>${user.name.charAt(0)}</span>`;
                          }}
                        />
                      ) : (
                        <span>{user.name.charAt(0)}</span>
                      )}
                    </div>
                    <div className="profile-info">
                      <h4>{user.name}</h4>
                      <p>{user.email}</p>
                    </div>
                  </div>
                  <div className="profile-menu-list">
                    <button
                      className="profile-menu-item"
                      onClick={() => {
                        setActiveView("settings");
                        setShowProfileMenu(false);
                      }}
                    >
                      <User size={18} />
                      <span>My Profile</span>
                    </button>
                    <button
                      className="profile-menu-item"
                      onClick={() => {
                        setActiveView("settings");
                        setShowProfileMenu(false);
                      }}
                    >
                      <Settings size={18} />
                      <span>Settings</span>
                    </button>
                    <button
                      className="profile-menu-item"
                      onClick={() => {
                        setActiveView("reports");
                        setShowProfileMenu(false);
                      }}
                    >
                      <BarChart size={18} />
                      <span>Reports</span>
                    </button>
                  </div>
                  <div className="profile-dropdown-footer">
                    <button className="logout-menu-btn" onClick={handleLogout}>
                      <LogOut size={18} />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="dashboard-content">
          {activeView === "dashboard" && (
            <div className="dashboard-view">
              <div className="view-header">
                <div>
                  <h1 className="view-title">Dashboard Overview</h1>
                  <p className="view-subtitle">
                    Welcome back, {user.name}! Here's what's happening today.
                  </p>
                </div>
                <button
                  className="btn-primary"
                  onClick={() => setShowQuickAdd(true)}
                >
                  <Plus size={18} />
                  New Task
                </button>
              </div>

              {loading ? (
                <div className="loading-state">
                  <div className="spinner"></div>
                  <p>Loading your dashboard...</p>
                </div>
              ) : (
                <div className="main-grid">
                  {/* STATS SECTION */}
                  <div className="content-main">
                    <div className="stats-grid">
                      <div className="stat-card">
                        <div
                          className="stat-icon"
                          style={{ background: "#6366f120" }}
                        >
                          <CheckSquare size={24} color="#6366f1" />
                        </div>
                        <div className="stat-info">
                          <span className="stat-label">Total Tasks</span>
                          <div className="stat-row">
                            <span className="stat-value">
                              {stats.totalTasks}
                            </span>
                            <span className="stat-change">
                              <TrendingUp size={14} />
                              {stats.completionRate}% completed
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="stat-card">
                        <div
                          className="stat-icon"
                          style={{ background: "#10b98120" }}
                        >
                          <CheckCircle2 size={24} color="#10b981" />
                        </div>
                        <div className="stat-info">
                          <span className="stat-label">Completed</span>
                          <div className="stat-row">
                            <span className="stat-value">
                              {stats.completedTasks}
                            </span>
                            <span className="stat-change success">
                              <TrendingUp size={14} />
                              This week
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="stat-card">
                        <div
                          className="stat-icon"
                          style={{ background: "#f59e0b20" }}
                        >
                          <Clock size={24} color="#f59e0b" />
                        </div>
                        <div className="stat-info">
                          <span className="stat-label">In Progress</span>
                          <div className="stat-row">
                            <span className="stat-value">
                              {stats.inProgressTasks}
                            </span>
                            <span className="stat-change">Active now</span>
                          </div>
                        </div>
                      </div>

                      <div className="stat-card">
                        <div
                          className="stat-icon"
                          style={{ background: "#ef444420" }}
                        >
                          <AlertCircle size={24} color="#ef4444" />
                        </div>
                        <div className="stat-info">
                          <span className="stat-label">Overdue</span>
                          <div className="stat-row">
                            <span className="stat-value">
                              {stats.overdueTasks}
                            </span>
                            <span className="stat-change error">
                              Needs attention
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RECENT TASKS */}
                    <div className="projects-section">
                      <div className="section-header">
                        <h2 className="section-title">
                          <CheckSquare size={20} />
                          Recent Tasks
                        </h2>
                        <button
                          className="btn-text"
                          onClick={() => setActiveView("tasks")}
                        >
                          View All
                          <ChevronRight size={16} />
                        </button>
                      </div>
                      <div className="tasks-list">
                        {recentTasks.length === 0 ? (
                          <div className="empty-tasks">
                            <CheckSquare size={48} color="#64748b" />
                            <p>No tasks yet. Create your first task!</p>
                          </div>
                        ) : (
                          recentTasks.map((task) => (
                            <div key={task._id} className="task-card-item">
                              <div className="task-card-header">
                                <h4>{task.title}</h4>
                                <span
                                  className="task-status"
                                  style={{
                                    backgroundColor: `${getStatusColor(task.status)}20`,
                                    color: getStatusColor(task.status),
                                  }}
                                >
                                  {task.status}
                                </span>
                              </div>
                              {task.description && (
                                <p className="task-description">
                                  {task.description}
                                </p>
                              )}
                              <div className="task-footer">
                                {task.priority && (
                                  <span
                                    className="priority-label"
                                    style={{
                                      color: getPriorityColor(task.priority),
                                    }}
                                  >
                                    <Award size={14} />
                                    {task.priority}
                                  </span>
                                )}
                                {task.dueDate && (
                                  <span className="due-date">
                                    <Clock size={14} />
                                    {new Date(
                                      task.dueDate,
                                    ).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SIDEBAR WIDGETS */}
                  <div className="sidebar-widgets">
                    <div className="widget">
                      <h3 className="widget-title">
                        <Activity size={18} />
                        Quick Actions
                      </h3>
                      <div className="quick-actions">
                        <button
                          className="quick-action-btn"
                          onClick={() => setActiveView("tasks")}
                        >
                          <CheckSquare size={18} />
                          <span>New Task</span>
                        </button>
                        <button
                          className="quick-action-btn"
                          onClick={() => setActiveView("calendar")}
                        >
                          <CalendarIcon size={18} />
                          <span>View Calendar</span>
                        </button>
                        <button
                          className="quick-action-btn"
                          onClick={() => setActiveView("reports")}
                        >
                          <BarChart size={18} />
                          <span>View Reports</span>
                        </button>
                        <button
                          className="quick-action-btn"
                          onClick={() => setActiveView("team")}
                        >
                          <Users size={18} />
                          <span>Invite Team</span>
                        </button>
                      </div>
                    </div>

                    <div className="widget">
                      <h3 className="widget-title">
                        <TrendingUp size={18} />
                        Productivity
                      </h3>
                      <div className="productivity-chart">
                        <div className="completion-circle">
                          <svg viewBox="0 0 100 100">
                            <circle
                              cx="50"
                              cy="50"
                              r="45"
                              fill="none"
                              stroke="rgba(255, 255, 255, 0.1)"
                              strokeWidth="8"
                            />
                            <circle
                              cx="50"
                              cy="50"
                              r="45"
                              fill="none"
                              stroke="url(#gradient)"
                              strokeWidth="8"
                              strokeDasharray={`${stats.completionRate * 2.827} 282.7`}
                              strokeLinecap="round"
                              transform="rotate(-90 50 50)"
                            />
                            <defs>
                              <linearGradient id="gradient">
                                <stop offset="0%" stopColor="#6366f1" />
                                <stop offset="100%" stopColor="#8b5cf6" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <div className="completion-text">
                            <span className="completion-value">
                              {stats.completionRate}%
                            </span>
                            <span className="completion-label">Complete</span>
                          </div>
                        </div>
                        <div className="productivity-stats">
                          <div className="stat-row-small">
                            <span className="stat-label-small">Todo</span>
                            <span className="stat-value-small">
                              {stats.todoTasks}
                            </span>
                          </div>
                          <div className="stat-row-small">
                            <span className="stat-label-small">Doing</span>
                            <span className="stat-value-small">
                              {stats.inProgressTasks}
                            </span>
                          </div>
                          <div className="stat-row-small">
                            <span className="stat-label-small">Done</span>
                            <span className="stat-value-small">
                              {stats.completedTasks}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeView === "projects" && <Projects />}
          {activeView === "tasks" && <TaskBoard />}
          {activeView === "calendar" && <Calendar />}
          {activeView === "notifications" && <NotificationsCenter />}
          {activeView === "reports" && <Reports />}
          {activeView === "notes" && (
            <div className="coming-soon">
              <StickyNote size={80} color="var(--accent-primary)" />
              <h2>Notes Coming Soon</h2>
              <p>This feature is under development.</p>
            </div>
          )}
          {activeView === "team" && <Team />}
          {activeView === "settings" && <SettingsComponent />}
        </div>
      </main>

      {/* Quick Add Task Modal */}
      {showQuickAdd && (
        <div className="modal-overlay" onClick={() => setShowQuickAdd(false)}>
          <div className="quick-add-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Quick Add Task</h3>
            <form>
              <input type="text" placeholder="Task title" autoFocus />
              <textarea placeholder="Description (optional)" rows="3" />
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowQuickAdd(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
