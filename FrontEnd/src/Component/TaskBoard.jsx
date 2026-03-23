import React, { useEffect, useState } from "react";
import axios from "axios";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
  Pencil,
  Trash2,
  Plus,
  X,
  Clock,
  Flag,
  Users,
  Paperclip,
  CheckSquare,
  MessageSquare,
  Archive,
  MoreVertical,
  Calendar,
  Tag,
  Upload,
  Download,
  Image,
  File,
  FileText,
  Share2,
  UserPlus,
  Check,
  AlertCircle,
} from "lucide-react";
import TaskModal from "./TaskModal";
import TaskAttachments from "./TaskAttachments";
import "./TaskBoard.css";

const columnTemplate = {
  todo: { name: "To Do", items: [], color: "#f59e0b" },
  doing: { name: "Doing", items: [], color: "#6366f1" },
  completed: { name: "Completed", items: [], color: "#10b981" },
};

const priorityColors = {
  Low: "#10b981",
  Medium: "#f59e0b",
  High: "#ef4444",
  Urgent: "#8b5cf6",
};

const TaskBoard = () => {
  const [columns, setColumns] = useState(columnTemplate);
  const [adding, setAdding] = useState(null);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
  });
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTask, setAssignTask] = useState(null);
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const getHeaders = () => ({
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    fetchTasks();
    fetchUsers();
    fetchProjects();
  }, []);

  // Show notification
  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(
      () => setNotification({ show: false, message: "", type: "" }),
      3000,
    );
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "http://localhost:5000/api/tasks",
        getHeaders(),
      );

      const newCols = {
        todo: { ...columnTemplate.todo, items: [] },
        doing: { ...columnTemplate.doing, items: [] },
        completed: { ...columnTemplate.completed, items: [] },
      };

      // Sort by position
      const sortedTasks = res.data.sort(
        (a, b) => (a.position || 0) - (b.position || 0),
      );

      sortedTasks.forEach((task) => {
        if (!task.isArchived) {
          newCols[task.status].items.push(task);
        }
      });

      setColumns(newCols);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      showNotification("Failed to load tasks", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/invitations/team",
        getHeaders(),
      );
      setUsers(res.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/projects",
        getHeaders(),
      );
      setProjects(res.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  const createTask = async (status) => {
    if (!newTask.title.trim()) return;

    try {
      const taskData = {
        title: newTask.title,
        description: newTask.description || "",
        status,
        priority: newTask.priority || "Medium",
        assignedTo: newTask.assignedTo || null,
      };

      const res = await axios.post(
        "http://localhost:5000/api/tasks",
        taskData,
        getHeaders(),
      );

      setColumns((prev) => ({
        ...prev,
        [status]: {
          ...prev[status],
          items: [...prev[status].items, res.data],
        },
      }));

      setNewTask({
        title: "",
        description: "",
        assignedTo: "",
        priority: "Medium",
      });
      setAdding(null);
      showNotification("Task created successfully", "success");
    } catch (error) {
      console.error("Error creating task:", error);
      showNotification("Failed to create task", "error");
    }
  };

  const deleteTask = async (taskId, status) => {
    if (!window.confirm("Delete this task?")) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/tasks/${taskId}`,
        getHeaders(),
      );

      setColumns((prev) => ({
        ...prev,
        [status]: {
          ...prev[status],
          items: prev[status].items.filter((t) => t._id !== taskId),
        },
      }));
      showNotification("Task deleted successfully", "success");
    } catch (error) {
      console.error("Error deleting task:", error);
      showNotification("Failed to delete task", "error");
    }
  };

  const archiveTask = async (taskId, status) => {
    try {
      await axios.put(
        `http://localhost:5000/api/tasks/${taskId}/archive`,
        { archive: true },
        getHeaders(),
      );

      setColumns((prev) => ({
        ...prev,
        [status]: {
          ...prev[status],
          items: prev[status].items.filter((t) => t._id !== taskId),
        },
      }));
      showNotification("Task archived successfully", "success");
    } catch (error) {
      console.error("Error archiving task:", error);
      showNotification("Failed to archive task", "error");
    }
  };

  const assignTaskToUser = async () => {
    if (!assignTask || !selectedAssignee) {
      showNotification("Please select a team member", "error");
      return;
    }

    try {
      const res = await axios.put(
        `http://localhost:5000/api/tasks/${assignTask._id}`,
        { assignedTo: selectedAssignee },
        getHeaders(),
      );

      // Update task in columns
      setColumns((prev) => {
        const newCols = { ...prev };
        Object.keys(newCols).forEach((key) => {
          newCols[key].items = newCols[key].items.map((t) =>
            t._id === assignTask._id ? res.data : t,
          );
        });
        return newCols;
      });

      const assignedUser = users.find((u) => u._id === selectedAssignee);
      showNotification(
        `Task assigned to ${assignedUser?.name || "team member"}`,
        "success",
      );

      setShowAssignModal(false);
      setAssignTask(null);
      setSelectedAssignee("");
    } catch (error) {
      console.error("Error assigning task:", error);
      showNotification("Failed to assign task", "error");
    }
  };

  const handleFileUpload = async (taskId, files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("attachments", file);
    });

    try {
      const res = await axios.post(
        `http://localhost:5000/api/uploads/task/${taskId}`,
        formData,
        {
          headers: {
            ...getHeaders().headers,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      // Update task with new attachments
      setColumns((prev) => {
        const newCols = { ...prev };
        Object.keys(newCols).forEach((key) => {
          newCols[key].items = newCols[key].items.map((t) =>
            t._id === taskId
              ? {
                  ...t,
                  attachments: [
                    ...(t.attachments || []),
                    ...res.data.attachments,
                  ],
                }
              : t,
          );
        });
        return newCols;
      });

      showNotification("Files uploaded successfully", "success");
      return res.data;
    } catch (error) {
      console.error("Error uploading files:", error);
      showNotification("Failed to upload files", "error");
      throw error;
    }
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const { source, destination } = result;

    // Same column
    if (source.droppableId === destination.droppableId) {
      const column = columns[source.droppableId];
      const newItems = Array.from(column.items);
      const [removed] = newItems.splice(source.index, 1);
      newItems.splice(destination.index, 0, removed);

      // Update positions
      const updatedItems = newItems.map((item, index) => ({
        ...item,
        position: index,
      }));

      setColumns({
        ...columns,
        [source.droppableId]: { ...column, items: updatedItems },
      });

      // Update positions in backend
      const positionUpdates = updatedItems.map((item, index) => ({
        id: item._id,
        status: source.droppableId,
        position: index,
      }));

      try {
        await axios.post(
          "http://localhost:5000/api/tasks/positions",
          { tasks: positionUpdates },
          getHeaders(),
        );
      } catch (error) {
        console.error("Error updating task positions:", error);
        fetchTasks();
      }
    }
    // Different column
    else {
      const sourceCol = columns[source.droppableId];
      const destCol = columns[destination.droppableId];

      const sourceItems = Array.from(sourceCol.items);
      const destItems = Array.from(destCol.items);

      const [moved] = sourceItems.splice(source.index, 1);
      moved.status = destination.droppableId;

      destItems.splice(destination.index, 0, moved);

      // Update positions
      const updatedSourceItems = sourceItems.map((item, index) => ({
        ...item,
        position: index,
      }));

      const updatedDestItems = destItems.map((item, index) => ({
        ...item,
        position: index,
      }));

      setColumns({
        ...columns,
        [source.droppableId]: { ...sourceCol, items: updatedSourceItems },
        [destination.droppableId]: { ...destCol, items: updatedDestItems },
      });

      // Update in backend
      const positionUpdates = [
        ...updatedSourceItems.map((item, index) => ({
          id: item._id,
          status: source.droppableId,
          position: index,
        })),
        ...updatedDestItems.map((item, index) => ({
          id: item._id,
          status: destination.droppableId,
          position: index,
        })),
      ];

      try {
        await axios.post(
          "http://localhost:5000/api/tasks/positions",
          { tasks: positionUpdates },
          getHeaders(),
        );

        // Update the moved task status
        await axios.put(
          `http://localhost:5000/api/tasks/${moved._id}`,
          { status: destination.droppableId },
          getHeaders(),
        );
      } catch (error) {
        console.error("Error updating task:", error);
        fetchTasks();
      }
    }
  };

  const openTaskModal = (task) => {
    setSelectedTask(task);
    setShowTaskModal(true);
  };

  const handleTaskUpdate = (updatedTask) => {
    setColumns((prev) => {
      const newCols = { ...prev };
      Object.keys(newCols).forEach((key) => {
        newCols[key].items = newCols[key].items.map((t) =>
          t._id === updatedTask._id ? updatedTask : t,
        );
      });
      return newCols;
    });
  };

  const getTaskCounts = () => {
    return {
      todo: columns.todo.items.length,
      doing: columns.doing.items.length,
      completed: columns.completed.items.length,
      total:
        columns.todo.items.length +
        columns.doing.items.length +
        columns.completed.items.length,
    };
  };

  const getUserById = (userId) => {
    return users.find((u) => u._id === userId) || null;
  };

  const counts = getTaskCounts();

  return (
    <div className="task-board-container">
      {/* Notification Toast */}
      {notification.show && (
        <div className={`notification-toast ${notification.type}`}>
          {notification.type === "success" ? (
            <Check size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Board Header */}
      <div className="board-header">
        <div className="board-title-section">
          <h1 className="board-title">Task Board</h1>
          <div className="task-stats">
            <div className="stat-card-mini" style={{ background: "#f59e0b20" }}>
              <span className="stat-value-mini">{counts.todo}</span>
              <span className="stat-label-mini">To Do</span>
            </div>
            <div className="stat-card-mini" style={{ background: "#6366f120" }}>
              <span className="stat-value-mini">{counts.doing}</span>
              <span className="stat-label-mini">Doing</span>
            </div>
            <div className="stat-card-mini" style={{ background: "#10b98120" }}>
              <span className="stat-value-mini">{counts.completed}</span>
              <span className="stat-label-mini">Done</span>
            </div>
            <div className="stat-card-mini total">
              <span className="stat-value-mini">{counts.total}</span>
              <span className="stat-label-mini">Total</span>
            </div>
          </div>
        </div>
        <div className="board-actions">
          <button className="btn-premium" onClick={() => setAdding("todo")}>
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Task Board */}
      {loading ? (
        <div className="loading-state-premium">
          <div className="spinner-premium"></div>
          <p>Loading your tasks...</p>
        </div>
      ) : (
        <div className="board">
          <DragDropContext onDragEnd={onDragEnd}>
            {Object.entries(columns).map(([colId, column]) => (
              <Droppable key={colId} droppableId={colId}>
                {(provided, snapshot) => (
                  <div
                    className={`column-premium ${snapshot.isDraggingOver ? "dragging-over" : ""}`}
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    <div className="column-header-premium">
                      <div className="column-title">
                        <div
                          className="column-dot"
                          style={{ backgroundColor: column.color }}
                        ></div>
                        <h2>{column.name}</h2>
                      </div>
                      <span className="column-count">
                        {column.items.length}
                      </span>
                    </div>

                    <div className="column-content-premium">
                      {column.items.map((task, index) => {
                        const assignee = task.assignedTo
                          ? getUserById(task.assignedTo)
                          : null;

                        return (
                          <Draggable
                            key={task._id}
                            draggableId={task._id}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                className={`task-card-premium ${snapshot.isDragging ? "dragging" : ""}`}
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                onClick={() => openTaskModal(task)}
                              >
                                {/* Priority Badge */}
                                <div
                                  className="task-priority-badge"
                                  style={{
                                    backgroundColor:
                                      priorityColors[task.priority] + "20",
                                  }}
                                >
                                  <Flag
                                    size={10}
                                    color={priorityColors[task.priority]}
                                  />
                                  <span
                                    style={{
                                      color: priorityColors[task.priority],
                                    }}
                                  >
                                    {task.priority}
                                  </span>
                                </div>

                                <h3 className="task-title-premium">
                                  {task.title}
                                </h3>

                                {task.description && (
                                  <p className="task-description-premium">
                                    {task.description.substring(0, 60)}
                                    {task.description.length > 60 && "..."}
                                  </p>
                                )}

                                {/* Labels */}
                                {task.labels && task.labels.length > 0 && (
                                  <div className="task-labels-premium">
                                    {task.labels.slice(0, 2).map((label, i) => (
                                      <span
                                        key={i}
                                        className="label-premium"
                                        style={{
                                          backgroundColor: label.color + "20",
                                          color: label.color,
                                        }}
                                      >
                                        {label.text}
                                      </span>
                                    ))}
                                    {task.labels.length > 2 && (
                                      <span className="more-labels-premium">
                                        +{task.labels.length - 2}
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* Task Footer */}
                                <div className="task-footer-premium">
                                  <div className="task-meta-premium">
                                    {task.dueDate && (
                                      <div className="meta-item-premium">
                                        <Calendar size={12} />
                                        <span>
                                          {new Date(
                                            task.dueDate,
                                          ).toLocaleDateString()}
                                        </span>
                                      </div>
                                    )}

                                    <div className="meta-icons-premium">
                                      {task.checklist &&
                                        task.checklist.length > 0 && (
                                          <div
                                            className="meta-icon-premium"
                                            title="Checklist"
                                          >
                                            <CheckSquare size={12} />
                                            <span>
                                              {
                                                task.checklist.filter(
                                                  (i) => i.completed,
                                                ).length
                                              }
                                              /{task.checklist.length}
                                            </span>
                                          </div>
                                        )}
                                      {task.comments &&
                                        task.comments.length > 0 && (
                                          <div
                                            className="meta-icon-premium"
                                            title="Comments"
                                          >
                                            <MessageSquare size={12} />
                                            <span>{task.comments.length}</span>
                                          </div>
                                        )}
                                      {task.attachments &&
                                        task.attachments.length > 0 && (
                                          <div
                                            className="meta-icon-premium"
                                            title="Attachments"
                                          >
                                            <Paperclip size={12} />
                                            <span>
                                              {task.attachments.length}
                                            </span>
                                          </div>
                                        )}
                                    </div>
                                  </div>

                                  <div className="task-assignee-section">
                                    {assignee ? (
                                      <div
                                        className="assignee-premium"
                                        title={`Assigned to ${assignee.name}`}
                                      >
                                        {assignee.profilePhoto ? (
                                          <img
                                            src={assignee.profilePhoto}
                                            alt={assignee.name}
                                          />
                                        ) : (
                                          <span>{assignee.name.charAt(0)}</span>
                                        )}
                                      </div>
                                    ) : (
                                      <button
                                        className="assignee-empty-premium"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setAssignTask(task);
                                          setSelectedAssignee("");
                                          setShowAssignModal(true);
                                        }}
                                        title="Assign to team member"
                                      >
                                        <UserPlus size={12} />
                                      </button>
                                    )}

                                    <div className="task-actions-premium">
                                      <button
                                        className="action-btn-premium"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setAssignTask(task);
                                          setSelectedAssignee(
                                            task.assignedTo || "",
                                          );
                                          setShowAssignModal(true);
                                        }}
                                        title="Assign"
                                      >
                                        <Users size={14} />
                                      </button>
                                      <button
                                        className="action-btn-premium"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          archiveTask(task._id, colId);
                                        }}
                                        title="Archive"
                                      >
                                        <Archive size={14} />
                                      </button>
                                      <button
                                        className="action-btn-premium delete"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          deleteTask(task._id, colId);
                                        }}
                                        title="Delete"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                {/* Attachment Previews */}
                                {task.attachments &&
                                  task.attachments.length > 0 && (
                                    <div className="attachment-previews-premium">
                                      {task.attachments
                                        .slice(0, 3)
                                        .map((att, i) => (
                                          <div
                                            key={i}
                                            className="attachment-preview-premium"
                                          >
                                            {att.mimeType?.startsWith(
                                              "image/",
                                            ) ? (
                                              <img
                                                src={`http://localhost:5000${att.url}`}
                                                alt={att.originalName}
                                              />
                                            ) : (
                                              <File size={10} />
                                            )}
                                          </div>
                                        ))}
                                      {task.attachments.length > 3 && (
                                        <span className="more-attachments-premium">
                                          +{task.attachments.length - 3}
                                        </span>
                                      )}
                                    </div>
                                  )}
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}

                      {/* Add Task Form */}
                      {adding === colId ? (
                        <div className="add-task-form-premium">
                          <h4>Create New Task</h4>
                          <input
                            type="text"
                            placeholder="Task title"
                            value={newTask.title}
                            onChange={(e) =>
                              setNewTask({ ...newTask, title: e.target.value })
                            }
                            autoFocus
                          />
                          <textarea
                            placeholder="Description (optional)"
                            value={newTask.description}
                            onChange={(e) =>
                              setNewTask({
                                ...newTask,
                                description: e.target.value,
                              })
                            }
                            rows="2"
                          />
                          <div className="form-row-premium">
                            <select
                              value={newTask.priority}
                              onChange={(e) =>
                                setNewTask({
                                  ...newTask,
                                  priority: e.target.value,
                                })
                              }
                              className="select-premium"
                            >
                              <option value="Low">Low Priority</option>
                              <option value="Medium">Medium Priority</option>
                              <option value="High">High Priority</option>
                              <option value="Urgent">Urgent</option>
                            </select>
                            <select
                              value={newTask.assignedTo}
                              onChange={(e) =>
                                setNewTask({
                                  ...newTask,
                                  assignedTo: e.target.value,
                                })
                              }
                              className="select-premium"
                            >
                              <option value="">Assign to...</option>
                              {users.map((user) => (
                                <option key={user._id} value={user._id}>
                                  {user.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="form-actions-premium">
                            <button
                              className="btn-premium-primary"
                              onClick={() => createTask(colId)}
                            >
                              Create Task
                            </button>
                            <button
                              className="btn-premium-secondary"
                              onClick={() => setAdding(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          className="add-card-btn-premium"
                          onClick={() => setAdding(colId)}
                        >
                          <Plus size={16} />
                          <span>Add a card</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </Droppable>
            ))}
          </DragDropContext>
        </div>
      )}

      {/* Task Detail Modal */}
      {showTaskModal && selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => {
            setShowTaskModal(false);
            setSelectedTask(null);
          }}
          onUpdate={handleTaskUpdate}
          users={users}
          projects={projects}
          onFileUpload={handleFileUpload}
        />
      )}

      {/* Assign Task Modal */}
      {showAssignModal && assignTask && (
        <div
          className="modal-overlay-premium"
          onClick={() => setShowAssignModal(false)}
        >
          <div
            className="assign-modal-premium"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header-premium">
              <h3>Assign Task</h3>
              <button
                className="close-btn-premium"
                onClick={() => setShowAssignModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p className="modal-task-title">{assignTask.title}</p>

            <div className="assignee-list-premium">
              <div
                className={`assignee-item-premium ${selectedAssignee === "" ? "selected" : ""}`}
                onClick={() => setSelectedAssignee("")}
              >
                <div className="assignee-avatar-premium unassigned">
                  <Users size={14} />
                </div>
                <div className="assignee-info-premium">
                  <span className="assignee-name-premium">Unassigned</span>
                  <span className="assignee-role-premium">
                    Remove assignment
                  </span>
                </div>
                {selectedAssignee === "" && (
                  <Check size={16} className="check-icon" />
                )}
              </div>

              {users.map((user) => (
                <div
                  key={user._id}
                  className={`assignee-item-premium ${selectedAssignee === user._id ? "selected" : ""}`}
                  onClick={() => setSelectedAssignee(user._id)}
                >
                  <div className="assignee-avatar-premium">
                    {user.profilePhoto ? (
                      <img src={user.profilePhoto} alt={user.name} />
                    ) : (
                      <span>{user.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="assignee-info-premium">
                    <span className="assignee-name-premium">{user.name}</span>
                    <span className="assignee-role-premium">
                      {user.jobTitle || "Team Member"}
                    </span>
                  </div>
                  {selectedAssignee === user._id && (
                    <Check size={16} className="check-icon" />
                  )}
                </div>
              ))}
            </div>

            <div className="modal-footer-premium">
              <button
                className="btn-premium-secondary"
                onClick={() => setShowAssignModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-premium-primary"
                onClick={assignTaskToUser}
                disabled={!selectedAssignee}
              >
                <Users size={16} />
                Assign Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskBoard;
