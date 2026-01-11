import React, { useState } from "react";
import axios from "axios";

function Auth({ onLogin }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    const endpoint = isLogin ? "/auth/login" : "/auth/register";  // Adjusted endpoint

    axios.post(`http://localhost:3001${endpoint}`, { userId, password })
      .then((res) => {
        alert(res.data.message);
        if (isLogin) {
          localStorage.setItem("userId", userId);
          onLogin(userId);
        }
      })
      .catch((err) => alert(err.response.data.message));
  };

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h2>{isLogin ? "Login" : "Register"}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="User ID"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">{isLogin ? "Login" : "Register"}</button>
      </form>
      <button onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? "Need an account? Register" : "Already have an account? Login"}
      </button>
    </div>
  );
}

export default Auth;
