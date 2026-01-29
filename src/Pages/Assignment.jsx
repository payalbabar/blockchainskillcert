
/*
import React, { useEffect, useState } from "react";
import "../style/Assignment.css";
import { 
  Plus, 
  Upload, 
  FileText, 
  Image, 
  Video, 
  Link, 
  Calendar,
  Clock,
  Edit3,
  Trash2,
  Star,
  Send,
  X,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  FileSearch,
  Sun,
  Moon,
  Bell
} from "lucide-react";
import { supabase } from "../supabaseClient";

const Assignment = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentSolution, setCurrentSolution] = useState("");
  const [submissionType, setSubmissionType] = useState("file");
  const [darkMode, setDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // New assignment form state
  const [newAssignment, setNewAssignment] = useState({
    course: "",
    name: "",
    description: "",
    deadline: "",
    time: "",
    question: "",
    maxStars: 5
  });

  const [submissionFile, setSubmissionFile] = useState(null);
  const [submissionLink, setSubmissionLink] = useState("");

  // Dummy data that will be replaced when real data loads
  const dummyAssignments = [
    {
      id: 1,
      course: "React Masterclass",
      name: "Build Todo App",
      description: "Create a responsive todo application with React hooks",
      status: "pending",
      deadline: "2024-12-20",
      time: "23:59",
      question: "Build a todo app with add, delete, and mark complete features",
      solution: "Use useState hook to manage todo items and their state",
      stars: 0
    },
    {
      id: 2,
      course: "JavaScript Fundamentals",
      name: "Array Methods",
      description: "Practice array manipulation methods",
      status: "submitted",
      deadline: "2024-12-15",
      time: "18:00",
      question: "Implement map, filter, and reduce methods on sample data",
      solution: "Sample solution using array methods",
      stars: 3
    },
    {
      id: 3,
      course: "CSS Advanced",
      name: "Grid Layout",
      description: "Create complex layouts using CSS Grid",
      status: "passed",
      deadline: "2024-12-10",
      time: "14:00",
      question: "Build a responsive dashboard layout using CSS Grid",
      solution: "Grid template areas solution",
      stars: 5
    },
    {
      id: 4,
      course: "Node.js Backend",
      name: "REST API",
      description: "Build a RESTful API with Express.js",
      status: "failed",
      deadline: "2024-12-25",
      time: "12:00",
      question: "Create CRUD endpoints for a user management system",
      solution: "Express router and middleware implementation",
      stars: 2
    }
  ];

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        
        // Try to fetch real data from Supabase
        const { data, error } = await supabase
          .from("assignments")
          .select("*")
          .order("deadline", { ascending: true });

        if (error) {
          console.error("Error fetching assignments:", error.message);
          // If error, use dummy data temporarily
          setAssignments(dummyAssignments);
        } else if (data && data.length > 0) {
          // Use real data from database
          setAssignments(data);
        } else {
          // If no data in database, use dummy data
          setAssignments(dummyAssignments);
        }
      } catch (error) {
        console.error("Error in fetchAssignments:", error);
        // Fallback to dummy data
        setAssignments(dummyAssignments);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const handleShowSolution = (solution) => {
    setCurrentSolution(solution);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentSolution("");
    setSubmissionFile(null);
    setSubmissionLink("");
    setSubmissionType("file");
  };

  const handleAddAssignment = async () => {
    if (!newAssignment.course || !newAssignment.name || !newAssignment.deadline) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      // Try to save to database first
      const { data, error } = await supabase
        .from("assignments")
        .insert([{
          ...newAssignment,
          status: "pending",
          created_at: new Date().toISOString(),
          stars: 0
        }])
        .select();

      if (error) {
        console.error("Error adding assignment:", error.message);
        // If database fails, add to local state (dummy data)
        const newAssignmentWithId = {
          ...newAssignment,
          id: Date.now(), // Temporary ID
          status: "pending",
          stars: 0,
          solution: "Solution will be available after submission"
        };
        setAssignments(prev => [...prev, newAssignmentWithId]);
      } else {
        // Successfully saved to database
        setAssignments(prev => [...prev, data[0]]);
      }

      setShowAddModal(false);
      setNewAssignment({
        course: "",
        name: "",
        description: "",
        deadline: "",
        time: "",
        question: "",
        maxStars: 5
      });

    } catch (error) {
      console.error("Error in handleAddAssignment:", error);
      // Fallback: add to local state
      const newAssignmentWithId = {
        ...newAssignment,
        id: Date.now(),
        status: "pending",
        stars: 0,
        solution: "Solution will be available after submission"
      };
      setAssignments(prev => [...prev, newAssignmentWithId]);
      setShowAddModal(false);
    }
  };

  const handleDeleteAssignment = async (id) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      try {
        // Try to delete from database
        const { error } = await supabase
          .from("assignments")
          .delete()
          .eq("id", id);

        if (error) {
          console.error("Error deleting assignment:", error.message);
        }

        // Always update local state
        setAssignments(prev => prev.filter(assignment => assignment.id !== id));

      } catch (error) {
        console.error("Error in handleDeleteAssignment:", error);
        // Fallback: update local state only
        setAssignments(prev => prev.filter(assignment => assignment.id !== id));
      }
    }
  };

  const handleReschedule = async (id) => {
    const newDeadline = prompt("Enter new deadline (YYYY-MM-DD):");
    if (newDeadline) {
      try {
        // Try to update in database
        const { error } = await supabase
          .from("assignments")
          .update({ 
            deadline: newDeadline, 
            status: "pending" 
          })
          .eq("id", id);

        if (error) {
          console.error("Error rescheduling assignment:", error.message);
        }

       
        setAssignments(prev => prev.map(assignment => 
          assignment.id === id 
            ? { ...assignment, deadline: newDeadline, status: "pending" }
            : assignment
        ));

      } catch (error) {
        console.error("Error in handleReschedule:", error);
       
        setAssignments(prev => prev.map(assignment => 
          assignment.id === id 
            ? { ...assignment, deadline: newDeadline, status: "pending" }
            : assignment
        ));
      }
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSubmissionFile(file);
    }
  };

  const handleSubmitAssignment = async (assignmentId) => {
    if (submissionType === "file" && !submissionFile) {
      alert("Please select a file to upload");
      return;
    }

    if (submissionType === "link" && !submissionLink.trim()) {
      alert("Please enter a submission link");
      return;
    }

    try {
      const submissionData = {
        assignmentId,
        type: submissionType,
        file: submissionFile?.name || "",
        link: submissionLink,
        submittedAt: new Date().toISOString(),
        status: "submitted"
      };

      console.log("Submission data:", submissionData);
      
      
      const { error } = await supabase
        .from("assignments")
        .update({ 
          status: "submitted",
          submitted_at: new Date().toISOString()
        })
        .eq("id", assignmentId);

      if (error) {
        console.error("Error updating assignment:", error.message);
      }

      
      setAssignments(prev => prev.map(assignment => 
        assignment.id === assignmentId 
          ? { 
              ...assignment, 
              status: "submitted",
              submitted_at: new Date().toISOString()
            }
          : assignment
      ));

      setSubmissionFile(null);
      setSubmissionLink("");
      closeModal();
      
      alert("Assignment submitted successfully!");

    } catch (error) {
      console.error("Error in handleSubmitAssignment:", error);
      
      setAssignments(prev => prev.map(assignment => 
        assignment.id === assignmentId 
          ? { 
              ...assignment, 
              status: "submitted",
              submitted_at: new Date().toISOString()
            }
          : assignment
      ));
      closeModal();
      alert("Assignment submitted successfully!");
    }
  };

  const handleGradeAssignment = async (assignmentId, stars) => {
    try {
      
      const { error } = await supabase
        .from("assignments")
        .update({ 
          status: "passed",
          stars: stars
        })
        .eq("id", assignmentId);

      if (error) {
        console.error("Error grading assignment:", error.message);
      }

      
      setAssignments(prev => prev.map(assignment => 
        assignment.id === assignmentId 
          ? { ...assignment, status: "passed", stars }
          : assignment
      ));

    } catch (error) {
      console.error("Error in handleGradeAssignment:", error);
     
      setAssignments(prev => prev.map(assignment => 
        assignment.id === assignmentId 
          ? { ...assignment, status: "passed", stars }
          : assignment
      ));
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "passed":
        return <CheckCircle2 size={16} className="status-icon passed" />;
      case "failed":
        return <AlertCircle size={16} className="status-icon failed" />;
      case "submitted":
        return <FileSearch size={16} className="status-icon submitted" />;
      default:
        return <Clock size={16} className="status-icon pending" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "passed": return "#10b981";
      case "failed": return "#ef4444";
      case "submitted": return "#3b82f6";
      default: return "#6b7280";
    }
  };

  const renderStars = (stars, assignmentId, isSubmitted = false) => {
    return (
      <div className="stars-container">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={`star ${i < stars ? "filled" : ""} ${isSubmitted ? "clickable" : ""}`}
            fill={i < stars ? "#fbbf24" : "none"}
            onClick={() => isSubmitted && handleGradeAssignment(assignmentId, i + 1)}
          />
        ))}
      </div>
    );
  };

  const notifications = [
    { id: 1, text: "New assignment posted for React Course", time: "2 hours ago" },
    { id: 2, text: "Assignment deadline approaching: JavaScript Basics", time: "1 day ago" },
  ];

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date();
  };

  return (
    <div className={`assignment-wrapper ${darkMode ? 'dark-mode' : ''}`}>
      
      <header className="assignment-header">
        <div className="header-content">
          <div className="header-left">
            <h1>📚 Assignments</h1>
            <p>Manage and submit your course assignments</p>
          </div>
          <div className="header-controls">
            <button 
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            <div className="notification-container">
              <button 
                className="notification-btn"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={20} />
                <span className="notification-badge">{notifications.length}</span>
              </button>
              
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h4>Notifications</h4>
                    <button onClick={() => setShowNotifications(false)}>
                      <X size={16} />
                    </button>
                  </div>
                  <div className="notification-list">
                    {notifications.map(notification => (
                      <div key={notification.id} className="notification-item">
                        <p>{notification.text}</p>
                        <span className="notification-time">{notification.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button 
              className="add-assignment-btn"
              onClick={() => setShowAddModal(true)}
            >
              <Plus size={20} />
              Add Assignment
            </button>
          </div>
        </div>
      </header>

      
      <div className="assignment-container">
        
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-icon total">
              <BookOpen size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-number">{assignments.length}</div>
              <div className="stat-label">Total Assignments</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pending">
              <Clock size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-number">
                {assignments.filter(a => a.status === "pending").length}
              </div>
              <div className="stat-label">Pending</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon submitted">
              <Send size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-number">
                {assignments.filter(a => a.status === "submitted").length}
              </div>
              <div className="stat-label">Submitted</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completed">
              <CheckCircle2 size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-number">
                {assignments.filter(a => a.status === "passed").length}
              </div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
        </div>

      
        <div className="assignment-table-container">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading assignments...</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="assignment-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Assignment</th>
                    <th>Status</th>
                    <th>Deadline</th>
                    <th>Progress</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => (
                    <tr key={assignment.id} className={`assignment-row ${isOverdue(assignment.deadline) ? 'overdue' : ''}`}>
                      <td>
                        <div className="course-info">
                          <BookOpen size={16} />
                          <span>{assignment.course}</span>
                        </div>
                      </td>
                      <td>
                        <div className="assignment-info">
                          <strong>{assignment.name}</strong>
                          {assignment.description && (
                            <p className="assignment-desc">{assignment.description}</p>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="status-cell">
                          {getStatusIcon(assignment.status)}
                          <span style={{ color: getStatusColor(assignment.status) }}>
                            {assignment.status}
                            {isOverdue(assignment.deadline) && assignment.status === 'pending' && " (Overdue)"}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="deadline-cell">
                          <Calendar size={14} />
                          <span>{assignment.deadline}</span>
                          {assignment.time && (
                            <span className="time">{assignment.time}</span>
                          )}
                          {isOverdue(assignment.deadline) && (
                            <span className="overdue-badge">Overdue</span>
                          )}
                        </div>
                      </td>
                      <td>
                        {assignment.status === "submitted" ? (
                          <div className="grading-section">
                            <span className="grading-label">Grade:</span>
                            {renderStars(assignment.stars || 0, assignment.id, true)}
                          </div>
                        ) : assignment.stars ? (
                          renderStars(assignment.stars)
                        ) : (
                          <div className="progress-bar">
                            <div 
                              className="progress-fill"
                              style={{ 
                                width: assignment.status === "passed" ? "100%" : 
                                       assignment.status === "submitted" ? "50%" : "0%" 
                              }}
                            ></div>
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          {assignment.status === "failed" ? (
                            <button 
                              className="reschedule-btn"
                              onClick={() => handleReschedule(assignment.id)}
                            >
                              <Calendar size={14} />
                              Reschedule
                            </button>
                          ) : assignment.status === "pending" ? (
                            <button 
                              className="submit-btn"
                              onClick={() => handleShowSolution(assignment.question)}
                            >
                              <Upload size={14} />
                              Submit
                            </button>
                          ) : (
                            <button 
                              className="progress-btn"
                              onClick={() => handleShowSolution(assignment.solution)}
                            >
                              <FileSearch size={14} />
                              View
                            </button>
                          )}
                          
                          <button 
                            className="delete-btn"
                            onClick={() => handleDeleteAssignment(assignment.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {assignments.length === 0 && (
                <div className="empty-state">
                  <FileText size={48} />
                  <h3>No Assignments Yet</h3>
                  <p>Get started by adding your first assignment</p>
                  <button 
                    className="add-first-btn"
                    onClick={() => setShowAddModal(true)}
                  >
                    <Plus size={16} />
                    Add Assignment
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Submit Assignment</h3>
              <button className="close-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="assignment-question">
                <h4>Assignment Question:</h4>
                <p>{currentSolution}</p>
              </div>
              
              <div className="submission-section">
                <h4>Submit Your Work</h4>
                <div className="submission-options">
                  <button 
                    className={`submission-option ${submissionType === 'file' ? 'active' : ''}`}
                    onClick={() => setSubmissionType('file')}
                  >
                    <FileText size={20} />
                    File
                  </button>
                  <button 
                    className={`submission-option ${submissionType === 'image' ? 'active' : ''}`}
                    onClick={() => setSubmissionType('image')}
                  >
                    <Image size={20} />
                    Image
                  </button>
                  <button 
                    className={`submission-option ${submissionType === 'link' ? 'active' : ''}`}
                    onClick={() => setSubmissionType('link')}
                  >
                    <Link size={20} />
                    Link
                  </button>
                </div>
                
                {submissionType === 'file' && (
                  <div className="file-upload">
                    <input 
                      type="file" 
                      id="file-upload"
                      onChange={handleFileUpload}
                      accept=".pdf,.doc,.docx,.txt,.zip"
                    />
                    <label htmlFor="file-upload" className="file-upload-label">
                      <Upload size={20} />
                      Choose File
                    </label>
                    {submissionFile && (
                      <div className="file-info">
                        <FileText size={16} />
                        <span>{submissionFile.name}</span>
                      </div>
                    )}
                  </div>
                )}
                
                {submissionType === 'image' && (
                  <div className="file-upload">
                    <input 
                      type="file" 
                      id="image-upload"
                      onChange={handleFileUpload}
                      accept="image/*"
                    />
                    <label htmlFor="image-upload" className="file-upload-label">
                      <Image size={20} />
                      Choose Image
                    </label>
                    {submissionFile && (
                      <div className="file-info">
                        <Image size={16} />
                        <span>{submissionFile.name}</span>
                      </div>
                    )}
                  </div>
                )}
                
                {submissionType === 'link' && (
                  <div className="link-input">
                    <input 
                      type="url" 
                      placeholder="Paste your submission link here..."
                      className="link-field"
                      value={submissionLink}
                      onChange={(e) => setSubmissionLink(e.target.value)}
                    />
                  </div>
                )}
                
                <button 
                  className="submit-assignment-btn"
                  onClick={() => handleSubmitAssignment(assignments.find(a => a.question === currentSolution)?.id)}
                >
                  <Send size={16} />
                  Submit Assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Assignment</h3>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Course Name *</label>
                  <input 
                    type="text" 
                    value={newAssignment.course}
                    onChange={(e) => setNewAssignment({...newAssignment, course: e.target.value})}
                    placeholder="e.g., React Masterclass"
                  />
                </div>
                <div className="form-group">
                  <label>Assignment Name *</label>
                  <input 
                    type="text" 
                    value={newAssignment.name}
                    onChange={(e) => setNewAssignment({...newAssignment, name: e.target.value})}
                    placeholder="e.g., Build a Todo App"
                  />
                </div>
                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea 
                    value={newAssignment.description}
                    onChange={(e) => setNewAssignment({...newAssignment, description: e.target.value})}
                    placeholder="Assignment description and requirements..."
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label>Deadline *</label>
                  <input 
                    type="date" 
                    value={newAssignment.deadline}
                    onChange={(e) => setNewAssignment({...newAssignment, deadline: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input 
                    type="time" 
                    value={newAssignment.time}
                    onChange={(e) => setNewAssignment({...newAssignment, time: e.target.value})}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Assignment Question *</label>
                  <textarea 
                    value={newAssignment.question}
                    onChange={(e) => setNewAssignment({...newAssignment, question: e.target.value})}
                    placeholder="Enter the assignment question..."
                    rows="4"
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button className="save-btn" onClick={handleAddAssignment}>
                  <Plus size={16} />
                  Add Assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignment; */

import React, { useEffect, useState } from "react";
import "../style/Assignment.css";
import {
  Plus,
  Upload,
  FileText,
  Image,
  Video,
  Link,
  Calendar,
  Clock,
  Edit3,
  Trash2,
  Star,
  Send,
  X,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  FileSearch,
  Sun,
  Moon,
  Bell
} from "lucide-react";
import { supabase } from "../supabaseClient";

const Assignment = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentSolution, setCurrentSolution] = useState("");
  const [currentAssignmentId, setCurrentAssignmentId] = useState(null);
  const [submissionType, setSubmissionType] = useState("file");
  const [darkMode, setDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // New assignment form state
  const [newAssignment, setNewAssignment] = useState({
    course: "",
    name: "",
    description: "",
    deadline: "",
    time: "",
    question: "",
    maxStars: 5
  });

  const [submissionFile, setSubmissionFile] = useState(null);
  const [submissionLink, setSubmissionLink] = useState("");

  // Dummy data (already had 4) — kept and added 2 example entries below in examples section
  const dummyAssignments = [
    {
      id: 1,
      course: "React Masterclass",
      name: "Build Todo App",
      description: "Create a responsive todo application with React hooks",
      status: "pending",
      deadline: "2024-12-20",
      time: "23:59",
      question: "Build a todo app with add, delete, and mark complete features",
      solution: "Use useState hook to manage todo items and their state",
      stars: 0
    },
    {
      id: 2,
      course: "JavaScript Fundamentals",
      name: "Array Methods",
      description: "Practice array manipulation methods",
      status: "submitted",
      deadline: "2024-12-15",
      time: "18:00",
      question: "Implement map, filter, and reduce methods on sample data",
      solution: "Sample solution using array methods",
      stars: 3
    },
    {
      id: 3,
      course: "CSS Advanced",
      name: "Grid Layout",
      description: "Create complex layouts using CSS Grid",
      status: "passed",
      deadline: "2024-12-10",
      time: "14:00",
      question: "Build a responsive dashboard layout using CSS Grid",
      solution: "Grid template areas solution",
      stars: 5
    },
    {
      id: 4,
      course: "Node.js Backend",
      name: "REST API",
      description: "Build a RESTful API with Express.js",
      status: "failed",
      deadline: "2024-12-25",
      time: "12:00",
      question: "Create CRUD endpoints for a user management system",
      solution: "Express router and middleware implementation",
      stars: 2
    },
    // Example entry A
    {
      id: 5,
      course: "Data Structures",
      name: "Linked List Project",
      description: "Implement singly and doubly linked lists",
      status: "pending",
      deadline: "2024-11-30",
      time: "23:59",
      question: "Create linked list operations: insert, delete, reverse",
      solution: "Use class-based implementation with tests",
      stars: 0
    },
    // Example entry B
    {
      id: 6,
      course: "Algorithms",
      name: "Sorting Visualizer",
      description: "Visualize common sorting algorithms",
      status: "rescheduled", // already rescheduled example
      deadline: "2025-01-10",
      time: "18:00",
      question: "Create animations for bubble, quick, merge sorts",
      solution: "Use requestAnimationFrame for smooth animations",
      stars: 0
    }
  ];

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);

        const { data, error } = await supabase
          .from("assignments")
          .select("*")
          .order("deadline", { ascending: true });

        if (error) {
          console.error("Error fetching assignments:", error.message);
          setAssignments(dummyAssignments);
        } else if (data && data.length > 0) {
          setAssignments(data);
        } else {
          setAssignments(dummyAssignments);
        }
      } catch (error) {
        console.error("Error in fetchAssignments:", error);
        setAssignments(dummyAssignments);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const handleShowSolution = (assignment, showQuestion = true) => {
    // assignment is the full object
    setCurrentAssignmentId(assignment.id);
    setCurrentSolution(showQuestion ? assignment.question : assignment.solution);
    setSubmissionType("file");
    setSubmissionFile(null);
    setSubmissionLink("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentSolution("");
    setCurrentAssignmentId(null);
    setSubmissionFile(null);
    setSubmissionLink("");
    setSubmissionType("file");
  };

  const handleAddAssignment = async () => {
    if (!newAssignment.course || !newAssignment.name || !newAssignment.deadline) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("assignments")
        .insert([{
          ...newAssignment,
          status: "pending",
          created_at: new Date().toISOString(),
          stars: 0
        }])
        .select();

      if (error) {
        console.error("Error adding assignment:", error.message);
        const newAssignmentWithId = {
          ...newAssignment,
          id: Date.now(),
          status: "pending",
          stars: 0,
          solution: "Solution will be available after submission"
        };
        setAssignments(prev => [...prev, newAssignmentWithId]);
      } else {
        setAssignments(prev => [...prev, data[0]]);
      }

      setShowAddModal(false);
      setNewAssignment({
        course: "",
        name: "",
        description: "",
        deadline: "",
        time: "",
        question: "",
        maxStars: 5
      });
    } catch (error) {
      console.error("Error in handleAddAssignment:", error);
      const newAssignmentWithId = {
        ...newAssignment,
        id: Date.now(),
        status: "pending",
        stars: 0,
        solution: "Solution will be available after submission"
      };
      setAssignments(prev => [...prev, newAssignmentWithId]);
      setShowAddModal(false);
    }
  };

  const handleDeleteAssignment = async (id) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      try {
        const { error } = await supabase
          .from("assignments")
          .delete()
          .eq("id", id);

        if (error) {
          console.error("Error deleting assignment:", error.message);
        }

        setAssignments(prev => prev.filter(assignment => assignment.id !== id));
      } catch (error) {
        console.error("Error in handleDeleteAssignment:", error);
        setAssignments(prev => prev.filter(assignment => assignment.id !== id));
      }
    }
  };

  const handleReschedule = async (id) => {
    // Ask new deadline only if not already rescheduled
    const assignment = assignments.find(a => a.id === id);
    if (!assignment) return;

    if (assignment.status === "rescheduled") {
      alert("This assignment has already been rescheduled once.");
      return;
    }

    const newDeadline = prompt("Enter new deadline (YYYY-MM-DD):");
    if (newDeadline) {
      try {
        const { error } = await supabase
          .from("assignments")
          .update({
            deadline: newDeadline,
            status: "rescheduled",
            rescheduled_at: new Date().toISOString()
          })
          .eq("id", id);

        if (error) {
          console.error("Error rescheduling assignment:", error.message);
        }

        setAssignments(prev => prev.map(assignment =>
          assignment.id === id
            ? { ...assignment, deadline: newDeadline, status: "rescheduled" }
            : assignment
        ));
      } catch (error) {
        console.error("Error in handleReschedule:", error);
        setAssignments(prev => prev.map(assignment =>
          assignment.id === id
            ? { ...assignment, deadline: newDeadline, status: "rescheduled" }
            : assignment
        ));
      }
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSubmissionFile(file);
    }
  };

  const handleSubmitAssignment = async () => {
    const assignmentId = currentAssignmentId;
    if (!assignmentId) {
      alert("No assignment selected");
      return;
    }

    if (submissionType === "file" && !submissionFile) {
      alert("Please select a file to upload");
      return;
    }

    if (submissionType === "link" && !submissionLink.trim()) {
      alert("Please enter a submission link");
      return;
    }

    try {
      const submissionData = {
        assignmentId,
        type: submissionType,
        file: submissionFile?.name || "",
        link: submissionLink,
        submittedAt: new Date().toISOString(),
        status: "submitted"
      };

      console.log("Submission data:", submissionData);

      const { error } = await supabase
        .from("assignments")
        .update({
          status: "submitted",
          submitted_at: new Date().toISOString()
        })
        .eq("id", assignmentId);

      if (error) {
        console.error("Error updating assignment:", error.message);
      }

      setAssignments(prev => prev.map(assignment =>
        assignment.id === assignmentId
          ? {
              ...assignment,
              status: "submitted",
              submitted_at: new Date().toISOString()
            }
          : assignment
      ));

      // clear form
      setSubmissionFile(null);
      setSubmissionLink("");
      closeModal();

      alert("Assignment submitted successfully! The page will refresh.");
      // user asked for a full refresh after submit
      window.location.reload();
    } catch (error) {
      console.error("Error in handleSubmitAssignment:", error);
      setAssignments(prev => prev.map(assignment =>
        assignment.id === assignmentId
          ? {
              ...assignment,
              status: "submitted",
              submitted_at: new Date().toISOString()
            }
          : assignment
      ));
      closeModal();
      alert("Assignment submitted successfully! The page will refresh.");
      window.location.reload();
    }
  };

  const handleGradeAssignment = async (assignmentId, stars) => {
    try {
      const { error } = await supabase
        .from("assignments")
        .update({
          status: "passed",
          stars: stars
        })
        .eq("id", assignmentId);

      if (error) {
        console.error("Error grading assignment:", error.message);
      }

      setAssignments(prev => prev.map(assignment =>
        assignment.id === assignmentId
          ? { ...assignment, status: "passed", stars }
          : assignment
      ));
    } catch (error) {
      console.error("Error in handleGradeAssignment:", error);
      setAssignments(prev => prev.map(assignment =>
        assignment.id === assignmentId
          ? { ...assignment, status: "passed", stars }
          : assignment
      ));
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "passed":
        return <CheckCircle2 size={16} className="status-icon passed" />;
      case "failed":
        return <AlertCircle size={16} className="status-icon failed" />;
      case "submitted":
        return <FileSearch size={16} className="status-icon submitted" />;
      case "rescheduled":
        return <Calendar size={16} className="status-icon rescheduled" />;
      default:
        return <Clock size={16} className="status-icon pending" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "passed": return "#10b981";
      case "failed": return "#ef4444";
      case "submitted": return "#3b82f6";
      case "rescheduled": return "#f59e0b";
      default: return "#6b7280";
    }
  };

  const renderStars = (stars, assignmentId, isSubmitted = false) => {
    return (
      <div className="stars-container">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={`star ${i < stars ? "filled" : ""} ${isSubmitted ? "clickable" : ""}`}
            fill={i < stars ? "#fbbf24" : "none"}
            onClick={() => isSubmitted && handleGradeAssignment(assignmentId, i + 1)}
          />
        ))}
      </div>
    );
  };

  const notifications = [
    { id: 1, text: "New assignment posted for React Course", time: "2 hours ago" },
    { id: 2, text: "Assignment deadline approaching: JavaScript Basics", time: "1 day ago" },
  ];

  const isOverdue = (deadline) => {
    if (!deadline) return false;
    // compare only date part to avoid timezone issues
    const today = new Date();
    const d = new Date(deadline + "T23:59:59");
    return d < today;
  };

  // Render logic for action buttons (ENCAPSULATED)
  const renderActionButtons = (assignment) => {
    // Rules:
    // - passed => no actions
    // - submitted => View only
    // - failed => Reschedule only
    // - rescheduled => show Submit (not Reschedule)
    // - pending:
    //     - if overdue => Reschedule
    //     - else => Submit

    if (assignment.status === "passed") {
      return null;
    }

    if (assignment.status === "submitted") {
      return (
        <div className="action-buttons">
          <button
            className="progress-btn"
            onClick={() => handleShowSolution(assignment, false)}
          >
            <FileSearch size={14} />
            View
          </button>
          <button
            className="delete-btn"
            onClick={() => handleDeleteAssignment(assignment.id)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      );
    }

    if (assignment.status === "failed") {
      return (
        <div className="action-buttons">
          <button
            className="reschedule-btn"
            onClick={() => handleReschedule(assignment.id)}
          >
            <Calendar size={14} />
            Reschedule
          </button>
          <button
            className="delete-btn"
            onClick={() => handleDeleteAssignment(assignment.id)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      );
    }

    if (assignment.status === "rescheduled") {
      // Already rescheduled once — only allow submit
      return (
        <div className="action-buttons">
          <button
            className="submit-btn"
            onClick={() => handleShowSolution(assignment, true)}
          >
            <Upload size={14} />
            Submit
          </button>
          <button
            className="delete-btn"
            onClick={() => handleDeleteAssignment(assignment.id)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      );
    }

    // status === pending
    if (assignment.status === "pending") {
      if (isOverdue(assignment.deadline)) {
        return (
          <div className="action-buttons">
            <button
              className="reschedule-btn"
              onClick={() => handleReschedule(assignment.id)}
            >
              <Calendar size={14} />
              Reschedule
            </button>
            <button
              className="delete-btn"
              onClick={() => handleDeleteAssignment(assignment.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        );
      } else {
        return (
          <div className="action-buttons">
            <button
              className="submit-btn"
              onClick={() => handleShowSolution(assignment, true)}
            >
              <Upload size={14} />
              Submit
            </button>
            <button
              className="delete-btn"
              onClick={() => handleDeleteAssignment(assignment.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        );
      }
    }

    // fallback
    return null;
  };

  return (
    <div className={`assignment-wrapper ${darkMode ? 'dark-mode' : ''}`}>
     
      <header className="assignment-header">
        <div className="header-content">
          <div className="header-left">
            <h1>📚 Assignments</h1>
            <p>Manage and submit your course assignments</p>
          </div>
          <div className="header-controls">
            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
{/*
            <div className="notification-container">
              <button
                className="notification-btn"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={20} />
                <span className="notification-badge">{notifications.length}</span>
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h4>Notifications</h4>
                    <button onClick={() => setShowNotifications(false)}>
                      <X size={16} />
                    </button>
                  </div>
                  <div className="notification-list">
                    {notifications.map(notification => (
                      <div key={notification.id} className="notification-item">
                        <p>{notification.text}</p>
                        <span className="notification-time">{notification.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
*/}
            <button
              className="add-assignment-btn"
              onClick={() => setShowAddModal(true)}
            >
              <Plus size={20} />
              Add Assignment
            </button>
          </div>
        </div>
      </header>

      
      <div className="assignment-container">
       
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-icon total">
              <BookOpen size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-number">{assignments.length}</div>
              <div className="stat-label">Total Assignments</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pending">
              <Clock size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-number">
                {assignments.filter(a => a.status === "pending").length}
              </div>
              <div className="stat-label">Pending</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon submitted">
              <Send size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-number">
                {assignments.filter(a => a.status === "submitted").length}
              </div>
              <div className="stat-label">Submitted</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completed">
              <CheckCircle2 size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-number">
                {assignments.filter(a => a.status === "passed").length}
              </div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
        </div>

        
        <div className="assignment-table-container">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading assignments...</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="assignment-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Assignment</th>
                    <th>Status</th>
                    <th>Deadline</th>
                    <th>Progress</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => (
                    <tr key={assignment.id} className={`assignment-row ${isOverdue(assignment.deadline) ? 'overdue' : ''}`}>
                      <td>
                        <div className="course-info">
                          <BookOpen size={16} />
                          <span>{assignment.course}</span>
                        </div>
                      </td>
                      <td>
                        <div className="assignment-info">
                          <strong>{assignment.name}</strong>
                          {assignment.description && (
                            <p className="assignment-desc">{assignment.description}</p>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="status-cell">
                          {getStatusIcon(assignment.status)}
                          <span style={{ color: getStatusColor(assignment.status) }}>
                            {assignment.status}
                            {isOverdue(assignment.deadline) && assignment.status === 'pending' && " (Overdue)"}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="deadline-cell">
                          <Calendar size={14} />
                          <span>{assignment.deadline}</span>
                          {assignment.time && (
                            <span className="time">{assignment.time}</span>
                          )}
                          {isOverdue(assignment.deadline) && (
                            <span className="overdue-badge">Overdue</span>
                          )}
                        </div>
                      </td>
                      <td>
                        {assignment.status === "submitted" ? (
                          <div className="grading-section">
                            <span className="grading-label">Grade:</span>
                            {renderStars(assignment.stars || 0, assignment.id, true)}
                          </div>
                        ) : assignment.stars ? (
                          renderStars(assignment.stars)
                        ) : (
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{
                                width: assignment.status === "passed" ? "100%" :
                                  assignment.status === "submitted" ? "50%" : "0%"
                              }}
                            ></div>
                          </div>
                        )}
                      </td>
                      <td>
                        {renderActionButtons(assignment)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {assignments.length === 0 && (
                <div className="empty-state">
                  <FileText size={48} />
                  <h3>No Assignments Yet</h3>
                  <p>Get started by adding your first assignment</p>
                  <button
                    className="add-first-btn"
                    onClick={() => setShowAddModal(true)}
                  >
                    <Plus size={16} />
                    Add Assignment
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

     
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Submit Assignment</h3>
              <button className="close-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="assignment-question">
                <h4>Assignment Question:</h4>
                <p>{currentSolution}</p>
              </div>

              <div className="submission-section">
                <h4>Submit Your Work</h4>
                <div className="submission-options">
                  <button
                    className={`submission-option ${submissionType === 'file' ? 'active' : ''}`}
                    onClick={() => setSubmissionType('file')}
                  >
                    <FileText size={20} />
                    File
                  </button>
                  <button
                    className={`submission-option ${submissionType === 'image' ? 'active' : ''}`}
                    onClick={() => setSubmissionType('image')}
                  >
                    <Image size={20} />
                    Image
                  </button>
                  <button
                    className={`submission-option ${submissionType === 'link' ? 'active' : ''}`}
                    onClick={() => setSubmissionType('link')}
                  >
                    <Link size={20} />
                    Link
                  </button>
                </div>

                {submissionType === 'file' && (
                  <div className="file-upload">
                    <input
                      type="file"
                      id="file-upload"
                      onChange={handleFileUpload}
                      accept=".pdf,.doc,.docx,.txt,.zip"
                    />
                    <label htmlFor="file-upload" className="file-upload-label">
                      <Upload size={20} />
                      Choose File
                    </label>
                    {submissionFile && (
                      <div className="file-info">
                        <FileText size={16} />
                        <span>{submissionFile.name}</span>
                      </div>
                    )}
                  </div>
                )}

                {submissionType === 'image' && (
                  <div className="file-upload">
                    <input
                      type="file"
                      id="image-upload"
                      onChange={handleFileUpload}
                      accept="image/*"
                    />
                    <label htmlFor="image-upload" className="file-upload-label">
                      <Image size={20} />
                      Choose Image
                    </label>
                    {submissionFile && (
                      <div className="file-info">
                        <Image size={16} />
                        <span>{submissionFile.name}</span>
                      </div>
                    )}
                  </div>
                )}

                {submissionType === 'link' && (
                  <div className="link-input">
                    <input
                      type="url"
                      placeholder="Paste your submission link here..."
                      className="link-field"
                      value={submissionLink}
                      onChange={(e) => setSubmissionLink(e.target.value)}
                    />
                  </div>
                )}

                <button
                  className="submit-assignment-btn"
                  onClick={handleSubmitAssignment}
                >
                  <Send size={16} />
                  Submit Assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

     
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Assignment</h3>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Course Name *</label>
                  <input
                    type="text"
                    value={newAssignment.course}
                    onChange={(e) => setNewAssignment({ ...newAssignment, course: e.target.value })}
                    placeholder="e.g., React Masterclass"
                  />
                </div>
                <div className="form-group">
                  <label>Assignment Name *</label>
                  <input
                    type="text"
                    value={newAssignment.name}
                    onChange={(e) => setNewAssignment({ ...newAssignment, name: e.target.value })}
                    placeholder="e.g., Build a Todo App"
                  />
                </div>
                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea
                    value={newAssignment.description}
                    onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                    placeholder="Assignment description and requirements..."
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label>Deadline *</label>
                  <input
                    type="date"
                    value={newAssignment.deadline}
                    onChange={(e) => setNewAssignment({ ...newAssignment, deadline: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input
                    type="time"
                    value={newAssignment.time}
                    onChange={(e) => setNewAssignment({ ...newAssignment, time: e.target.value })}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Assignment Question *</label>
                  <textarea
                    value={newAssignment.question}
                    onChange={(e) => setNewAssignment({ ...newAssignment, question: e.target.value })}
                    placeholder="Enter the assignment question..."
                    rows="4"
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button className="save-btn" onClick={handleAddAssignment}>
                  <Plus size={16} />
                  Add Assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignment; 

