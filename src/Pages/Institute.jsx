import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "../style/Institute.css";

function Institute() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });
        if (signUpError) throw signUpError;

        const userId = data?.user?.id;
        if (userId) {
          const { error: profileError } = await supabase.from("profiles").upsert(
            {
              id: userId,
              full_name: fullName,
              email,
            },
            { onConflict: "id" }
          );
          if (profileError) {
            console.error("Profile upsert failed:", profileError);
          }
        }
      }

      navigate("/");
    } catch (err) {
      setError(err?.message || "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWalletLogin = async () => {
    try {
      // Check if MetaMask is available
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts && accounts.length > 0) {
          alert(`✅ Wallet connected!\nAccount: ${accounts[0].substring(0, 6)}...${accounts[0].substring(38)}`);
          navigate("/");
        }
      } else {
        alert('❌ MetaMask not detected. Please install MetaMask extension for wallet login.');
      }
    } catch (error) {
      alert('❌ Wallet connection failed: ' + (error.message || 'Please try again'));
    }
  };

  return (
    <div className="institute-container">
      <div className="institute-box">
        <h1>{isLogin ? "Sign In" : "Sign Up"}</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          )}
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && (
            <div style={{ color: "#b91c1c", fontSize: 13, marginTop: 8 }}>
              {error}
            </div>
          )}
          <button type="submit" disabled={submitting}>
            {submitting
              ? isLogin
                ? "Logging in..."
                : "Signing up..."
              : isLogin
              ? "Login"
              : "Sign Up"}
          </button>
        </form>

        <div className="wallet-login">
          <p>Or connect with Wallet</p>
          <button onClick={handleWalletLogin}>Connect Wallet</button>
        </div>

        <p className="toggle-text">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <span onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Sign Up" : "Sign In"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default Institute;
