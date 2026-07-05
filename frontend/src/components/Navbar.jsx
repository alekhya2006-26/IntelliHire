import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { QrCode, LogOut, LayoutDashboard } from 'lucide-react';
import GDGLogo from './GDGLogo';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
      <div className="container flex items-center justify-between" style={{ height: '70px' }}>
        <div className="flex items-center gap-3">
          <GDGLogo size={32} />
          <h2 style={{ marginBottom: 0, fontSize: '1.25rem', color: 'white' }}>GDG-Attendance</h2>
        </div>

        <div className="flex items-center gap-4">
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Hello, <b style={{ color: 'white' }}>{user.username || 'User'}</b>
          </span>
          
          <Link to="/scanner" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
            <QrCode size={18} />
            <span className="hidden sm:inline">Scan</span>
          </Link>

          {user.role === 'admin' && (
            <Link to="/admin" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
              <LayoutDashboard size={18} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}

          <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
