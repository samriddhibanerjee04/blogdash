import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { notify } from "../utils/toast"; // <-- Import our custom toast utility
import { Sun, Moon, User, ChevronDown, History, LogOut } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // THE FIX: Added the confirmation toast here
  const handleLogout = () => {
    setIsDropdownOpen(false); // Close the dropdown menu immediately
    
    notify.confirm("Are you sure you want to log out?", () => {
      logout();
      navigate("/");
      notify.success("Logged out successfully!");
    });
  };

  return (
    <nav className="main-nav">
      <div className="nav-content">
        <Link to="/dashboard" className="nav-logo">BlogDash</Link>
        <div className="nav-actions">
          
          <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="icon-btn">
            {theme === "light" ? <Moon size={20}/> : <Sun size={20}/>}
          </button>

          {user ? (
            <div className="dropdown-container" ref={dropdownRef}>
              <button 
                className="icon-btn" 
                style={{ display: 'flex', gap: '6px', backgroundColor: 'var(--border-color)', padding: '6px 12px', borderRadius: '20px' }}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <User size={18} /> <ChevronDown size={16} />
              </button>

              {isDropdownOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    <span>Signed in as</span>
                    <strong>{user.name}</strong>
                  </div>
                  
                  <Link to="/profile" className="dropdown-item" onClick={() => setIsDropdownOpen(false)}>
                    <User size={16} /> Profile
                  </Link>
                  
                  <Link to="/history" className="dropdown-item" onClick={() => setIsDropdownOpen(false)}>
                    <History size={16} /> Post History
                  </Link>
                  
                  <button className="dropdown-item logout" onClick={handleLogout}>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/" className="nav-link">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}