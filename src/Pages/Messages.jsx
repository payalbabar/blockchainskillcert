import React, { useEffect, useState } from "react";
import { FiMail, FiUser, FiClock, FiSend, FiAlertCircle } from "react-icons/fi";
import { supabase } from "../supabaseClient";
import "../style/Messages.css";

function Messages() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState({
    subject: "",
    sender: "",
    content: "",
  });
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // ✅ Fetch messages from backend
  const fetchMessages = async () => {
    try {
      setLoading(true);
      const { data, error: err } = await supabase
        .from("messages")
        .select("*")
        .order("time", { ascending: false });

      if (err) {
        console.error("Fetch error:", err);
        setError(`Database Error: ${err.message}`);
        setMessages([]);
      } else {
        setMessages(data || []);
        setError(null);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Load messages on mount
  useEffect(() => {
    fetchMessages();

    // ✅ Real-time subscription for new messages
    const channel = supabase
      .channel("messages-all")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          console.log("New message:", payload.new);
          setMessages((prev) => [payload.new, ...prev]);
          setSuccess("New message received!");
          setTimeout(() => setSuccess(null), 3000);
        }
      )
      .subscribe();

    return () => {
      if (channel) channel.unsubscribe();
    };
  }, []);

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewMessage((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ Send message
  const handleSend = async () => {
    const { subject, sender, content } = newMessage;

    if (!subject.trim() || !sender.trim() || !content.trim()) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setSending(true);
      setError(null);
      setSuccess(null);

      const { data, error: err } = await supabase
        .from("messages")
        .insert([
          {
            subject: subject.trim(),
            sender: sender.trim(),
            content: content.trim(),
            time: new Date().toISOString(),
            read: false,
          },
        ])
        .select()
        .single();

      if (err) {
        console.error("Send error:", err);
        setError(`Failed to send: ${err.message}`);
      } else {
        setSuccess("Message sent successfully! ✓");
        setNewMessage({ subject: "", sender: "", content: "" });
        
        // Add message to UI immediately
        setMessages((prev) => [data, ...prev]);
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  // ✅ Format time
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = (now - date) / (1000 * 60 * 60);

    if (diffHours < 1) {
      return "Just now";
    } else if (diffHours < 24) {
      return `${Math.floor(diffHours)}h ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  return (
    <div className="messages-wrapper">
      <div className="messages-container">
        {/* Header */}
        <div className="messages-header">
          <h1>

          </h1>
          <p className="header-subtitle"></p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-error">
            <FiAlertCircle />
            <span>{error}</span>
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}

        {/* Success Alert */}
        {success && (
          <div className="alert alert-success">
            <span>✓ {success}</span>
          </div>
        )}

        {/* Compose Section */}
        <div className="compose-card">
          <h3>📝 Compose New Message</h3>
          <div className="compose-form">
            <input
              type="text"
              name="subject"
              placeholder="Subject..."
              value={newMessage.subject}
              onChange={handleChange}
              className="compose-input"
              disabled={sending}
            />
            <input
              type="text"
              name="sender"
              placeholder="Your Name..."
              value={newMessage.sender}
              onChange={handleChange}
              className="compose-input"
              disabled={sending}
            />
            <textarea
              name="content"
              placeholder="Write your message here..."
              value={newMessage.content}
              onChange={handleChange}
              className="compose-textarea"
              rows="4"
              disabled={sending}
            />
            <button
              onClick={handleSend}
              className="send-btn"
              disabled={sending}
            >
              <FiSend /> {sending ? "Sending..." : "Send Message"}
            </button>
          </div>
        </div>

        {/* Messages List */}
        <div className="messages-list-card">
          <h3>📬 All Messages ({messages.length})</h3>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading messages...</p>
            </div>
          ) : (
            <div className="messages-list">
              {messages.length === 0 ? (
                <div className="no-messages-compact">No messages yet</div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="message-card">
                    <div className="message-header">
                      <div className="message-info">
                        <h4 className="message-subject">{msg.subject}</h4>
                        <p className="message-sender">
                          <FiUser size={14} /> {msg.sender}
                        </p>
                      </div>
                      <span className="message-time">
                        <FiClock size={14} /> {formatTime(msg.time)}
                      </span>
                    </div>
                    <div className="message-content">
                      <p>{msg.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Messages;