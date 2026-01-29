

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "../style/Courses.css";
import CourseDetailModal from "../components/CourseDetailModal";

// Enhanced dummy data with progress details
const dummyCourses = [
  {
    id: 1,
    title: "Complete Web Development Bootcamp",
    description: "Learn HTML, CSS, JavaScript, React, Node.js and more! Build real-world projects and become a full-stack developer.",
    thumbnail_url: "https://via.placeholder.com/400x250/1f2b3a/00c3ff?text=Web+Dev",
    level: "Beginner",
    instructor: "Sarah Johnson",
    duration: "45 hours",
    price: 89.99,
    is_published: true,
    total_lessons: 45,
    total_videos: 38,
    total_assignments: 12,
    completed_lessons: 15,
    completed_videos: 12,
    completed_assignments: 3,
    mentor_info: "Senior Full-Stack Developer with 8+ years experience at Google and Amazon. Specialized in React and Node.js ecosystems.",
    mentor_specialization: "Frontend Development, React, Node.js",
    mentor_experience: "8+ years",
    category: "Development",
    skills_covered: ["HTML5", "CSS3", "JavaScript", "React", "Node.js", "MongoDB"],
    completion_percentage: 33
  },
  {
    id: 2,
    title: "Advanced JavaScript Patterns",
    description: "Master advanced JavaScript concepts, design patterns, and modern ES6+ features for professional development.",
    thumbnail_url: "https://via.placeholder.com/400x250/2a3f54/00f2ff?text=JavaScript",
    level: "Advanced",
    instructor: "Mike Chen",
    duration: "28 hours",
    price: 0,
    is_published: true,
    total_lessons: 32,
    total_videos: 25,
    total_assignments: 8,
    completed_lessons: 0,
    completed_videos: 0,
    completed_assignments: 0,
    mentor_info: "JavaScript Architect and Tech Lead with 10+ years in enterprise applications. Author of 'Modern JS Patterns'.",
    mentor_specialization: "JavaScript Architecture, Design Patterns, Performance",
    mentor_experience: "10+ years",
    category: "Development",
    skills_covered: ["ES6+", "Design Patterns", "Performance", "Testing", "Architecture"],
    completion_percentage: 0
  },
  {
    id: 3,
    title: "Python for Data Science",
    description: "Learn Python, Pandas, NumPy, and Machine Learning fundamentals for data analysis and visualization.",
    thumbnail_url: "https://via.placeholder.com/400x250/1f2b3a/10b981?text=Data+Science",
    level: "Intermediate",
    instructor: "Dr. Emily Rodriguez",
    duration: "36 hours",
    price: 129.99,
    is_published: true,
    total_lessons: 38,
    total_videos: 30,
    total_assignments: 10,
    completed_lessons: 38,
    completed_videos: 30,
    completed_assignments: 10,
    mentor_info: "Data Scientist and AI Researcher with PhD in Computer Science. Former Data Science Lead at Netflix.",
    mentor_specialization: "Machine Learning, Data Analysis, Python",
    mentor_experience: "6+ years",
    category: "Data Science",
    skills_covered: ["Python", "Pandas", "NumPy", "Matplotlib", "Scikit-learn"],
    completion_percentage: 100
  },
  {
    id: 4,
    title: "Mobile App Development with React Native",
    description: "Build cross-platform mobile applications using React Native and modern development tools.",
    thumbnail_url: "https://via.placeholder.com/400x250/2a3f54/f59e0b?text=Mobile+Dev",
    level: "Intermediate",
    instructor: "Alex Thompson",
    duration: "40 hours",
    price: 99.99,
    is_published: true,
    total_lessons: 42,
    total_videos: 35,
    total_assignments: 14,
    completed_lessons: 25,
    completed_videos: 20,
    completed_assignments: 8,
    mentor_info: "Mobile Development Expert with 7 years experience. Created 50+ apps in App Store and Play Store.",
    mentor_specialization: "React Native, iOS, Android, Cross-platform",
    mentor_experience: "7+ years",
    category: "Mobile Development",
    skills_covered: ["React Native", "Redux", "Firebase", "APIs", "Deployment"],
    completion_percentage: 60
  }
];

function Courses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null); // { course, type }
  const [enrollingCourse, setEnrollingCourse] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const parsePercent = (value) => {
    if (typeof value === "number" && Number.isFinite(value)) return Math.max(0, Math.min(100, value));
    if (typeof value === "string") {
      const n = parseFloat(value.replace("%", ""));
      if (Number.isFinite(n)) return Math.max(0, Math.min(100, n));
    }
    return 0;
  };

  useEffect(() => {
    fetchCourses();
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDarkMode);
    document.body.className = isDarkMode ? 'dark-theme' : 'light-theme';
  }, []);

  const toggleTheme = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode);
    document.body.className = newDarkMode ? 'dark-theme' : 'light-theme';
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const baseCourses = data && data.length > 0 ? data : dummyCourses;

      const normalizedCourses = baseCourses.map((c) => ({
        ...c,
        completion_percentage: parsePercent(c.completion_percentage ?? c.completion),
        total_lessons: c.total_lessons ?? 0,
        total_videos: c.total_videos ?? 0,
        total_assignments: c.total_assignments ?? 0,
        completed_lessons: c.completed_lessons ?? 0,
        completed_videos: c.completed_videos ?? 0,
        completed_assignments: c.completed_assignments ?? 0,
        skills_covered: c.skills_covered ?? [],
      }));

      if (!user) {
        setCourses(normalizedCourses);
        return;
      }

      const { data: enrollments, error: enrollError } = await supabase
        .from("enrollments")
        .select("*")
        .eq("user_id", user.id);

      if (enrollError) {
        console.error("Error fetching enrollments:", enrollError);
        setCourses(normalizedCourses);
        return;
      }

      const enrollmentByCourseId = new Map(
        (enrollments || []).map((e) => [
          String(e.course_id ?? e.courseId ?? e.courses_id ?? e.course),
          e,
        ])
      );

      const merged = normalizedCourses.map((course) => {
        const enrollment = enrollmentByCourseId.get(String(course.id));
        if (!enrollment) {
          return {
            ...course,
            enrolled: false,
          };
        }

        const progress = parsePercent(
          enrollment.progress ?? enrollment.completion_percentage ?? enrollment.completion
        );

        return {
          ...course,
          enrolled: true,
          completion_percentage: progress,
          completed_lessons: enrollment.completed_lessons ?? course.completed_lessons ?? 0,
          completed_videos: enrollment.completed_videos ?? course.completed_videos ?? 0,
          completed_assignments: enrollment.completed_assignments ?? course.completed_assignments ?? 0,
        };
      });

      setCourses(merged);
    } catch (error) {
      console.error("Error fetching courses:", error);
      setCourses(dummyCourses);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = (course) => {
    // If already enrolled (either by flag or progress), show progress details
    if (course.enrolled || course.completion_percentage > 0) {
      // Show progress details for enrolled courses
      setSelectedCourse(course);
      setShowProgressModal(true);
    } else {
      // Show payment for new courses
      if (course.price === 0) {
        // Free course - enroll directly
        handleFreeEnroll(course);
      } else {
        setEnrollingCourse(course);
        setShowPaymentModal(true);
      }
    }
  };

  const handleFreeEnroll = async (course) => {
    try {
      const { data: { user }, } = await supabase.auth.getUser();
      if (!user) {
        alert("Please sign in to enroll.");
        navigate("/institute");
        return;
      }

      const { error } = await supabase
        .from("enrollments")
        .insert([{ user_id: user.id, course_id: course.id }]);

      if (error) throw error;

      setNotifications([...notifications, { id: Date.now(), message: `✅ Successfully enrolled in ${course.title}!`, type: "success" }]);
      setTimeout(() => {
        fetchCourses();
        setNotifications([]);
      }, 2000);
    } catch (error) {
      console.error("Error enrolling in free course:", error);
      alert("❌ Failed to enroll: " + (error.message || "Please try again"));
    }
  };

  const handlePayment = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please sign in to enroll.");
      navigate("/institute");
      return;
    }

    setLoading(true);

    try {
      const courseId = enrollingCourse?.id;
      if (!courseId) return;

      const payload = {
        user_id: user.id,
        course_id: courseId,
        progress: 0,
        completed_lessons: 0,
        completed_videos: 0,
        completed_assignments: 0,
      };

      const { error } = await supabase
        .from("enrollments")
        .upsert(payload, { onConflict: "user_id,course_id" });

      if (error) {
        console.error("Enrollment upsert failed:", error);
        alert("Enrollment failed. Please try again.");
        return;
      }

      const newNotification = {
        id: Date.now(),
        type: 'success',
        message: `Successfully enrolled in ${enrollingCourse.title}`,
        timestamp: new Date()
      };
      setNotifications(prev => [newNotification, ...prev.slice(0, 4)]);

      setCourses((prev) =>
        prev.map((course) =>
          course.id === courseId
            ? {
                ...course,
                enrolled: true,
                completion_percentage: course.completion_percentage ?? 0,
                completed_lessons: course.completed_lessons ?? 0,
                completed_videos: course.completed_videos ?? 0,
                completed_assignments: course.completed_assignments ?? 0,
              }
            : course
        )
      );

      setShowPaymentModal(false);
      setEnrollingCourse(null);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = filter === "All" 
    ? courses 
    : filter === "Free"
    ? courses.filter(course => !course.price || course.price === 0)
    : filter === "Paid"
    ? courses.filter(course => course.price && course.price > 0)
    : filter === "Enrolled"
    ? courses.filter(course => course.enrolled || course.completion_percentage > 0)
    : courses.filter((course) => course.level === filter);

  const enrolledCourses = courses.filter(course => course.enrolled || course.completion_percentage > 0);
  const freeCourses = courses.filter(course => !course.price || course.price === 0);
  const paidCourses = courses.filter(course => course.price && course.price > 0);

  return (
    <div className={`courses-container ${darkMode ? 'dark-theme' : 'light-theme'}`}>
      
      <div className="courses-header">
        <div className="header-left">
          <h1>Featured Courses</h1>
          <div className="course-stats">
            <button 
              className="stat-btn"
              onClick={() => setFilter("All")}
            >
              {courses.length} Total Courses
            </button>
            <button 
              className="stat-btn"
              onClick={() => setFilter("Free")}
            >
              {freeCourses.length} Free
            </button>
            <button 
              className="stat-btn"
              onClick={() => setFilter("Paid")}
            >
              {paidCourses.length} Paid
            </button>
            <button 
              className="stat-btn"
              onClick={() => setFilter("Enrolled")}
            >
              {enrolledCourses.length} Enrolled
            </button>
          </div>
        </div>
        
        <div className="header-right">
          <div className="theme-toggle" onClick={toggleTheme}>
            {darkMode ? '☀️' : '🌙'}
          </div>
          
          <div className="notification-wrapper">
            <button 
              className="notification-btn"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              🔔
              {notifications.length > 0 && (
                <span className="notification-badge">{notifications.length}</span>
              )}
            </button>
            
            {showNotifications && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <h3>Notifications</h3>
                  <button onClick={() => setNotifications([])}>Clear All</button>
                </div>
                <div className="notification-list">
                  {notifications.length > 0 ? (
                    notifications.map(notification => (
                      <div key={notification.id} className={`notification-item ${notification.type}`}>
                        <p>{notification.message}</p>
                        <span>{notification.timestamp.toLocaleTimeString()}</span>
                      </div>
                    ))
                  ) : (
                    <p className="no-notifications">No notifications</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="filter-section">
            <label>Filter by:</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="All">All</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Free">Free</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
        </div>
      </div>

      
      {enrolledCourses.length > 0 && (
        <div className="progress-section">
          <h2>Continue Learning</h2>
          <div className="progress-courses">
            {enrolledCourses.map(course => (
              <div key={course.id} className="progress-card" onClick={() => handleEnroll(course)}>
                <div className="progress-card-header">
                  <h3>{course.title}</h3>
                  <span className="progress-percentage">{course.completion_percentage}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${course.completion_percentage}%` }}
                  ></div>
                </div>
                <div className="progress-details">
                  <div className="progress-item">
                    <span>Lessons:</span>
                    <span>{course.completed_lessons}/{course.total_lessons}</span>
                  </div>
                  <div className="progress-item">
                    <span>Videos:</span>
                    <span>{course.completed_videos}/{course.total_videos}</span>
                  </div>
                  <div className="progress-item">
                    <span>Assignments:</span>
                    <span>{course.completed_assignments}/{course.total_assignments}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      
      {loading ? (
        <div className="loading">Loading courses...</div>
      ) : (
        <div className="courses-grid">
          {filteredCourses.map((course) => (
            <div key={course.id} className="course-card">
              <div className="course-image-wrapper">
                <img
                  src={course.thumbnail_url}
                  alt={course.title}
                  className="course-image"
                />
                <span className="course-level-badge">{course.level}</span>
                {course.completion_percentage > 0 && (
                  <div className="completion-badge">
                    {course.completion_percentage}% Complete
                  </div>
                )}
              </div>

              <div className="course-content">
                <h2 className="course-title">{course.title}</h2>
                <p className="course-description">{course.description}</p>

                
                <div className="mentor-section">
                  <h4>About Mentor</h4>
                  <div className="mentor-details">
                    <strong>{course.instructor}</strong>
                    <p>{course.mentor_info}</p>
                    <div className="mentor-specs">
                      <span>Specialization: {course.mentor_specialization}</span>
                      <span>Experience: {course.mentor_experience}</span>
                    </div>
                  </div>
                </div>

                <div className="course-stats-grid">
                  <div className="stat-item" onClick={() => setSelectedDetail({ course, type: 'lessons' })}>
                    <span className="stat-icon icon-circle">📚</span>
                    <div>
                      <strong>{course.total_lessons}</strong>
                      <span>Lessons</span>
                    </div>
                  </div>
                  <div className="stat-item" onClick={() => setSelectedDetail({ course, type: 'videos' })}>
                    <span className="stat-icon icon-circle">🎥</span>
                    <div>
                      <strong>{course.total_videos}</strong>
                      <span>Videos</span>
                    </div>
                  </div>
                  <div className="stat-item" onClick={() => setSelectedDetail({ course, type: 'assignments' })}>
                    <span className="stat-icon icon-circle">📝</span>
                    <div>
                      <strong>{course.total_assignments}</strong>
                      <span>Assignments</span>
                    </div>
                  </div>
                  <div className="stat-item">
                    <span className="stat-icon">⏱️</span>
                    <div>
                      <strong>{course.duration}</strong>
                      <span>Duration</span>
                    </div>
                  </div>
                </div>

               
                <div className="skills-section">
                  <h4>Skills You'll Learn</h4>
                  <div className="skills-list">
                    {course.skills_covered?.map((skill, index) => (
                      <span key={index} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>

                <div className="course-footer">
                  {course.price && course.price > 0 ? (
                    <span className="course-price">${course.price}</span>
                  ) : (
                    <span className="course-price free">Free</span>
                  )}
                  <button 
                    className={`enroll-btn ${(course.enrolled || course.completion_percentage > 0) ? 'continue-btn' : ''}`}
                    onClick={() => handleEnroll(course)}
                  >
                    {(course.enrolled || course.completion_percentage > 0) ? 'Continue Learning' : 'Enroll Now'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredCourses.length === 0 && (
        <div className="no-courses">
          <p>No courses found matching your criteria.</p>
        </div>
      )}

      
      {showProgressModal && selectedCourse && (
        <div className="modal-overlay">
          <div className="progress-modal">
            <div className="modal-header">
              <h2>Your Progress: {selectedCourse.title}</h2>
              <button 
                className="close-btn"
                onClick={() => setShowProgressModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="progress-overview">
                <div className="progress-circle">
                  <div className="circle-bg">
                    <div 
                      className="circle-progress"
                      style={{ transform: `rotate(${selectedCourse.completion_percentage * 3.6}deg)` }}
                    ></div>
                    <div className="circle-text">
                      <span>{selectedCourse.completion_percentage}%</span>
                      <small>Complete</small>
                    </div>
                  </div>
                </div>
                
                <div className="progress-breakdown">
                  <h3>Learning Progress</h3>
                  <div className="breakdown-item">
                    <span>Lessons Completed</span>
                    <span>{selectedCourse.completed_lessons}/{selectedCourse.total_lessons}</span>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill"
                        style={{ width: `${selectedCourse.total_lessons > 0 ? (selectedCourse.completed_lessons / selectedCourse.total_lessons) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="breakdown-item">
                    <span>Videos Watched</span>
                    <span>{selectedCourse.completed_videos}/{selectedCourse.total_videos}</span>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill"
                        style={{ width: `${selectedCourse.total_videos > 0 ? (selectedCourse.completed_videos / selectedCourse.total_videos) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="breakdown-item">
                    <span>Assignments Submitted</span>
                    <span>{selectedCourse.completed_assignments}/{selectedCourse.total_assignments}</span>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill"
                        style={{ width: `${selectedCourse.total_assignments > 0 ? (selectedCourse.completed_assignments / selectedCourse.total_assignments) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mentor-detail-section">
                <h3>About Your Mentor</h3>
                <div className="mentor-card">
                  <div className="mentor-avatar">
                    {selectedCourse.instructor?.charAt(0)}
                  </div>
                  <div className="mentor-info">
                    <h4>{selectedCourse.instructor}</h4>
                    <p>{selectedCourse.mentor_info}</p>
                    <div className="mentor-stats">
                      <span>Specialization: {selectedCourse.mentor_specialization}</span>
                      <span>Experience: {selectedCourse.mentor_experience}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  className="continue-learning-btn"
                  onClick={() => {
                    setShowProgressModal(false);
                    // Navigate to course content
                  }}
                >
                  Continue Learning
                </button>
                <button 
                  className="close-progress-btn"
                  onClick={() => setShowProgressModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && enrollingCourse && (
        <div className="modal-overlay">
          <div className="payment-modal">
            <div className="modal-header">
              <h2>Enroll in {enrollingCourse.title}</h2>
              <button 
                className="close-btn"
                onClick={() => setShowPaymentModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="course-summary">
                <h3>Course Summary</h3>
                <p>{enrollingCourse.description}</p>
                <div className="summary-details">
                  <div>
                    <strong>Mentor:</strong> {enrollingCourse.instructor}
                  </div>
                  <div>
                    <strong>Experience:</strong> {enrollingCourse.mentor_experience}
                  </div>
                  <div>
                    <strong>Specialization:</strong> {enrollingCourse.mentor_specialization}
                  </div>
                  <div>
                    <strong>Level:</strong> {enrollingCourse.level}
                  </div>
                  <div>
                    <strong>Duration:</strong> {enrollingCourse.duration}
                  </div>
                  <div>
                    <strong>Lessons:</strong> {enrollingCourse.total_lessons}
                  </div>
                  <div>
                    <strong>Videos:</strong> {enrollingCourse.total_videos}
                  </div>
                  <div>
                    <strong>Assignments:</strong> {enrollingCourse.total_assignments}
                  </div>
                </div>
                <div className="total-price">
                  Total: {enrollingCourse.price > 0 ? `$${enrollingCourse.price}` : 'Free'}
                </div>
              </div>

              {enrollingCourse.price > 0 && (
                <div className="payment-methods">
                  <h3>Select Payment Method</h3>
                  <div className="payment-options">
                    <label className="payment-option">
                      <input
                        type="radio"
                        value="card"
                        checked={paymentMethod === "card"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span>Credit/Debit Card</span>
                    </label>
                    
                    <label className="payment-option">
                      <input
                        type="radio"
                        value="paypal"
                        checked={paymentMethod === "paypal"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span>PayPal</span>
                    </label>
                    
                    <label className="payment-option">
                      <input
                        type="radio"
                        value="bitcoin"
                        checked={paymentMethod === "bitcoin"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span>Bitcoin</span>
                    </label>
                    
                    <label className="payment-option">
                      <input
                        type="radio"
                        value="ethereum"
                        checked={paymentMethod === "ethereum"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span>Ethereum</span>
                    </label>
                  </div>

                  <div className="payment-form">
                    {paymentMethod === "card" && (
                      <div className="card-form">
                        <input type="text" placeholder="Card Number" />
                        <input type="text" placeholder="MM/YY" />
                        <input type="text" placeholder="CVC" />
                        <input type="text" placeholder="Cardholder Name" />
                      </div>
                    )}
                    
                    {paymentMethod === "bitcoin" && (
                      <div className="crypto-payment">
                        <p>Send exactly 0.0015 BTC to:</p>
                        <code>1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa</code>
                        <p>Payment will be confirmed in 2-3 minutes.</p>
                      </div>
                    )}
                    
                    {paymentMethod === "ethereum" && (
                      <div className="crypto-payment">
                        <p>Send exactly 0.025 ETH to:</p>
                        <code>0x742d35Cc6634C0532925a3b8Df89A5F0f6A6C8D7</code>
                        <p>Payment will be confirmed in 2-3 minutes.</p>
                      </div>
                    )}
                    
                    {paymentMethod === "paypal" && (
                      <div className="paypal-payment">
                        <p>You will be redirected to PayPal to complete your payment.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button 
                  className="cancel-btn"
                  onClick={() => setShowPaymentModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="confirm-payment-btn"
                  onClick={handlePayment}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : enrollingCourse.price > 0 ? 'Complete Payment' : 'Enroll for Free'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedDetail && (
        <CourseDetailModal
          detail={selectedDetail}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </div>
  );
}

export default Courses; 
