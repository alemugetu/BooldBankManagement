import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

export default function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

   // console.log("Username:", username);
   // console.log("Password:", password);

    const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

    const data = await res.json();
   // console.log("Server response:", data);
    
    if (data.status === "success") {
      sessionStorage.setItem("username", data.username);
      sessionStorage.setItem("role", data.role);

      if (data.role === "admin") {
        navigate("/admin/dashboard");
      } else if (data.role === "labnurse") {
        navigate("/labnurse/dashboard");
      } else if (data.role === "counsel") {
        navigate("/counsel/dashboard");
      } else {
        navigate("/employee/dashboard");
      }
      //navigate("/home", { state: { username: data.username } });
    } else {
      setMsg(data.message);
    }
  };

  return (
    <div id="loginForm">
      <div className="login-form">
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" >Login</button>
        </form>
        <p>{msg}</p>
      </div>
    </div>
  );
}
