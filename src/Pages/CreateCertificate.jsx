import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import "../style/Certificate.css";

const CreateCertificate = () => {
  const [title, setTitle] = useState("");
  const [courseName, setCourseName] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issued, setIssued] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Please sign in to create a certificate.");
      return;
    }

    if (!title.trim() || !fileUrl.trim()) {
      setError("Please provide at least a title and file URL for the certificate.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        user_id: user.id,
        title: title.trim(),
        course_name: courseName.trim() || null,
        issuer: issuer.trim() || null,
        issued_at: issued ? new Date(issued).toISOString() : null,
        file_url: fileUrl.trim(),
        description: description.trim() || null,
      };

      const { data, error: insertError } = await supabase
        .from("certificates")
        .insert([payload])
        .select();

      if (insertError) throw insertError;

      setSuccess(true);
      setTitle("");
      setCourseName("");
      setIssuer("");
      setIssued("");
      setFileUrl("");
      setDescription("");

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Create certificate error:", err);
      setError(err.message || "Failed to create certificate. Check console for details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="certificate-container">
      <div className="certificate-header">
        <h1>Create Certificate</h1>
        <p className="subtitle">Add a certificate record for a student (file URL or hosted image)</p>
      </div>

      <div className="contact-card" style={{ maxWidth: 760, margin: "1rem auto" }}>
        <div className="contact-form" style={{ padding: "1.5rem" }}>
          {error && <div className="error-message" style={{ marginBottom: 12 }}>{error}</div>}
          {success && <div className="success-message" style={{ marginBottom: 12 }}>Certificate created successfully!</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Certificate title" required />
            </div>

            <div className="form-group">
              <label>Course / Subject</label>
              <input value={courseName} onChange={(e) => setCourseName(e.target.value)} placeholder="Course name (e.g., Advanced JavaScript)" />
            </div>

            <div className="form-group">
              <label>Issuer</label>
              <input value={issuer} onChange={(e) => setIssuer(e.target.value)} placeholder="Issuer (e.g., SkillCert Academy)" />
            </div>

            <div className="form-group">
              <label>Issued Date</label>
              <input type="date" value={issued} onChange={(e) => setIssued(e.target.value)} />
            </div>

            <div className="form-group">
              <label>File URL</label>
              <input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://... (image/pdf)" required />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Optional description" />
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Certificate"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateCertificate;

