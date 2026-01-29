import React, { useState, useEffect } from "react";
import { FiBookOpen, FiAward, FiFileText } from "react-icons/fi";
import "../style/Report.css";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient.js";

function Report() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    certificates: 0,
    assignments: 0,
    loading: true,
  });

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        console.error("No user logged in");
        setStats({ certificates: 0, assignments: 0, loading: false });
        return;
      }

      // Fetch certificates count
      const { count: certCount, error: certError } = await supabase
        .from("certificates")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      if (certError) throw certError;

      // Fetch assignment submissions count
      const { count: assignmentCount, error: assignError } = await supabase
        .from("assignment_submissions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      if (assignError) throw assignError;

      setStats({
        certificates: certCount || 0,
        assignments: assignmentCount || 0,
        loading: false,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({ certificates: 0, assignments: 0, loading: false });
    }
  };

  const statsData = [
    {
      icon: <FiAward className="card-icon" />,
      title: "Certificates Earned",
      value: stats.loading ? "..." : stats.certificates.toString(),
      action: () => navigate("/certificate"),
      actionLabel: "View Certificates",
    },
    {
      icon: <FiFileText className="card-icon" />,
      title: "Assignments Submitted",
      value: stats.loading ? "..." : stats.assignments.toString(),
      action: () => navigate("/assignment"),
      actionLabel: "Go to Assignments",
    },
  ];

  return (
    <div className="report-flex-wrapper">
      <div className="report-container">
        <div className="report-content-center">
          <h1 className="report-title">
            <FiBookOpen className="report-icon" />
            My Progress Snapshot
          </h1>

          <div className="report-cards">
            {statsData.map((item, index) => (
              <div className="report-card" key={index}>
                {item.icon}
                <h3>{item.title}</h3>
                <p>{item.value}</p>
                {item.action && (
                  <button
                    className="progress-btn"
                    onClick={item.action}
                    style={{ marginTop: "10px" }}
                  >
                    {item.actionLabel}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="report-summary">
            <h2>Summary</h2>
            <p>
              You're making steady progress! 🎓 To view course-wise details like
              completion %, head over to the <strong>Courses</strong> section.
              Keep up the great work! 💪
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Report;