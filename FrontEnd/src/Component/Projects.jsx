import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Folder,
  Plus,
  MoreVertical,
  Users,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import "./Projects.css";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    color: "#6366f1",
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/projects", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(res.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/projects",
        newProject,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setProjects([res.data, ...projects]);
      setShowCreateModal(false);
      setNewProject({ name: "", description: "", color: "#6366f1" });
    } catch (error) {
      console.error("Error creating project:", error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle size={16} color="#10b981" />;
      case "archived":
        return <Clock size={16} color="#6b7280" />;
      default:
        return <AlertCircle size={16} color="#6366f1" />;
    }
  };

  return (
    <div className="projects-container">
      <div className="projects-header">
        <div>
          <h1 className="projects-title">Projects</h1>
          <p className="projects-subtitle">
            Manage your workspaces and team projects
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading projects...</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project._id} className="project-card">
              <div
                className="project-cover"
                style={{ backgroundColor: project.color }}
              >
                {project.coverImage ? (
                  <img src={project.coverImage} alt={project.name} />
                ) : (
                  <Folder size={32} color="white" />
                )}
              </div>

              <div className="project-content">
                <div className="project-header">
                  <h3 className="project-name">{project.name}</h3>
                  <button className="project-menu-btn">
                    <MoreVertical size={16} />
                  </button>
                </div>

                <p className="project-description">
                  {project.description || "No description"}
                </p>

                <div className="project-meta">
                  <div className="meta-item">
                    <Users size={14} />
                    <span>{project.teamMembers?.length || 1} members</span>
                  </div>
                  {project.dueDate && (
                    <div className="meta-item">
                      <Calendar size={14} />
                      <span>
                        {new Date(project.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="project-stats">
                  <div className="stat">
                    <span className="stat-value">
                      {project.taskStats?.todo || 0}
                    </span>
                    <span className="stat-label">To Do</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">
                      {project.taskStats?.doing || 0}
                    </span>
                    <span className="stat-label">Doing</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">
                      {project.taskStats?.completed || 0}
                    </span>
                    <span className="stat-label">Done</span>
                  </div>
                </div>

                <div className="project-footer">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${project.progress || 0}%`,
                        backgroundColor: project.color,
                      }}
                    />
                  </div>
                  <span className="progress-text">
                    {project.progress || 0}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCreateModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Project</h3>
            <form onSubmit={createProject}>
              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  value={newProject.name}
                  onChange={(e) =>
                    setNewProject({ ...newProject, name: e.target.value })
                  }
                  required
                  placeholder="e.g., Marketing Campaign"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      description: e.target.value,
                    })
                  }
                  placeholder="What's this project about?"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Color</label>
                <div className="color-picker">
                  {[
                    "#6366f1",
                    "#8b5cf6",
                    "#ec4899",
                    "#ef4444",
                    "#f59e0b",
                    "#10b981",
                    "#06b6d4",
                  ].map((color) => (
                    <div
                      key={color}
                      className={`color-option ${newProject.color === color ? "active" : ""}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewProject({ ...newProject, color })}
                    />
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
