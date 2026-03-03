import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ items, activeItem, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h1>Faculty<br />Management</h1>
        <span style={{ display: 'block', marginTop: '4px' }}>System</span>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">{initials}</div>
        <div className="user-name">{user?.fullName}</div>
        <div className="user-role">{user?.role}</div>
        <div className="user-dept">{user?.department}</div>
      </div>

      <nav className="sidebar-nav">
        {items.map((section, si) => (
          <div key={si} style={{ marginBottom: '12px' }}>
            {section.label && <div className="nav-section-label">{section.label}</div>}
            {section.items.map((item, ii) => (
              <button
                key={ii}
                className={`nav-item ${activeItem === item.id ? 'active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <span style={{ fontSize: '1rem' }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <span>🚪</span>
          Sign Out
        </button>
      </div>
    </div>
  );
}
