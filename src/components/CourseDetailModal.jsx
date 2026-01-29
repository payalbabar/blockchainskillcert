import React from "react";
import "../style/Courses.css";

const CourseDetailModal = ({ detail, onClose }) => {
  if (!detail) return null;
  const { course, type } = detail;

  // Derive videos per week: assume a 4-week pace if not provided
  const videosPerWeek = Math.max(1, Math.ceil((course.total_videos || 0) / 4));

  const titleMap = {
    lessons: "Lessons",
    videos: "Videos",
    assignments: "Assignments",
  };

  const completedMap = {
    lessons: `${course.completed_lessons}/${course.total_lessons}`,
    videos: `${course.completed_videos}/${course.total_videos}`,
    assignments: `${course.completed_assignments}/${course.total_assignments}`,
  };

  const completedCount = {
    lessons: course.completed_lessons || 0,
    videos: course.completed_videos || 0,
    assignments: course.completed_assignments || 0,
  };

  const totalCount = {
    lessons: course.total_lessons || 0,
    videos: course.total_videos || 0,
    assignments: course.total_assignments || 0,
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="course-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{titleMap[type]} - {course.title}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <p><strong>Topic:</strong> {course.title}</p>

          {/* Enrollment / Continue state */}
          <div style={{margin: '0.5rem 0'}}>
            {course.enrolled ? (
              <div style={{color: 'var(--text-accent)', fontWeight:700}}>Enrolled — <small style={{color:'var(--text-secondary)'}}>You can continue learning</small></div>
            ) : (
              <div style={{color: 'var(--text-secondary)'}}>Not enrolled</div>
            )}
          </div>

          <div className="detail-row">
            <div>
              <strong>{completedCount[type]}</strong>
              <div className="muted">Completed</div>
            </div>
            <div>
              <strong>{totalCount[type]}</strong>
              <div className="muted">Total</div>
            </div>
            <div>
              <strong>{totalCount[type] > 0 ? Math.round((completedCount[type] / totalCount[type]) * 100) : 0}%</strong>
              <div className="muted">Completion</div>
            </div>
          </div>

          {type === 'videos' && (
            <div className="videos-info">
              <p><strong>Videos per week:</strong> {videosPerWeek}</p>
              <p><strong>Suggested plan:</strong> Watch {videosPerWeek} video(s) per week to finish in ~4 weeks.</p>
            </div>
          )}

          {course.description && (
            <div className="course-short-desc">
              <p>{course.description}</p>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button className="continue-learning-btn" onClick={() => { onClose(); /* navigate to content if needed */ }}>
            {course.enrolled ? 'Continue Learning' : 'Enroll / Buy'}
          </button>
          <button className="close-progress-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailModal;
