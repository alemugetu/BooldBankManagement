import { useState } from "react";
import { useLocation } from "react-router-dom";
import LoginForm from "./LoginForm";

export default function Settings() {
  const location = useLocation();

  // Get username from multiple fallback sources
  /*  const username =
    location.state?.username ||
    localStorage.getItem("username") ||
    ""; */
  const username = sessionStorage.getItem("username") || "";

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleChangePassword = async (e) => {
    e.preventDefault();

    console.log("Sending:", {
      username: username,
      old_password: oldPassword,
      new_password: newPassword
    });

    if (!username) {
      setMessage("Username missing — login again.");
      return;
    }

    if (!oldPassword || !newPassword) {
      setMessage("Please fill all fields.");
      return;
    }

    

    try {
      const res = await fetch("http://localhost:5000/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username,
          old_password: oldPassword,
          new_password: newPassword
        }),
      });

      const data = await res.json();
      setMessage(data.message);
    } catch (err) {
      setMessage("Server error. Check PHP or CORS settings.");
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "400px" }}>
      <h2>Change Password</h2>

      <form onSubmit={handleChangePassword}>
        <label>Old Password</label>
        <input
          type="password"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        />

        <label>New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
        />

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "10px",
            background: "black",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          Change Password
        </button>
      </form>

      <p style={{ marginTop: "10px", color: "red" }}>{message}</p>
    </div>
  );
}
