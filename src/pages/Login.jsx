import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { notify } from "../utils/toast";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const success = await login(email, password);
      if (success) {
        notify.success("Welcome!");
        navigate("/dashboard");
      } else {
        notify.error("Invalid credentials.");
      }
    } catch (error) {
      notify.error("Login failed. Please try again.");
    }
  };

  return (
    <div className="auth-container">
      <div className="card" style={{ width: '100%', maxWidth: '450px', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--primary)', marginBottom: '8px', fontSize: '2.5rem' }}>Login ✨</h1>
        <p style={{ opacity: 0.7, marginBottom: '32px', marginTop: 0 }}>Log in to continue</p>
        <form onSubmit={handleLogin} className="form-group">
          <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="btn-primary" style={{ marginTop: '16px' }}>Log In</button>
        </form>
        <p style={{ marginTop: '32px', fontSize: '0.95rem' }}>No account? <Link to="/signup">Sign Up</Link></p>
      </div>
    </div>
  );
}