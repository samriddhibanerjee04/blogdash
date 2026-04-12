import { useState } from "react";
import { registerUser } from "../data/usersDB";
import { useNavigate, Link } from "react-router-dom";
import { notify } from "../utils/toast";

export default function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const result = await registerUser(formData.name, formData.email, formData.password);
      if (result.success) {
        notify.success(result.message);
        navigate("/");
      } else {
        notify.error(result.message);
      }
    } catch (error) {
      notify.error("Registration failed. Please try again.");
    }
  };

  return (
    <div className="auth-container">
      <div className="card" style={{ width: '100%', maxWidth: '450px', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--primary)', marginBottom: '8px', fontSize: '2.5rem' }}>Join Us !</h1>
        <p style={{ opacity: 0.7, marginBottom: '32px', marginTop: 0 }}>Create your free account</p>
        <form onSubmit={handleSignup} className="form-group">
          <input type="text" placeholder="Full Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
          <input type="email" placeholder="Email Address" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
          <input type="password" placeholder="Password (Min 6 chars)" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} minLength="6" required />
          <button type="submit" className="btn-primary" style={{ marginTop: '16px' }}>Register</button>
        </form>
        <p style={{ marginTop: '32px', fontSize: '0.95rem' }}>Already a member? <Link to="/">Login</Link></p>
      </div>
    </div>
  );
}