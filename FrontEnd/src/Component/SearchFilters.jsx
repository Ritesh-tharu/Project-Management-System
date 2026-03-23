import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Search,
  Filter,
  X,
  Calendar,
  Flag,
  Users,
  Folder,
  Tag,
  SortAsc,
  SortDesc,
  CheckSquare,
} from "lucide-react";
import "./SearchFilters.css";

const SearchFilters = ({ onSearchResults, initialFilters = {} }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: [],
    priority: [],
    project: "",
    assignedTo: "",
    dueDate: "",
    tags: [],
    isArchived: false,
  });
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const statusOptions = [
    { value: "todo", label: "To Do", color: "#f59e0b" },
    { value: "doing", label: "Doing", color: "#6366f1" },
    { value: "completed", label: "Completed", color: "#10b981" },
  ];

  const priorityOptions = [
    { value: "Low", label: "Low", color: "#10b981" },
    { value: "Medium", label: "Medium", color: "#f59e0b" },
    { value: "High", label: "High", color: "#ef4444" },
    { value: "Urgent", label: "Urgent", color: "#8b5cf6" },
  ];

  const sortOptions = [
    { value: "createdAt", label: "Created Date" },
    { value: "dueDate", label: "Due Date" },
    { value: "priority", label: "Priority" },
    { value: "title", label: "Title" },
    { value: "status", label: "Status" },
  ];

  useEffect(() => {
    fetchProjects();
    fetchUsers();
    fetchTags();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      performSearch();
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm, filters, sortBy, sortOrder]);

  const fetchProjects = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/projects", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(res.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/invitations/team",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setUsers(res.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchTags = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/tasks/tags", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTags(res.data);
    } catch (error) {
      console.error("Error fetching tags:", error);
    }
  };

  const performSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (searchTerm) params.append("search", searchTerm);
      if (filters.status.length > 0)
        params.append("status", filters.status.join(","));
      if (filters.priority.length > 0)
        params.append("priority", filters.priority.join(","));
      if (filters.project) params.append("project", filters.project);
      if (filters.assignedTo) params.append("assignedTo", filters.assignedTo);
      if (filters.dueDate) params.append("dueDate", filters.dueDate);
      if (filters.tags.length > 0)
        params.append("tags", filters.tags.join(","));
      if (filters.isArchived) params.append("archived", "true");

      params.append("sortBy", sortBy);
      params.append("sortOrder", sortOrder);

      const res = await axios.get(
        `http://localhost:5000/api/tasks/search?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      onSearchResults(res.data);
    } catch (error) {
      console.error("Error searching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilters({
      status: [],
      priority: [],
      project: "",
      assignedTo: "",
      dueDate: "",
      tags: [],
      isArchived: false,
    });
    setSearchTerm("");
    setSortBy("createdAt");
    setSortOrder("desc");
  };

  const toggleFilter = (type, value) => {
    setFilters((prev) => ({
      ...prev,
      [type]: prev[type].includes(value)
        ? prev[type].filter((v) => v !== value)
        : [...prev[type], value],
    }));
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.status.length > 0) count++;
    if (filters.priority.length > 0) count++;
    if (filters.project) count++;
    if (filters.assignedTo) count++;
    if (filters.dueDate) count++;
    if (filters.tags.length > 0) count++;
    if (filters.isArchived) count++;
    return count;
  };

  return (
    <div className="search-filters-container">
      <div className="search-bar-wrapper">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks by title, description, or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm("")}>
              <X size={16} />
            </button>
          )}
        </div>
        <button
          className={`filter-toggle-btn ${showFilters ? "active" : ""}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={18} />
          <span>Filters</span>
          {getActiveFilterCount() > 0 && (
            <span className="filter-badge">{getActiveFilterCount()}</span>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="filters-panel">
          <div className="filters-header">
            <h3>Filters</h3>
            <button className="clear-filters-btn" onClick={clearFilters}>
              Clear all
            </button>
          </div>

          <div className="filters-grid">
            {/* Status Filter */}
            <div className="filter-section">
              <label className="filter-label">
                <CheckSquare size={14} />
                Status
              </label>
              <div className="filter-options">
                {statusOptions.map((option) => (
                  <button
                    key={option.value}
                    className={`filter-option ${filters.status.includes(option.value) ? "active" : ""}`}
                    style={{ color: option.color }}
                    onClick={() => toggleFilter("status", option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority Filter */}
            <div className="filter-section">
              <label className="filter-label">
                <Flag size={14} />
                Priority
              </label>
              <div className="filter-options">
                {priorityOptions.map((option) => (
                  <button
                    key={option.value}
                    className={`filter-option ${filters.priority.includes(option.value) ? "active" : ""}`}
                    style={{ color: option.color }}
                    onClick={() => toggleFilter("priority", option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Project Filter */}
            <div className="filter-section">
              <label className="filter-label">
                <Folder size={14} />
                Project
              </label>
              <select
                className="filter-select"
                value={filters.project}
                onChange={(e) =>
                  setFilters({ ...filters, project: e.target.value })
                }
              >
                <option value="">All Projects</option>
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Assignee Filter */}
            <div className="filter-section">
              <label className="filter-label">
                <Users size={14} />
                Assignee
              </label>
              <select
                className="filter-select"
                value={filters.assignedTo}
                onChange={(e) =>
                  setFilters({ ...filters, assignedTo: e.target.value })
                }
              >
                <option value="">Anyone</option>
                {users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date Filter */}
            <div className="filter-section">
              <label className="filter-label">
                <Calendar size={14} />
                Due Date
              </label>
              <select
                className="filter-select"
                value={filters.dueDate}
                onChange={(e) =>
                  setFilters({ ...filters, dueDate: e.target.value })
                }
              >
                <option value="">Any time</option>
                <option value="today">Today</option>
                <option value="tomorrow">Tomorrow</option>
                <option value="this-week">This week</option>
                <option value="next-week">Next week</option>
                <option value="overdue">Overdue</option>
                <option value="no-date">No due date</option>
              </select>
            </div>

            {/* Tags Filter */}
            <div className="filter-section">
              <label className="filter-label">
                <Tag size={14} />
                Tags
              </label>
              <div className="filter-tags">
                {tags.slice(0, 5).map((tag) => (
                  <button
                    key={tag}
                    className={`filter-tag ${filters.tags.includes(tag) ? "active" : ""}`}
                    onClick={() => toggleFilter("tags", tag)}
                  >
                    {tag}
                  </button>
                ))}
                {tags.length > 5 && (
                  <span className="more-tags">+{tags.length - 5}</span>
                )}
              </div>
            </div>
          </div>

          {/* Archived Filter */}
          <div className="filter-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={filters.isArchived}
                onChange={(e) =>
                  setFilters({ ...filters, isArchived: e.target.checked })
                }
              />
              <span>Include archived tasks</span>
            </label>
          </div>

          {/* Sort Options */}
          <div className="sort-section">
            <div className="sort-by">
              <label>Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              className="sort-order-btn"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            >
              {sortOrder === "asc" ? (
                <SortAsc size={16} />
              ) : (
                <SortDesc size={16} />
              )}
            </button>
          </div>

          {loading && (
            <div className="search-loading">
              <div className="spinner-small"></div>
              <span>Searching...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchFilters;

