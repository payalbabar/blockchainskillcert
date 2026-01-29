import React, { useState, useEffect } from "react";
import { FiTrendingUp, FiClock, FiTarget, FiAward } from "react-icons/fi";
import "../style/Stats.css";
import { supabase } from "../supabaseClient.js";

function Stats() {
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    totalHours: 0,
    certificates: 0,
    assignments: 0,
    loading: true,
  });

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setStats({ ...stats, loading: false });
        return;
      }

      // Fetch enrollments
      const { data: enrollments, error: enrollError } = await supabase
        .from("enrollments")
        .select(", courses()")
        .eq("user_id", user.id);

      if (enrollError) throw enrollError;

      // Calculate stats
      const total = enrollments?.length || 0;
      const completed =
        enrollments?.filter((e) => e.progress === 100).length || 0;
      const inProgress =
        enrollments?.filter((e) => e.progress > 0 && e.progress < 100).length ||
        0;

      // Fetch certificates
      const { count: certCount } = await supabase
        .from("certificates")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      // Fetch assignments
      const { count: assignCount } = await supabase
        .from("assignment_submissions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      setStats({
        totalCourses: total,
        completedCourses: completed,
        inProgressCourses: inProgress,
        totalHours: Math.round(total * 8.5),
        certificates: certCount || 0,
        assignments: assignCount || 0,
        loading: false,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({ ...stats, loading: false });
    }
  };

  const statsCards = [
    {
      icon: <FiTarget />,
      title: "Total Courses",
      value: stats.totalCourses,
      color: "#4f46e5",
      bgColor: "#eef2ff",
    },
    {
      icon: <FiAward />,
      title: "Completed Courses",
      value: stats.completedCourses,
      color: "#059669",
      bgColor: "#d1fae5",
    },
    {
      icon: <FiTrendingUp />,
      title: "In Progress",
      value: stats.inProgressCourses,
      color: "#f59e0b",
      bgColor: "#fef3c7",
    },
    {
      icon: <FiClock />,
      title: "Total Hours",
      value: stats.totalHours,
      color: "#8b5cf6",
      bgColor: "#ede9fe",
    },
  ];

  const completionRate =
    stats.totalCourses > 0
      ? Math.round((stats.completedCourses / stats.totalCourses) * 100)
      : 0;

  return (
    <div className="stats-flex-wrapper">
      <div className="stats-content-center">
        <div className="stats-header">
          <h1>Learning Statistics</h1>
          <p>Track your progress and achievements</p>
        </div>

        <div className="stats-cards-vertical">
          {statsCards.map((card, index) => (
            <div className="stat-card" key={index}>
              <div
                className="stat-icon"
                style={{ backgroundColor: card.bgColor, color: card.color }}
              >
                {card.icon}
              </div>
              <div className="stat-content">
                <h3>{card.title}</h3>
                <p className="stat-value">
                  {stats.loading ? "..." : card.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Stats;