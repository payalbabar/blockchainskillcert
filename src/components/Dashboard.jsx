


/*
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../style/Dashboard.css';
import { Users, BookOpen, FileText, Award, TrendingUp, X, Bell, Sun, Moon, User, CreditCard, Clock, BarChart3 } from 'lucide-react';
import { supabase } from '../supabaseClient';

const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        // Get current authenticated user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
          // Use dummy data if no user logged in
          setDummyData();
          return;
        }

        // Fetch user profile from database
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileError) {
          console.error('Error fetching profile:', profileError);
          setDummyData();
        } else {
          // Transform database profile to match our structure
          setUserData({
            name: profile.full_name || user.user_metadata?.full_name || "Student",
            email: user.email,
            studentId: profile.student_id || "Not Assigned",
            institute: profile.institute || "SkillCert Academy",
            enrollment: profile.enrollment_date || "Not Specified",
            location: profile.location || "Not Specified",
            avatar: profile.avatar_url || "👨‍🎓",
            role: profile.role || "Student"
          });
        }

        // Fetch user stats from database
        const { data: userStats, error: statsError } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (statsError) {
          console.error('Error fetching stats:', statsError);
          setDummyStats();
        } else {
          // Transform database stats to match our structure
          setStats({
            courses: userStats.courses_count || 0,
            assignments: userStats.assignments_count || 0,
            certificates: userStats.certificates_count || 0,
            progress: userStats.progress_percentage || 0,
            gpa: userStats.gpa || 0.0,
            learningCurve: userStats.learning_curve || [65, 72, 68, 75, 82, 78, 85, 88, 92],
            recentQuizzes: userStats.recent_quizzes || [
              { name: "React Basics - Quiz 01", score: 87, color: "#10b981" },
              { name: "JavaScript - Quiz 02", score: 92, color: "#3b82f6" },
              { name: "CSS Advanced - Quiz 01", score: 78, color: "#f59e0b" },
              { name: "HTML5 - Quiz 03", score: 95, color: "#8b5cf6" }
            ],
            totalQuestions: userStats.total_questions || 0,
            totalAnswers: userStats.total_answers || 0,
            solvedQueries: userStats.solved_queries || 0,
            yourAverage: userStats.your_average || 0
          });
        }

      } catch (error) {
        console.error('Error in fetchUserData:', error);
        setDummyData();
      } finally {
        setLoading(false);
      }
    };

    const setDummyData = () => {
      setUserData({
        name: "Demo Student",
        email: "demo@skillcert.com",
        studentId: "SC-DEMO",
        institute: "SkillCert Academy",
        enrollment: "October 2025",
        location: "Newyork, USA",
        avatar: "👨‍🎓",
        role: "Computer Science Student"
      });

      setDummyStats();
    };

    const setDummyStats = () => {
      setStats({
        courses: 6,
        assignments: 5,
        certificates: 3,
        progress: 67,
        gpa: 3.8,
        learningCurve: [65, 72, 68, 75, 82, 78, 85, 88, 92],
        recentQuizzes: [
          { name: "React Basics - Quiz 01", score: 87, color: "#10b981" },
          { name: "JavaScript - Quiz 02", score: 92, color: "#3b82f6" },
          { name: "CSS Advanced - Quiz 01", score: 78, color: "#f59e0b" },
          { name: "HTML5 - Quiz 03", score: 95, color: "#8b5cf6" }
        ],
        totalQuestions: 15980,
        totalAnswers: 4324,
        solvedQueries: 80,
        yourAverage: 70
      });
    };

    fetchUserData();
  }, []);

  // Dummy academic data for profile popup
  const academicData = {
    purchasedCourses: [
      { name: "React Masterclass", price: "$99", date: "Jan 2024" },
      { name: "Advanced JavaScript", price: "$79", date: "Feb 2024" },
      { name: "UI/UX Design", price: "$89", date: "Mar 2024" },
      { name: "Node.js Backend", price: "$109", date: "Apr 2024" }
    ],
    totalPurchaseAmount: "$376",
    classesAttempted: 42,
    completionRate: "78%",
    averageScore: "85%",
    nfts: [
      {
        id: "nft-1",
        name: "Web Development Master",
        image_url: "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
        description: "Completed Advanced Web Development Course",
        mint_date: new Date().toISOString(),
      },
      {
        id: "nft-2",
        name: "React Expert",
        image_url: "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
        description: "Mastered React Framework",
        mint_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "nft-3",
        name: "JavaScript Ninja",
        image_url: "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
        description: "Advanced JavaScript Certification",
        mint_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ]
  };

  const navigate = useNavigate();

  const handleNavigation = (page) => {
    // SPA navigation using react-router to avoid full page reloads
    navigate(page);
    closeAllPopups();
  };

  const closeAllPopups = () => {
    setShowNotifications(false);
    setShowProfile(false);
  };

  const notifications = [
    { id: 1, text: "New assignment posted for React Course", time: "2 hours ago", unread: true },
    { id: 2, text: "Quiz results published for JavaScript", time: "5 hours ago", unread: true },
    { id: 3, text: "Certificate available for download", time: "1 day ago", unread: false },
    { id: 4, text: "New course added: Advanced TypeScript", time: "2 days ago", unread: false },
  ];

  if (loading) {
    return <div className="loading-screen">Loading Dashboard...</div>;
  }

  return (
    <>
      <div className={`dashboard ${darkMode ? 'dark-mode' : ''}`}>
       
        <header className="dashboard-header">
          <div className="header-content">
            <div className="welcome-section">
              <h1>Welcome, {userData?.name || 'Student'}</h1>
              <p>You have learned {stats?.progress || 0}% of your course</p>
              <p className="motivation-text">Keep it up and improve your grades to get scholarship</p>
            </div>
            
            <div className="header-controls">
             
              <button 
                className="theme-toggle"
                onClick={() => setDarkMode(!darkMode)}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>

            
              <div className="notification-container">
                <button 
                  className="notification-btn"
                  onClick={() => setShowNotifications(!showNotifications)}
                  aria-label="View notifications"
                >
                  <Bell size={20} />
                  <span className="notification-badge">3</span>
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
                        <div key={notification.id} className={`notification-item ${notification.unread ? 'unread' : ''}`}>
                          <p>{notification.text}</p>
                          <span className="notification-time">{notification.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button 
                className="profile-btn"
                onClick={() => setShowProfile(!showProfile)}
                aria-label="View profile"
              >
                <User size={20} />
              </button>
            </div>
          </div>
        </header>

       
        {showProfile && (
          <div className="profile-popup-overlay" onClick={closeAllPopups}>
            <div className="profile-popup-content" onClick={(e) => e.stopPropagation()}>
              <div className="profile-popup-header">
                <h3>Academic Profile</h3>
                <button className="close-btn" onClick={closeAllPopups}>
                  <X size={24} />
                </button>
              </div>
              <div className="profile-popup-body">
                <div className="profile-avatar-section">
                  <div className="avatar-container">
                    <span className="avatar">{userData?.avatar || '👨‍🎓'}</span>
                    <div className="online-indicator"></div>
                  </div>
                </div>
                <div className="profile-info">
                  <h2>{userData?.name || 'Demo Student'}</h2>
                  <p className="profile-subtitle">
                    {userData?.studentId || 'Demo User'} • {userData?.role || 'Active Student'}
                  </p>
                  
                 
                  <div className="academic-stats">
                    <div className="academic-stat">
                      <div className="stat-icon"><CreditCard size={20} /></div>
                      <div className="stat-info">
                        <div className="stat-value">{academicData.totalPurchaseAmount}</div>
                        <div className="stat-label">Total Spent</div>
                      </div>
                    </div>
                    <div className="academic-stat">
                      <div className="stat-icon"><Clock size={20} /></div>
                      <div className="stat-info">
                        <div className="stat-value">{academicData.classesAttempted}</div>
                        <div className="stat-label">Classes Attempted</div>
                      </div>
                    </div>
                    <div className="academic-stat">
                      <div className="stat-icon"><BarChart3 size={20} /></div>
                      <div className="stat-info">
                        <div className="stat-value">{academicData.completionRate}</div>
                        <div className="stat-label">Completion Rate</div>
                      </div>
                    </div>
                    <div className="academic-stat">
                      <div className="stat-icon"><TrendingUp size={20} /></div>
                      <div className="stat-info">
                        <div className="stat-value">{academicData.averageScore}</div>
                        <div className="stat-label">Average Score</div>
                      </div>
                    </div>
                  </div>

                 
                  <div className="purchased-courses">
                    <div className="section-header">
                      <BookOpen size={20} />
                      <span>Purchased Courses</span>
                    </div>
                    <div className="courses-list">
                      {academicData.purchasedCourses.map((course, index) => (
                        <div key={index} className="course-item">
                          <div className="course-info">
                            <div className="course-name">{course.name}</div>
                            <div className="course-price">{course.price}</div>
                          </div>
                          <div className="course-date">{course.date}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                
                  <div className="nft-collection">
                    <div className="section-header">
                      <Award size={20} />
                      <span>NFT Collection ({academicData.nfts.length})</span>
                    </div>
                    <div className="nft-grid">
                      {academicData.nfts.map(nft => (
                        <div key={nft.id} className="nft-item">
                          <img
                            src={nft.image_url}
                            alt={nft.name}
                            className="nft-image"
                            onError={(e) => e.target.src = 'https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP'}
                          />
                          <div className="nft-info">
                            <p className="nft-name">{nft.name}</p>
                            <p className="nft-description">{nft.description}</p>
                            <p className="nft-date">
                              {new Date(nft.mint_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <main className="main-grid">
       
          <section className="profile-card">
            <div className="profile-avatar-section">
              <div className="avatar-container">
                <span className="avatar">{userData?.avatar || '👨‍🎓'}</span>
                <div className="online-indicator"></div>
              </div>
            </div>
            <div className="profile-info">
              <h2>{userData?.name || 'Demo Student'}</h2>
              <p className="profile-subtitle">
                {userData?.studentId || 'Demo User'} • {userData?.role || 'Active Student'}
              </p>
              
            
              <div className="personal-info">
                <div className="info-header">
                  <Users size={20} />
                  <span>Personal Information</span>
                </div>
                <div className="info-details">
                  <div className="info-row">
                    <span className="info-label">Email:</span>
                    <span className="info-value">{userData?.email || 'N/A'}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Student ID:</span>
                    <span className="info-value">{userData?.studentId || 'N/A'}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Institute:</span>
                    <span className="info-value">{userData?.institute || 'N/A'}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Enrollment:</span>
                    <span className="info-value">{userData?.enrollment || 'N/A'}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Location:</span>
                    <span className="info-value">{userData?.location || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          
          <div className="right-section">
           
            <section className="learning-curve">
              <h3>Learning Progress</h3>
              <div className="curve-chart">
                {(stats?.learningCurve || [65, 72, 68, 75, 82, 78, 85, 88, 92]).map((height, i) => (
                  <div key={i} className="bar-container">
                    <div 
                      className="bar" 
                      style={{ height: `${height}%` }}
                    ></div>
                    <div className="bar-label">
                      {['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8', 'Week 9'][i]}
                    </div>
                    <div className="bar-value">{height}%</div>
                  </div>
                ))}
              </div>
            </section>

           
            <div className="nav-buttons">
              <button
                className="nav-btn courses-btn"
                onClick={() => handleNavigation('/courses')}
                aria-label="View Courses"
              >
                <BookOpen size={32} />
                <div>Courses</div>
                <div className="btn-number">{stats?.courses || 0}</div>
                <div className="btn-subtext">Active Courses</div>
              </button>

              <button
                className="nav-btn assignments-btn"
                onClick={() => handleNavigation('/assignment')}
                aria-label="View Assignments"
              >
                <FileText size={32} />
                <div>Assignments</div>
                <div className="btn-number">{stats?.assignments || 0}</div>
                <div className="btn-subtext">Pending Tasks</div>
              </button>


              <button
                className="nav-btn certificates-btn"
                onClick={() => handleNavigation('/certificate')}
                aria-label="View Certificates"
              >
                <Award size={32} />
                <div>Certificates</div>
                <div className="btn-number">{stats?.certificates || 0}</div>
                <div className="btn-subtext">Earned</div>
              </button>
            </div> 

           
            <section className="performance-card">
              <div className="performance-header">
                <TrendingUp size={24} />
                <h3>Performance Overview</h3>
              </div>
              <div className="performance-stats">
                <div className="stat-card gpa-card">
                  <div className="stat-label">Overall GPA</div>
                  <div className="stat-number">{stats?.gpa || '0.0'}</div>
                  <div className="stars">⭐⭐⭐⭐</div>
                </div>
                <div className="stat-card progress-card">
                  <div className="stat-label">Progress</div>
                  <div className="stat-number">{stats?.progress || 0}%</div>
                  <div className="stat-subtext">Complete</div>
                </div>
              </div>
            </section>

           
            <section className="recent-quizzes">
              <div className="quizzes-header">
                <h3>Recent Quiz Results</h3>
                <span className="view-more">View More →</span>
              </div>
              {(stats?.recentQuizzes || []).map((quiz, index) => (
                <div key={index} className="quiz-item">
                  <div className="quiz-header">
                    <span>{quiz.name}</span>
                    <span className="quiz-score" style={{ color: quiz.color }}>{quiz.score}%</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ 
                        width: `${quiz.score}%`, 
                        backgroundColor: quiz.color 
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </section>

           
            <div className="stats-grid">
              <div className="stat-card questions-card">
                <div className="stat-icon">📊</div>
                <div className="stat-number">{stats?.totalQuestions?.toLocaleString() || 0}</div>
                <div className="stat-label">Questions</div>
              </div>
              <div className="stat-card answers-card">
                <div className="stat-icon">✅</div>
                <div className="stat-number">{stats?.totalAnswers?.toLocaleString() || 0}</div>
                <div className="stat-label">Answers</div>
              </div>
            </div>

           
            <div className="queries-grid">
              <div className="query-card solved-queries">
                <div className="query-label">Solved Queries</div>
                <div className="query-number">{stats?.solvedQueries || 0} / 100</div>
                <div className="query-percent">{stats?.solvedQueries || 0}%</div>
              </div>
              <div className="query-card average-score">
                <div className="query-label">Your Average</div>
                <div className="query-number">{stats?.yourAverage || 0} / 100</div>
                <div className="query-percent">{stats?.yourAverage || 0}%</div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default Dashboard; */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../style/Dashboard.css';
import {
  Users, BookOpen, FileText, Award, TrendingUp, X, Bell, Sun, Moon,
  User, CreditCard, Clock, BarChart3
} from 'lucide-react';
import { supabase } from '../supabaseClient';

const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
          setDummyData();
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileError) {
          console.error('Error fetching profile:', profileError);
          setDummyData();
        } else {
          setUserData({
            name: profile.full_name || user.user_metadata?.full_name || "Student",
            email: user.email,
            studentId: profile.student_id || "Not Assigned",
            institute: profile.institute || "SkillCert Academy",
            enrollment: profile.enrollment_date || "Not Specified",
            location: profile.location || "Not Specified",
            avatar: profile.avatar_url || "👨‍🎓",
            role: profile.role || "Student"
          });
        }

        const { data: userStats, error: statsError } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (statsError) {
          console.error('Error fetching stats:', statsError);
          setDummyStats();
        } else {
          setStats({
            courses: userStats.courses_count || 0,
            assignments: userStats.assignments_count || 0,
            certificates: userStats.certificates_count || 0,
            progress: userStats.progress_percentage || 0,
            gpa: userStats.gpa || 0.0,
            learningCurve: userStats.learning_curve || [65, 72, 68, 75, 82, 78, 85, 88, 92],
            recentQuizzes: userStats.recent_quizzes || [
              { name: "React Basics - Quiz 01", score: 87, color: "#10b981" },
              { name: "JavaScript - Quiz 02", score: 92, color: "#3b82f6" },
              { name: "CSS Advanced - Quiz 01", score: 78, color: "#f59e0b" },
              { name: "HTML5 - Quiz 03", score: 95, color: "#8b5cf6" }
            ],
            totalQuestions: userStats.total_questions || 0,
            totalAnswers: userStats.total_answers || 0,
            solvedQueries: userStats.solved_queries || 0,
            yourAverage: userStats.your_average || 0
          });
        }

      } catch (error) {
        console.error('Error in fetchUserData:', error);
        setDummyData();
      } finally {
        setLoading(false);
      }
    };

    const setDummyData = () => {
      setUserData({
        name: "Demo Student",
        email: "demo@skillcert.com",
        studentId: "SC-DEMO",
        institute: "SkillCert Academy",
        enrollment: "October 2025",
        location: "New York, USA",
        avatar: "👨‍🎓",
        role: "Computer Science Student"
      });
      setDummyStats();
    };

    const setDummyStats = () => {
      setStats({
        courses: 6,
        assignments: 5,
        certificates: 3,
        progress: 67,
        gpa: 3.8,
        learningCurve: [65, 72, 68, 75, 82, 78, 85, 88, 92],
        recentQuizzes: [
          { name: "React Basics - Quiz 01", score: 87, color: "#10b981" },
          { name: "JavaScript - Quiz 02", score: 92, color: "#3b82f6" },
          { name: "CSS Advanced - Quiz 01", score: 78, color: "#f59e0b" },
          { name: "HTML5 - Quiz 03", score: 95, color: "#8b5cf6" }
        ],
        totalQuestions: 15980,
        totalAnswers: 4324,
        solvedQueries: 80,
        yourAverage: 70
      });
    };

    fetchUserData();
  }, []);

  const academicData = {
    purchasedCourses: [
      { name: "React Masterclass", price: "$99", date: "Jan 2024" },
      { name: "Advanced JavaScript", price: "$79", date: "Feb 2024" },
      { name: "UI/UX Design", price: "$89", date: "Mar 2024" },
      { name: "Node.js Backend", price: "$109", date: "Apr 2024" }
    ],
    totalPurchaseAmount: "$376",
    classesAttempted: 42,
    completionRate: "78%",
    averageScore: "85%",
    nfts: [
      {
        id: "nft-1",
        name: "Web Development Master",
        image_url: "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
        description: "Completed Advanced Web Development Course",
        mint_date: new Date().toISOString(),
      },
      {
        id: "nft-2",
        name: "React Expert",
        image_url: "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
        description: "Mastered React Framework",
        mint_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "nft-3",
        name: "JavaScript Ninja",
        image_url: "https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP",
        description: "Advanced JavaScript Certification",
        mint_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ]
  };

  const notifications = [
    { id: 1, text: "New assignment posted for React Course", time: "2 hours ago", unread: true },
    { id: 2, text: "Quiz results published for JavaScript", time: "5 hours ago", unread: true },
    { id: 3, text: "Certificate available for download", time: "1 day ago", unread: false },
    { id: 4, text: "New course added: Advanced TypeScript", time: "2 days ago", unread: false },
  ];

  const handleNavigation = (page) => {
    navigate(page);
    closeAllPopups();
  };

  const closeAllPopups = () => {
    setShowNotifications(false);
    setShowProfile(false);
  };

  if (loading) return <div className="loading-screen">Loading Dashboard...</div>;

  return (
    <div className={`dashboard ${darkMode ? 'dark-mode' : ''}`}>
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="welcome-section">
            <h1>Welcome, {userData?.name || 'Student'}</h1>
            <p>You have learned {stats?.progress || 0}% of your course</p>
            <p className="motivation-text">Keep it up and improve your grades to get scholarship</p>
          </div>

          <div className="header-controls">
            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="notification-container">
              <button
                className="notification-btn"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="View notifications"
              >
                <Bell size={20} />
                <span className="notification-badge">3</span>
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
                    {notifications.map((notification) => (
                      <div key={notification.id} className={`notification-item ${notification.unread ? 'unread' : ''}`}>
                        <p>{notification.text}</p>
                        <span className="notification-time">{notification.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              className="profile-btn"
              onClick={() => setShowProfile(!showProfile)}
              aria-label="View profile"
            >
              <User size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Profile Popup */}
      {showProfile && (
        <div className="profile-popup-overlay" onClick={closeAllPopups}>
          <div className="profile-popup-content" onClick={(e) => e.stopPropagation()}>
            <div className="profile-popup-header">
              <h3>Academic Profile</h3>
              <button className="close-btn" onClick={closeAllPopups}>
                <X size={24} />
              </button>
            </div>
            <div className="profile-popup-body">
              <div className="profile-avatar-section">
                <div className="avatar-container">
                  <span className="avatar">{userData?.avatar || '👨‍🎓'}</span>
                  <div className="online-indicator"></div>
                </div>
              </div>
              <div className="profile-info">
                <h2>{userData?.name || 'Demo Student'}</h2>
                <p className="profile-subtitle">
                  {userData?.studentId || 'Demo User'} • {userData?.role || 'Active Student'}
                </p>

                <div className="academic-stats">
                  <div className="academic-stat">
                    <div className="stat-icon"><CreditCard size={20} /></div>
                    <div className="stat-info">
                      <div className="stat-value">{academicData.totalPurchaseAmount}</div>
                      <div className="stat-label">Total Spent</div>
                    </div>
                  </div>
                  <div className="academic-stat">
                    <div className="stat-icon"><Clock size={20} /></div>
                    <div className="stat-info">
                      <div className="stat-value">{academicData.classesAttempted}</div>
                      <div className="stat-label">Classes Attempted</div>
                    </div>
                  </div>
                  <div className="academic-stat">
                    <div className="stat-icon"><BarChart3 size={20} /></div>
                    <div className="stat-info">
                      <div className="stat-value">{academicData.completionRate}</div>
                      <div className="stat-label">Completion Rate</div>
                    </div>
                  </div>
                  <div className="academic-stat">
                    <div className="stat-icon"><TrendingUp size={20} /></div>
                    <div className="stat-info">
                      <div className="stat-value">{academicData.averageScore}</div>
                      <div className="stat-label">Average Score</div>
                    </div>
                  </div>
                </div>

                {/* Purchased Courses */}
                <div className="purchased-courses">
                  <div className="section-header">
                    <BookOpen size={20} />
                    <span>Purchased Courses</span>
                  </div>
                  <div className="courses-list">
                    {academicData.purchasedCourses.map((course, index) => (
                      <div key={index} className="course-item">
                        <div className="course-info">
                          <div className="course-name">{course.name}</div>
                          <div className="course-price">{course.price}</div>
                        </div>
                        <div className="course-date">{course.date}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* NFT Certificates */}
                <div className="nft-collection">
                  <div className="section-header">
                    <Award size={20} />
                    <span>NFT Certificates ({academicData.nfts.length})</span>
                  </div>
{/*
                  <div className="nft-grid">
                    {academicData.nfts.map((nft) => (
                      <div key={nft.id} className="nft-item">
                        <img
                          src={nft.image_url}
                          alt={nft.name}
                          className="nft-image"
                          onError={(e) =>
                            (e.target.src = 'https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP')
                          }
                        />
                        <div className="nft-info">
                          <p className="nft-name">{nft.name}</p>
                          <p className="nft-description">{nft.description}</p>
                          <p className="nft-date">
                            {new Date(nft.mint_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

*/}

<div className="nft-grid">
  {academicData.nfts.map((nft) => (
    <div key={nft.id} className="nft-item">
      <div className="nft-image-wrapper">
        <img
          src={nft.image_url}
          alt={nft.name}
          className="nft-image"
          onError={(e) =>
            (e.target.src = 'https://today.duke.edu/sites/default/files/legacy-files/styles/story_body/public/nftcert.jpg?itok=VSzfAFDP')
          }
        />
      </div>
      <div className="nft-info">
        <p className="nft-name">{nft.name}</p>
        <p className="nft-description">{nft.description}</p>
        <p className="nft-date">{new Date(nft.mint_date).toLocaleDateString()}</p>
      </div>
    </div>
  ))}
</div>

                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Dashboard */}
      <main className="main-grid">
        <section className="profile-card">
          <div className="profile-avatar-section">
            <div className="avatar-container">
              <span className="avatar">{userData?.avatar || '👨‍🎓'}</span>
              <div className="online-indicator"></div>
            </div>
          </div>
          <div className="profile-info">
            <h2>{userData?.name || 'Demo Student'}</h2>
            <p className="profile-subtitle">
              {userData?.studentId || 'Demo User'} • {userData?.role || 'Active Student'}
            </p>
            <div className="personal-info">
              <div className="info-header">
                <Users size={20} />
                <span>Personal Information</span>
              </div>
              <div className="info-details">
                <div className="info-row"><span>Email:</span><span>{userData?.email}</span></div>
                <div className="info-row"><span>Student ID:</span><span>{userData?.studentId}</span></div>
                <div className="info-row"><span>Institute:</span><span>{userData?.institute}</span></div>
                <div className="info-row"><span>Enrollment:</span><span>{userData?.enrollment}</span></div>
                <div className="info-row"><span>Location:</span><span>{userData?.location}</span></div>
              </div>
            </div>
          </div>
        </section>

        <div className="right-section">
          <section className="learning-curve">
            <h3>Learning Progress</h3>
            <div className="curve-chart">
              {(stats?.learningCurve || []).map((height, i) => (
                <div key={i} className="bar-container">
                  <div className="bar" style={{ height: `${height}%` }}></div>
                  <div className="bar-label">Week {i + 1}</div>
                  <div className="bar-value">{height}%</div>
                </div>
              ))}
            </div>
          </section>

          <div className="nav-buttons">
            <button
              className="nav-btn courses-btn"
              onClick={() => handleNavigation('/courses')}
            >
              <BookOpen size={32} />
              <div>Courses</div>
              <div className="btn-number">{stats?.courses || 0}</div>
              <div className="btn-subtext">Active Courses</div>
            </button>

            <button
              className="nav-btn assignments-btn"
              onClick={() => handleNavigation('/assignment')}
            >
              <FileText size={32} />
              <div>Assignments</div>
              <div className="btn-number">{stats?.assignments || 0}</div>
              <div className="btn-subtext">Pending Tasks</div>
            </button>
          </div>

          <section className="performance-card">
            <div className="performance-header">
              <TrendingUp size={24} />
              <h3>Performance Overview</h3>
            </div>
            <div className="performance-stats">
              <div className="stat-card gpa-card">
                <div className="stat-label">Overall GPA</div>
                <div className="stat-number">{stats?.gpa || '0.0'}</div>
                <div className="stars">⭐⭐⭐⭐</div>
              </div>
              <div className="stat-card progress-card">
                <div className="stat-label">Progress</div>
                <div className="stat-number">{stats?.progress || 0}%</div>
                <div className="stat-subtext">Complete</div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
