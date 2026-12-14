
import { useState } from "react";
import { supabase } from "./supabase";

function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setMessage(
        "Password reset link has been sent. Please check your email."
      );
      setMessageType("success");
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-right">
        <div className="auth-form-wrap">
          <span className="section-label">PASSWORD RECOVERY</span>

          <h2>Forgot your password?</h2>

          <p className="auth-subtitle">
            Enter your registered email address and we'll send you a
            password reset link.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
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

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
              <span>↗</span>
            </button>
          </form>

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

          <button type="button" onClick={onBack}>
            ← Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
