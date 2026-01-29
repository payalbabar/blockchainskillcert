import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import "../style/Certificate.css";

const Certificate = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDevError, setShowDevError] = useState(false);
  const navigate = useNavigate();

  const demoCertificates = [
    {
      id: "demo-cert-1",
      title: "Demo Certificate",
      courseName: "React Basics",
      issuer: "SkillCert Academy",
      issued: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      fileUrl: "https://via.placeholder.com/600x420/1f2b3a/00c3ff?text=Demo+Certificate",
      description: "This is demo certificate data. Sign in to see your real certificates.",
      createdAt: new Date().toISOString(),
    },
  ];

  /**
   * Normalize DB field names from snake_case to camelCase
   * The form saves as snake_case; we normalize here for consistent handling.
   */
  const normalizeCertificate = (cert) => {
    return {
      id: cert.id,
      title: cert.title,
      courseName: cert.course_name || cert.courseName,
      issuer: cert.issuer,
      issued: cert.issued_at || cert.issued,
      fileUrl: cert.file_url || cert.fileUrl,
      description: cert.description,
      createdAt: cert.created_at,
    };
  };

  useEffect(() => {
    let subscription;

    const fetchCertificates = async (uid) => {
      try {
        setLoading(true);

        if (!uid) {
          setCertificates(demoCertificates);
          setError(null);
          return;
        }

        const { data, error: fetchError } = await supabase
          .from("certificates")
          .select("*")
          .eq("user_id", uid)
          .order("issued_at", { ascending: false });

        if (fetchError) {
          throw fetchError;
        }

        const normalized = (data || []).map(normalizeCertificate);
        setCertificates(normalized);
        setError(null);
      } catch (err) {
        console.error("Error fetching certificates:", err);
        setError(err.message || "Failed to load certificates");
      } finally {
        setLoading(false);
      }
    };

    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const uid = user?.id || null;
      await fetchCertificates(uid);

      if (!uid) return;

      subscription = supabase
        .channel("certificates")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "certificates",
            filter: `user_id=eq.${uid}`,
          },
          (payload) => {
            if (payload.eventType === "INSERT") {
              setCertificates((prev) => [
                normalizeCertificate(payload.new),
                ...prev,
              ]);
            } else if (payload.eventType === "DELETE") {
              setCertificates((prev) =>
                prev.filter((cert) => cert.id !== payload.old.id)
              );
            } else if (payload.eventType === "UPDATE") {
              setCertificates((prev) =>
                prev.map((cert) =>
                  cert.id === payload.new.id
                    ? normalizeCertificate(payload.new)
                    : cert
                )
              );
            }
          }
        )
        .subscribe();
    };

    init();

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="certificate-container">
        <div className="certificate-header">
          <h1>Certificates</h1>
        </div>
        <p style={{ textAlign: "center", marginTop: "2rem" }}>
          Loading certificates...
        </p>
      </div>
    );
  }

  return (
    <div className="certificate-container">
      <div className="certificate-header">
        <h1>Certificates</h1>
        <p className="subtitle">View and manage all earned certificates</p>
        <button
          className="submit-btn"
          onClick={() => navigate("/create-certificate")}
          style={{ marginTop: "1rem" }}
        >
          + Create New Certificate
        </button>
      </div>

      {error && (
        <div className="error-container">
          <p className="error-message">{error}</p>
          <button
            className="toggle-dev-error"
            onClick={() => setShowDevError(!showDevError)}
            style={{ fontSize: "12px", marginTop: "0.5rem" }}
          >
            {showDevError ? "Hide" : "Show"} Developer Details
          </button>
          {showDevError && (
            <pre
              style={{
                fontSize: "11px",
                marginTop: "0.5rem",
                background: "#f0f0f0",
                padding: "8px",
                borderRadius: "4px",
                overflow: "auto",
              }}
            >
              {error}
            </pre>
          )}
        </div>
      )}

      {certificates.length === 0 && !error ? (
        <div
          style={{
            textAlign: "center",
            marginTop: "2rem",
            padding: "2rem",
            background: "#f9f9f9",
            borderRadius: "8px",
          }}
        >
          <p>No certificates yet. Create one to get started!</p>
          <button
            className="submit-btn"
            onClick={() => navigate("/create-certificate")}
            style={{ marginTop: "1rem" }}
          >
            Create Your First Certificate
          </button>
        </div>
      ) : (
        <div className="certificate-list">
          {certificates.map((cert) => (
            <div key={cert.id} className="certificate-card">
              {cert.fileUrl && (
                <img
                  src={cert.fileUrl}
                  alt={cert.title}
                  className="certificate-image"
                  style={{
                    maxWidth: "200px",
                    maxHeight: "200px",
                    marginBottom: "1rem",
                    borderRadius: "8px",
                  }}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              )}
              <h3>{cert.title}</h3>
              {cert.courseName && (
                <p>
                  <strong>Course:</strong> {cert.courseName}
                </p>
              )}
              {cert.issuer && (
                <p>
                  <strong>Issuer:</strong> {cert.issuer}
                </p>
              )}
              {cert.issued && (
                <p>
                  <strong>Issued:</strong>{" "}
                  {new Date(cert.issued).toLocaleDateString()}
                </p>
              )}
              {cert.description && (
                <p className="certificate-description">{cert.description}</p>
              )}
              {cert.fileUrl && (
                <a
                  href={cert.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="view-link"
                  style={{ display: "inline-block", marginTop: "1rem" }}
                >
                  Download / View Certificate
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Certificate;
