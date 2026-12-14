
import { useState } from "react";
import { supabase } from "./supabase";

function ResetPassword({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setMessageType("");

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters long.");
      setMessageType("error");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;

      setMessage("Password updated successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Could not update password.");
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

          <h2>Create a new password</h2>

          <p className="auth-subtitle">
            Choose a new password for your Study Buddy AI account.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              New password
              <input
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                required
              />
            </label>

            <label>
              Confirm new password
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                required
              />
            </label>

            <button
              className="auth-submit"
              type="submit"
              disabled={loading || messageType === "success"}
            >
              {loading ? "Updating..." : "Update Password"}
              <span>↗</span>
            </button>
          </form>

          {message && (
            <p
              role="status"
              style={{
                color: messageType === "success" ? "#16845b" : "#d64545",
                marginTop: "16px",
              }}
            >
              {message}
            </p>
          )}

          {messageType === "success" && (
            <button type="button" onClick={onSuccess}>
              Continue to Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
