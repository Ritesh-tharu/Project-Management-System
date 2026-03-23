import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Repeat,
  Bell,
  X,
} from "lucide-react";
import "./Calendar.css";

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("month"); // month, week, day

  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    isAllDay: false,
    project: "",
    location: "",
    color: "#6366f1",
    attendees: [],
    reminders: [{ time: 30, sent: false }],
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchEvents();
    fetchProjects();
  }, [currentDate]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const startOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1,
      );
      const endOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0,
      );

      const res = await axios.get("http://localhost:5000/api/calendar", {
        params: {
          startDate: startOfMonth.toISOString(),
          endDate: endOfMonth.toISOString(),
        },
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvents(res.data);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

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

  const createEvent = async (e) => {
    e.preventDefault();
    try {
      const eventData = {
        ...newEvent,
        startDate: selectedDate || new Date(),
        endDate: newEvent.endDate || selectedDate || new Date(),
      };

      const res = await axios.post(
        "http://localhost:5000/api/calendar",
        eventData,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setEvents([res.data, ...events]);
      setShowEventModal(false);
      resetEventForm();
    } catch (error) {
      console.error("Error creating event:", error);
    }
  };

  const resetEventForm = () => {
    setNewEvent({
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      isAllDay: false,
      project: "",
      location: "",
      color: "#6366f1",
      attendees: [],
      reminders: [{ time: 30, sent: false }],
    });
    setSelectedEvent(null);
  };

  // Calendar utility functions
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days = [];
    const startDay = firstDay.getDay();

    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const prevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };

  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const handleDateClick = (date) => {
    if (date) {
      setSelectedDate(date);
      setNewEvent({
        ...newEvent,
        startDate: date.toISOString().split("T")[0],
        endDate: date.toISOString().split("T")[0],
      });
      setShowEventModal(true);
    }
  };

  const getEventsForDate = (date) => {
    if (!date) return [];
    return events.filter((event) => {
      const eventDate = new Date(event.startDate);
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const daysInMonth = getDaysInMonth(currentDate);

  return (
    <div className="calendar-container">
      {/* Header */}
      <div className="calendar-header">
        <div className="calendar-header-left">
          <h2 className="calendar-title">Calendar</h2>
          <p className="calendar-subtitle">Schedule and manage your events</p>
        </div>
        <div className="calendar-header-right">
          <div className="view-selector">
            <button
              className={`view-btn ${view === "month" ? "active" : ""}`}
              onClick={() => setView("month")}
            >
              Month
            </button>
            <button
              className={`view-btn ${view === "week" ? "active" : ""}`}
              onClick={() => setView("week")}
            >
              Week
            </button>
            <button
              className={`view-btn ${view === "day" ? "active" : ""}`}
              onClick={() => setView("day")}
            >
              Day
            </button>
          </div>
          <button className="btn-secondary" onClick={goToToday}>
            Today
          </button>
          <div className="month-navigation">
            <button className="nav-btn" onClick={prevMonth}>
              <ChevronLeft size={20} />
            </button>
            <span className="current-month">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <button className="nav-btn" onClick={nextMonth}>
              <ChevronRight size={20} />
            </button>
          </div>
          <button
            className="btn-primary"
            onClick={() => {
              setSelectedDate(new Date());
              setShowEventModal(true);
            }}
          >
            <Plus size={18} />
            New Event
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid">
        {dayNames.map((day, index) => (
          <div key={index} className="day-header">
            {day}
          </div>
        ))}

        {daysInMonth.map((date, index) => {
          const dateEvents = date ? getEventsForDate(date) : [];

          return (
            <div
              key={index}
              className={`calendar-day ${!date ? "empty" : ""} 
                ${isToday(date) ? "today" : ""}`}
              onClick={() => handleDateClick(date)}
            >
              {date && (
                <>
                  <div className="day-number">{date.getDate()}</div>
                  <div className="day-events">
                    {dateEvents.slice(0, 3).map((event) => (
                      <div
                        key={event._id}
                        className="event-pill"
                        style={{ backgroundColor: event.color || "#6366f1" }}
                        title={event.title}
                      >
                        {event.type === "task" ? (
                          <CheckCircle size={12} />
                        ) : (
                          <CalendarIcon size={12} />
                        )}
                        <span className="event-title">{event.title}</span>
                      </div>
                    ))}
                    {dateEvents.length > 3 && (
                      <span className="more-events">
                        +{dateEvents.length - 3}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Upcoming Events */}
      <div className="upcoming-events">
        <h3>Upcoming Events</h3>
        <div className="events-list">
          {events
            .filter((e) => new Date(e.startDate) >= new Date())
            .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
            .slice(0, 5)
            .map((event) => (
              <div key={event._id} className="event-item">
                <div
                  className="event-color"
                  style={{ backgroundColor: event.color || "#6366f1" }}
                />
                <div className="event-details">
                  <h4>{event.title}</h4>
                  <p>
                    {new Date(event.startDate).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: event.isAllDay ? undefined : "2-digit",
                      minute: event.isAllDay ? undefined : "2-digit",
                    })}
                    {!event.isAllDay && event.endDate && (
                      <>
                        {" "}
                        -{" "}
                        {new Date(event.endDate).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </>
                    )}
                  </p>
                </div>
                <span className="event-type">
                  {event.type === "task" ? "Task" : "Event"}
                </span>
              </div>
            ))}
        </div>
      </div>

      {/* Event Modal */}
      {showEventModal && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowEventModal(false);
            resetEventForm();
          }}
        >
          <div
            className="modal-content event-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>{selectedEvent ? "Edit Event" : "Create New Event"}</h3>
              <button
                className="close-btn"
                onClick={() => {
                  setShowEventModal(false);
                  resetEventForm();
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={createEvent}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                  required
                  placeholder="Event title"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Date *</label>
                  <input
                    type="date"
                    value={newEvent.startDate}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, startDate: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={newEvent.endDate}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, endDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={newEvent.isAllDay}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, isAllDay: e.target.checked })
                    }
                  />
                  All day event
                </label>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, description: e.target.value })
                  }
                  placeholder="Event description"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Project</label>
                <select
                  value={newEvent.project}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, project: e.target.value })
                  }
                >
                  <option value="">None</option>
                  {projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={newEvent.location}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, location: e.target.value })
                  }
                  placeholder="Add location"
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
                      className={`color-option ${newEvent.color === color ? "active" : ""}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewEvent({ ...newEvent, color })}
                    />
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowEventModal(false);
                    resetEventForm();
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {selectedEvent ? "Update Event" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
