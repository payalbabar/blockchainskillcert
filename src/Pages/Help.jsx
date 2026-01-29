/*
import React, { useState, useEffect } from "react";
import "../style/Help.css";
import { supabase } from "../supabaseClient";

const Help = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [studentMessage, setStudentMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // Enhanced FAQ data with categories and icons
  const faqData = [
    {
      question: "How do I reset my password?",
      answer: "Click on 'Forgot Password' on the login page. Enter your email to receive reset instructions. The link will expire in 1 hour for security.",
      category: "account",
      icon: "🔐"
    },
    {
      question: "What if I don't receive the password reset email?",
      answer: "First, check your spam or junk folder. If it's not there, wait 5-10 minutes and try again. Still having issues? Contact our support team for immediate assistance.",
      category: "account",
      icon: "📧"
    },
    {
      question: "How can I update my email address?",
      answer: "Go to Account Settings → Personal Information → 'Change Email'. You'll need to verify your new email address through a confirmation link we'll send you.",
      category: "account",
      icon: "✏️"
    },
    {
      question: "Forgot my registered email. What now?",
      answer: "Contact our admin support with your student ID, full name, and any other verification details. We'll help you recover your account within 24 hours.",
      category: "account",
      icon: "❓"
    },
    {
      question: "How do I enroll in a course?",
      answer: "Browse our course catalog, click on any course that interests you, and press the 'Enroll Now' button. For paid courses, you'll be guided through the payment process.",
      category: "courses",
      icon: "🎓"
    },
    {
      question: "Can I access courses offline?",
      answer: "Yes! You can download course materials and videos for offline viewing. Look for the download icon next to each lesson. Note: Some interactive content requires internet.",
      category: "courses",
      icon: "📱"
    },
    {
      question: "How do I track my learning progress?",
      answer: "Your dashboard shows completion percentages for each course. You can also view detailed progress in the 'My Learning' section with lesson-by-lesson tracking.",
      category: "progress",
      icon: "📊"
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept credit/debit cards, PayPal, Bitcoin, Ethereum, and bank transfers. All payments are secure and encrypted.",
      category: "payment",
      icon: "💳"
    },
    {
      question: "How do I get my course certificate?",
      answer: "Complete all course requirements (lessons, assignments, quizzes) with a passing grade. Your certificate will be available for download in the 'Certificates' section.",
      category: "certificates",
      icon: "🏆"
    },
    {
      question: "Can I get a refund for a course?",
      answer: "We offer a 30-day money-back guarantee for all courses. Contact support with your purchase details and reason for refund within 30 days of enrollment.",
      category: "payment",
      icon: "↩️"
    }
  ];

  const categories = [
    { id: "all", name: "All Questions", icon: "📋" },
    { id: "account", name: "Account", icon: "👤" },
    { id: "courses", name: "Courses", icon: "🎓" },
    { id: "payment", name: "Payment", icon: "💳" },
    { id: "progress", name: "Progress", icon: "📊" },
    { id: "certificates", name: "Certificates", icon: "🏆" }
  ];

  // Filter FAQs based on search and category
  const filteredFaqs = faqData.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleAnswer = async (index) => {
    setActiveIndex(activeIndex === index ? null : index);
    
    // Log FAQ view for analytics
    try {
      const { supabase } = await import("../supabaseClient");
      await supabase
        .from("help_analytics")
        .insert([{ 
          type: "faq_view", 
          question: filteredFaqs[index].question,
          category: filteredFaqs[index].category,
          viewed_at: new Date().toISOString()
        }]);
    } catch (error) {
      console.error("Analytics error:", error);
    }
  };

  const handleHelpfulClick = async (index, helpful) => {
    try {
      const { supabase } = await import("../supabaseClient");
      await supabase
        .from("faq_feedback")
        .insert([{ 
          question: filteredFaqs[index].question,
          helpful: helpful,
          feedback_date: new Date().toISOString()
        }]);
      
      alert(helpful ? "👍 Thanks for the feedback!" : "😔 We'll improve this answer");
    } catch (error) {
      console.error("Feedback error:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (studentMessage.trim() === "") return;
    
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      const { error } = await supabase
        .from("help_queries")
        .insert([{ 
          message: studentMessage
          // created_at will be set by DB default
        }]);

      if (error) throw error;
      
      setShowSuccess(true);
      setStudentMessage("");
      
      setTimeout(() => {
        setShowSuccess(false);
        window.location.reload();
      }, 2000);
      
    } catch (error) {
      console.error("Failed to send message:", error);
      setSubmitError(error.message || "Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const popularSearches = [
    "password reset",
    "course enrollment",
    "payment issues",
    "certificate download",
    "progress tracking"
  ];

  return (
    <div className="help-container">
      <div className="help-hero">
        <div className="hero-content">
          <h1>How can we help you today?</h1>
          <p>Find answers to common questions or contact our support team</p>
          
        
          <div className="search-container">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search for answers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          
          <div className="popular-searches">
            <span>Popular: </span>
            {popularSearches.map((search, index) => (
              <button
                key={index}
                className="search-tag"
                onClick={() => setSearchTerm(search)}
              >
                {search}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="help-content">
        {submitError && (
          <div className="error-message">
            <span>❌</span>
            <div>
              <strong>Error Sending Message</strong>
              <p>{submitError}</p>
            </div>
          </div>
        )}
       
        {showSuccess && (
          <div className="success-message">
            <span>✅</span>
            <div>
              <strong>Message Sent Successfully!</strong>
              <p>We'll get back to you within 24 hours. Check your email for updates.</p>
            </div>
          </div>
        )}

        
        <div className="category-filters">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>

       
        <div className="faq-section">
          <div className="section-header">
            <h2>Frequently Asked Questions</h2>
            <p>Quick answers to common questions ({filteredFaqs.length} found)</p>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="no-results">
              <span className="no-results-icon">🔍</span>
              <h3>No results found</h3>
              <p>Try adjusting your search terms or browse different categories</p>
            </div>
          ) : (
            <div className="faq-grid">
              {filteredFaqs.map((item, index) => (
                <div
                  className={`faq-card ${activeIndex === index ? "active" : ""}`}
                  key={index}
                >
                  <div 
                    className="faq-header"
                    onClick={() => toggleAnswer(index)}
                  >
                    <div className="faq-icon">{item.icon}</div>
                    <div className="faq-content">
                      <h3 className="faq-question">{item.question}</h3>
                      <span className="expand-icon">
                        {activeIndex === index ? "−" : "+"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="faq-answer-container">
                    {activeIndex === index && (
                  <div className="faq-answer">
                        <p>{item.answer}</p>
                        <div className="answer-actions">
                          <button 
                            className="action-btn helpful-btn"
                            onClick={() => handleHelpfulClick(index, true)}
                          >
                            👍 Helpful
                          </button>
                          <button 
                            className="action-btn not-helpful-btn"
                            onClick={() => handleHelpfulClick(index, false)}
                          >
                            👎 Not Helpful
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        
        <div className="contact-section">
          <div className="contact-card">
            <div className="contact-info">
              <h2>Still need help?</h2>
              <p>Our support team is here to assist you with any questions or issues.</p>
              
              <div className="contact-methods">
                <div className="contact-method">
                  <span className="method-icon">📧</span>
                  <div>
                    <strong>Email Support</strong>
                    <p>support@learnplatform.com</p>
                    <small>Typically replies within 2 hours</small>
                  </div>
                </div>
                
                <div className="contact-method">
                  <span className="method-icon">💬</span>
                  <div>
                    <strong>Live Chat</strong>
                    <p>Available 9AM - 6PM EST</p>
                    <small>Click the chat icon in the corner</small>
                  </div>
                </div>
                
                <div className="contact-method">
                  <span className="method-icon">📞</span>
                  <div>
                    <strong>Phone Support</strong>
                    <p>+1 (555) 123-LEARN</p>
                    <small>Mon-Fri, 8AM-8PM EST</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="contact-form">
              <h3>Send us a message</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Your Question</label>
                  <textarea
                    value={studentMessage}
                    onChange={(e) => setStudentMessage(e.target.value)}
                    placeholder="Describe your issue in detail..."
                    rows="5"
                    required
                  ></textarea>
                </div>
                
                <div className="form-group">
                  <label>Priority</label>
                  <select>
                    <option>Low - General question</option>
                    <option>Medium - Feature request</option>
                    <option>High - Urgent issue</option>
                    <option>Critical - Cannot access course</option>
                  </select>
                </div>

                <button 
                  type="submit" 
                  className="submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="loading-spinner"></span>
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </button>
                
                <p className="response-time">
                  ⏱️ Average response time: 4 hours
                </p>
              </form>
            </div>
          </div>
        </div>

       
        <div className="stats-section">
          <div className="stat-card">
            <span className="stat-icon">⚡</span>
            <h3>4h</h3>
            <p>Average Response Time</p>
          </div>
          <div className="stat-card">
            <span className="stat-icon">✅</span>
            <h3>98%</h3>
            <p>Issue Resolution Rate</p>
          </div>
          <div className="stat-card">
            <span className="stat-icon">😊</span>
            <h3>4.9/5</h3>
            <p>Student Satisfaction</p>
          </div>
          <div className="stat-card">
            <span className="stat-icon">🌎</span>
            <h3>24/7</h3>
            <p>Support Availability</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
*/


import React, { useState } from "react";
import "../style/Help.css";
import { supabase } from "../supabaseClient";

const Help = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [studentMessage, setStudentMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const faqData = [
    {
      question: "How do I reset my password?",
      answer:
        "Click on 'Forgot Password' on the login page. Enter your email to receive reset instructions. The link will expire in 1 hour for security.",
      category: "account",
      icon: "🔐",
    },
    {
      question: "What if I don't receive the password reset email?",
      answer:
        "First, check your spam or junk folder. If it's not there, wait 5-10 minutes and try again. Still having issues? Contact our support team for immediate assistance.",
      category: "account",
      icon: "📧",
    },
    {
      question: "How can I update my email address?",
      answer:
        "Go to Account Settings → Personal Information → 'Change Email'. You'll need to verify your new email address through a confirmation link we'll send you.",
      category: "account",
      icon: "✏️",
    },
    {
      question: "How do I enroll in a course?",
      answer:
        "Browse our course catalog, click on any course that interests you, and press the 'Enroll Now' button. For paid courses, you'll be guided through the payment process.",
      category: "courses",
      icon: "🎓",
    },
    {
      question: "Can I access courses offline?",
      answer:
        "Yes! You can download course materials and videos for offline viewing. Note: Some interactive content requires internet.",
      category: "courses",
      icon: "📱",
    },
    {
      question: "How do I track my learning progress?",
      answer:
        "Your dashboard shows completion percentages for each course. You can also view detailed progress in the 'My Learning' section with lesson-by-lesson tracking.",
      category: "progress",
      icon: "📊",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept credit/debit cards, PayPal, Bitcoin, Ethereum, and bank transfers. All payments are secure and encrypted.",
      category: "payment",
      icon: "💳",
    },
    {
      question: "How do I get my course certificate?",
      answer:
        "Complete all course requirements (lessons, assignments, quizzes) with a passing grade. Your certificate will be available for download in the 'Certificates' section.",
      category: "certificates",
      icon: "🏆",
    },
  ];

  const categories = [
    { id: "all", name: "All Questions", icon: "📋" },
    { id: "account", name: "Account", icon: "👤" },
    { id: "courses", name: "Courses", icon: "🎓" },
    { id: "payment", name: "Payment", icon: "💳" },
    { id: "progress", name: "Progress", icon: "📊" },
    { id: "certificates", name: "Certificates", icon: "🏆" },
  ];

  const filteredFaqs =
    selectedCategory === "all"
      ? faqData
      : faqData.filter((faq) => faq.category === selectedCategory);

  const toggleAnswer = async (index) => {
    setActiveIndex(activeIndex === index ? null : index);
    try {
      await supabase.from("help_analytics").insert([
        {
          type: "faq_view",
          question: filteredFaqs[index].question,
          category: filteredFaqs[index].category,
        },
      ]);
    } catch (error) {
      console.error("Analytics error:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (studentMessage.trim() === "") return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const { error } = await supabase.from("help_queries").insert([
        {
          message: studentMessage,
        },
      ]);
      if (error) throw error;
      setShowSuccess(true);
      setStudentMessage("");
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      console.error("Failed to send message:", error);
      setSubmitError(
        error.message || "Failed to send message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="help-container">
      <div className="help-hero">
        <div className="hero-content">
          <h1>Need Help?</h1>
          <p>Find answers to common questions or contact our support team</p>
        </div>
      </div>

      <div className="help-content">
        {submitError && (
          <div className="error-message">
            <span>❌</span>
            <div>
              <strong>Error Sending Message</strong>
              <p>{submitError}</p>
            </div>
          </div>
        )}
        {showSuccess && (
          <div className="success-message">
            <span>✅</span>
            <div>
              <strong>Message Sent Successfully!</strong>
              <p>We'll get back to you within 24 hours.</p>
            </div>
          </div>
        )}

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category.id}
              className={`category-btn ${
                selectedCategory === category.id ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>

        <div className="faq-section">
          <div className="section-header">
            <h2>Frequently Asked Questions</h2>
          </div>

          <div className="faq-grid">
            {filteredFaqs.map((item, index) => (
              <div
                className={`faq-card ${activeIndex === index ? "active" : ""}`}
                key={index}
              >
                <div
                  className="faq-header"
                  onClick={() => toggleAnswer(index)}
                >
                  <div className="faq-icon">{item.icon}</div>
                  <div className="faq-content">
                    <h3 className="faq-question">{item.question}</h3>
                    <span className="expand-icon">
                      {activeIndex === index ? "−" : "+"}
                    </span>
                  </div>
                </div>

                {activeIndex === index && (
                  <div className="faq-answer">
                    <p>{item.answer}</p>
                    <div className="answer-actions">
                      <button className="action-btn">Was this helpful?</button>
                      <button className="action-btn">Need more help?</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="contact-section">
          <div className="contact-card">
            <div className="contact-info">
              <h2>Still need help?</h2>
              <p>Our support team is here to assist you anytime.</p>

              <div className="contact-methods">
                <div className="contact-method">
                  <span className="method-icon">📧</span>
                  <div>
                    <strong>Email Support</strong>
                    <p>support@learnplatform.com</p>
                    <small>Replies within 2 hours</small>
                  </div>
                </div>

                <div className="contact-method">
                  <span className="method-icon">💬</span>
                  <div>
                    <strong>Live Chat</strong>
                    <p>Available 9AM - 6PM EST</p>
                  </div>
                </div>

                <div className="contact-method">
                  <span className="method-icon">📞</span>
                  <div>
                    <strong>Phone Support</strong>
                    <p>+1 (555) 123-LEARN</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="contact-form">
              <h3>Send us a message</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Your Question</label>
                  <textarea
                    value={studentMessage}
                    onChange={(e) => setStudentMessage(e.target.value)}
                    placeholder="Describe your issue..."
                    rows="5"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="stats-section">
          <div className="stat-card">
            <span className="stat-icon">⚡</span>
            <h3>4h</h3>
            <p>Avg Response Time</p>
          </div>
          <div className="stat-card">
            <span className="stat-icon">✅</span>
            <h3>98%</h3>
            <p>Resolved Issues</p>
          </div>
          <div className="stat-card">
            <span className="stat-icon">😊</span>
            <h3>4.9/5</h3>
            <p>Student Satisfaction</p>
          </div>
          <div className="stat-card">
            <span className="stat-icon">🌎</span>
            <h3>24/7</h3>
            <p>Support</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
