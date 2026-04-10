import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      
      {/* Consistent Back Button */}
      <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', marginBottom: '24px', fontWeight: '600' }}>
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="card" style={{ borderTop: '4px solid var(--primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ display: 'flex', gap: '10px', alignItems: 'center', margin: 0 }}>
            <Sparkles size={28} style={{ color: 'var(--primary)' }}/> Your Profile
          </h2>
          <span className="badge" style={{ fontSize: '1rem', padding: '6px 16px' }}>{user.badge}</span>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '16px', backgroundColor: 'var(--input-bg)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <small style={{ opacity: 0.6, textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Name</small>
            <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>{user.name}</p>
          </div>
          
          <div style={{ padding: '16px', backgroundColor: 'var(--input-bg)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <small style={{ opacity: 0.6, textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Email Address</small>
            <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>{user.email}</p>
          </div>
        </div>
      </div>

    </div>
  );
}