import { useState } from "react";
import { supabase } from "./supabase";
import ForgotPassword from "./ForgotPassword";
import "./Auth.css";

function Auth({ onBack }) {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const clearMessages = () => {
    setMessage("");
    setMessageType("");
  };

  // Email Login and Signup
  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    clearMessages();

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        setMessage("Login successful! Welcome back.");
        setMessageType("success");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Account created successfully! You are now logged in.");
        } else {
          setMessage(
            "Account created! Please check your email and confirm your account before logging in."
          );
        }

        setMessageType("success");
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  // Google Authentication
  const handleGoogleLogin = async () => {
    setLoading(true);
    clearMessages();

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) throw error;
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setPassword("");
    clearMessages();
  };

  const backToLogin = () => {
    setIsForgotPassword(false);
    setIsLogin(true);
    setPassword("");
    clearMessages();
  };

  // Forgot Password is handled by its own component.
  if (isForgotPassword) {
    return <ForgotPassword onBack={backToLogin} />;
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <button className="auth-back" onClick={onBack}>
          ← Back to home
        </button>

        <div className="auth-brand">
          <span className="brand-mark">s.</span>
          <span>
            studybuddy<span className="brand-ai">.ai</span>
          </span>
        </div>

        <div className="auth-message">
          <span className="section-label">A BETTER WAY TO LEARN</span>
          <h1>
            Your next
            <br />
            big idea starts
            <br />
            <span>with learning.</span>
          </h1>
          <p>
            A little more clarity. A little more confidence.
            Make every study session count.
          </p>
        </div>

        <div className="auth-bottom-note">
          <span>✳</span> Made for curious minds.
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap">
          <span className="section-label">
            {isLogin ? "WELCOME BACK" : "GET STARTED"}
          </span>

          <h2>
            {isLogin ? "Good to see you." : "Create your account."}
          </h2>

          <p className="auth-subtitle">
            {isLogin
              ? "Log in to continue your learning journey."
              : "Join Study Buddy AI and make learning simpler."}
          </p>

          <button
            className="google-btn"
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <span className="google-g">G</span>
            {loading ? "Please wait..." : "Continue with Google"}
          </button>

          <div className="auth-divider">
            <span></span>
            <p>OR CONTINUE WITH EMAIL</p>
            <span></span>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {!isLogin && (
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                autoComplete={isLogin ? "current-password" : "new-password"}
                required
              />
            </label>

            {isLogin && (
              <div className="forgot-row">
                <a
                  href="#forgot"
                  onClick={(event) => {
                    event.preventDefault();
                    setIsForgotPassword(true);
                    clearMessages();
                  }}
                >
                  Forgot password?
                </a>
              </div>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Log in to your account"
                  : "Create account"}
              <span>↗</span>
            </button>
          </form>

          <p className="auth-switch">
            {isLogin ? "New to Study Buddy AI?" : "Already have an account?"}
            <button type="button" onClick={switchMode}>
              {isLogin ? "Create an account" : "Log in"}
            </button>
          </p>

          {message && (
            <p
              role="status"
              style={{
                marginTop: "16px",
                fontSize: "14px",
                lineHeight: "1.6",
                color: messageType === "success" ? "#287a50" : "#c0392b",
              }}
            >
              {message}
            </p>
          )}

          <p className="auth-terms">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Auth;
