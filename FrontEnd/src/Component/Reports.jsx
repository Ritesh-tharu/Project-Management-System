import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart,
  TrendingUp,
  Calendar,
  Download,
  Filter,
  CheckCircle,
  Clock,
  AlertCircle,
  Users,
  Folder,
  Award,
  Target,
  ChevronDown,
  FileText,
  PieChart,
  Activity,
} from "lucide-react";
import "./Reports.css";

const Reports = () => {
  const [reportData, setReportData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("week"); // week, month, quarter, year
  const [selectedProject, setSelectedProject] = useState("all");
  const [projects, setProjects] = useState([]);
  const [exportFormat, setExportFormat] = useState("json");
  const [showExportModal, setShowExportModal] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProjects();
    fetchReportData();
    fetchForecastData();
  }, [dateRange, selectedProject]);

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

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("range", dateRange);
      if (selectedProject !== "all")
        params.append("projectId", selectedProject);

      const res = await axios.get(
        `http://localhost:5000/api/reports/productivity?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setReportData(res.data);
    } catch (error) {
      console.error("Error fetching report data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchForecastData = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/reports/forecast",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setForecastData(res.data);
    } catch (error) {
      console.error("Error fetching forecast data:", error);
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      params.append("format", exportFormat);
      if (selectedProject !== "all")
        params.append("projectId", selectedProject);

      const response = await axios.get(
        `http://localhost:5000/api/reports/export?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        },
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `export.${exportFormat}`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setShowExportModal(false);
    } catch (error) {
      console.error("Error exporting data:", error);
      alert("Failed to export data");
    }
  };

  const getDateRangeLabel = () => {
    switch (dateRange) {
      case "week":
        return "This Week";
      case "month":
        return "This Month";
      case "quarter":
        return "This Quarter";
      case "year":
        return "This Year";
      default:
        return "Custom Range";
    }
  };

  const getProductivityColor = (score) => {
    if (score >= 80) return "#10b981";
    if (score >= 60) return "#6366f1";
    if (score >= 40) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className="reports-container">
      {/* Header */}
      <div className="reports-header">
        <div>
          <h1 className="reports-title">Reports & Analytics</h1>
          <p className="reports-subtitle">
            Track your productivity and project performance
          </p>
        </div>
        <div className="header-actions">
          <button
            className="btn-secondary"
            onClick={() => setShowExportModal(true)}
          >
            <Download size={16} />
            Export Data
          </button>
          <button className="btn-primary">
            <FileText size={16} />
            Generate Report
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="reports-filters">
        <div className="filter-group">
          <label>Time Period</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="filter-select"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Project</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Projects</option>
            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-badge">
          <Calendar size={14} />
          <span>{getDateRangeLabel()}</span>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Generating your reports...</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="summary-grid">
            <div className="summary-card">
              <div className="summary-icon" style={{ background: "#6366f120" }}>
                <Target size={24} color="#6366f1" />
              </div>
              <div className="summary-content">
                <span className="summary-label">Productivity Score</span>
                <div className="summary-value">
                  <span
                    className="score"
                    style={{
                      color: getProductivityColor(
                        reportData?.summary?.productivityScore || 0,
                      ),
                    }}
                  >
                    {reportData?.summary?.productivityScore || 0}%
                  </span>
                </div>
                <span className="summary-trend">
                  {reportData?.summary?.completionRate || 0}% completion rate
                </span>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon" style={{ background: "#10b98120" }}>
                <CheckCircle size={24} color="#10b981" />
              </div>
              <div className="summary-content">
                <span className="summary-label">Completed Tasks</span>
                <div className="summary-value">
                  {reportData?.summary?.completedTasks || 0}
                </div>
                <span className="summary-trend">
                  out of {reportData?.summary?.totalTasks || 0} total
                </span>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon" style={{ background: "#f59e0b20" }}>
                <Clock size={24} color="#f59e0b" />
              </div>
              <div className="summary-content">
                <span className="summary-label">Avg. Completion Time</span>
                <div className="summary-value">
                  {reportData?.summary?.avgCompletionTime || 0}h
                </div>
                <span className="summary-trend">per task</span>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon" style={{ background: "#8b5cf620" }}>
                <Activity size={24} color="#8b5cf6" />
              </div>
              <div className="summary-content">
                <span className="summary-label">Active Projects</span>
                <div className="summary-value">{projects.length}</div>
                <span className="summary-trend">
                  {projects.filter((p) => p.status === "active").length} active
                </span>
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="charts-grid">
            {/* Priority Distribution */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>
                  <PieChart size={16} />
                  Priority Distribution
                </h3>
              </div>
              <div className="priority-chart">
                {reportData?.priorityDistribution?.map((item) => (
                  <div key={item._id} className="priority-bar">
                    <div className="priority-info">
                      <span
                        className="priority-dot"
                        style={{
                          backgroundColor:
                            item._id === "High"
                              ? "#ef4444"
                              : item._id === "Medium"
                                ? "#f59e0b"
                                : item._id === "Low"
                                  ? "#10b981"
                                  : "#8b5cf6",
                        }}
                      />
                      <span className="priority-name">{item._id}</span>
                      <span className="priority-count">{item.count}</span>
                    </div>
                    <div className="progress-bar-container">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${(item.count / reportData.summary.totalTasks) * 100}%`,
                          backgroundColor:
                            item._id === "High"
                              ? "#ef4444"
                              : item._id === "Medium"
                                ? "#f59e0b"
                                : item._id === "Low"
                                  ? "#10b981"
                                  : "#8b5cf6",
                        }}
                      />
                    </div>
                    <span className="priority-percent">
                      {Math.round(
                        (item.count / reportData.summary.totalTasks) * 100,
                      )}
                      %
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Project Breakdown */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>
                  <Folder size={16} />
                  Project Breakdown
                </h3>
              </div>
              <div className="project-breakdown">
                {reportData?.projectBreakdown?.slice(0, 5).map((project) => (
                  <div key={project._id} className="project-stat">
                    <div className="project-info">
                      <span className="project-name">
                        {project.projectInfo[0]?.name || "Unknown Project"}
                      </span>
                      <span className="project-count">
                        {project.total} tasks
                      </span>
                    </div>
                    <div className="project-progress">
                      <div className="progress-stats">
                        <span className="todo" style={{ color: "#f59e0b" }}>
                          {project.todo}
                        </span>
                        <span className="doing" style={{ color: "#6366f1" }}>
                          {project.doing}
                        </span>
                        <span className="done" style={{ color: "#10b981" }}>
                          {project.completed}
                        </span>
                      </div>
                      <div className="progress-bars">
                        <div
                          className="todo-bar"
                          style={{
                            width: `${(project.todo / project.total) * 100}%`,
                            backgroundColor: "#f59e0b",
                          }}
                        />
                        <div
                          className="doing-bar"
                          style={{
                            width: `${(project.doing / project.total) * 100}%`,
                            backgroundColor: "#6366f1",
                          }}
                        />
                        <div
                          className="done-bar"
                          style={{
                            width: `${(project.completed / project.total) * 100}%`,
                            backgroundColor: "#10b981",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Forecast */}
            {forecastData && (
              <div className="chart-card forecast-card">
                <div className="chart-header">
                  <h3>
                    <TrendingUp size={16} />
                    Completion Forecast
                  </h3>
                </div>
                <div className="forecast-content">
                  <div className="forecast-stats">
                    <div className="forecast-item">
                      <span className="forecast-label">Pending Tasks</span>
                      <span className="forecast-value">
                        {forecastData.forecast.pendingTasks}
                      </span>
                    </div>
                    <div className="forecast-item">
                      <span className="forecast-label">Weekly Avg.</span>
                      <span className="forecast-value">
                        {forecastData.forecast.avgWeeklyCompletion}
                      </span>
                    </div>
                    <div className="forecast-item">
                      <span className="forecast-label">Est. Weeks</span>
                      <span className="forecast-value">
                        {forecastData.forecast.estimatedWeeks}
                      </span>
                    </div>
                  </div>
                  <div className="forecast-date">
                    <Calendar size={14} />
                    <span>
                      Est. Completion:{" "}
                      {new Date(
                        forecastData.forecast.estimatedCompletionDate,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Upcoming Deadlines */}
            {forecastData?.upcomingDeadlines?.length > 0 && (
              <div className="chart-card deadlines-card">
                <div className="chart-header">
                  <h3>
                    <AlertCircle size={16} />
                    Upcoming Deadlines
                  </h3>
                </div>
                <div className="deadlines-list">
                  {forecastData.upcomingDeadlines.map((task) => (
                    <div key={task._id} className="deadline-item">
                      <div className="deadline-info">
                        <span className="deadline-title">{task.title}</span>
                        <span className="deadline-date">
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                      <span
                        className="deadline-priority"
                        style={{
                          color:
                            task.priority === "High"
                              ? "#ef4444"
                              : task.priority === "Medium"
                                ? "#f59e0b"
                                : "#10b981",
                        }}
                      >
                        {task.priority}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowExportModal(false)}
        >
          <div className="export-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Export Data</h3>
            <p>Choose export format and options</p>

            <div className="export-options">
              <div className="export-option">
                <input
                  type="radio"
                  id="json"
                  name="format"
                  value="json"
                  checked={exportFormat === "json"}
                  onChange={(e) => setExportFormat(e.target.value)}
                />
                <label htmlFor="json">
                  <FileText size={16} />
                  JSON Format
                </label>
              </div>

              <div className="export-option">
                <input
                  type="radio"
                  id="csv"
                  name="format"
                  value="csv"
                  checked={exportFormat === "csv"}
                  onChange={(e) => setExportFormat(e.target.value)}
                />
                <label htmlFor="csv">
                  <FileText size={16} />
                  CSV Format
                </label>
              </div>
            </div>

            <div className="export-info">
              <p>This will export all your tasks and projects data.</p>
            </div>

            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowExportModal(false)}
              >
                Cancel
              </button>
              <button className="btn-primary" onClick={handleExport}>
                <Download size={16} />
                Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
