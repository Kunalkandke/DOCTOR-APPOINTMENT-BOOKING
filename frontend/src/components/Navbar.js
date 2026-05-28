import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  const handleLogout = () => { logout(); navigate('/'); };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <div className="logo-icon">
            <div className="logo-cross">+</div>
            <div className="logo-pulse-ring"></div>
          </div>
          <div className="logo-text">
            <span className="logo-main">Medi</span><span className="logo-accent">Book</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="nav-links">
          <Link to="/" className={`nav-link ${isActive('/')}`}>Home</Link>
          <Link to="/doctors" className={`nav-link ${isActive('/doctors')}`}>Doctors</Link>
          {user && <Link to="/my-appointments" className={`nav-link ${isActive('/my-appointments')}`}>My Appointments</Link>}
          {isAdmin && <Link to="/admin" className={`nav-link ${isActive('/admin')}`}>Admin Panel</Link>}
        </div>

        {/* Auth buttons */}
        <div className="nav-actions">
          {user ? (
            <div className="user-menu">
              <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
              <span className="user-name">{user.name?.split(' ')[0]}</span>
              <button className="btn-secondary" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-secondary nav-btn">Login</Link>
              <Link to="/register" className="btn-primary nav-btn">Sign Up</Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className={`hamburger ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)}>
          <span></span><span></span><span></span>
        </button>
      </div>

      {/* Mobile menu */}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <Link to="/" className="mobile-link">Home</Link>
        <Link to="/doctors" className="mobile-link">Doctors</Link>
        {user && <Link to="/my-appointments" className="mobile-link">My Appointments</Link>}
        {isAdmin && <Link to="/admin" className="mobile-link">Admin Panel</Link>}
        {user ? (
          <button className="btn-danger mobile-link" onClick={handleLogout}>Logout</button>
        ) : (
          <>
            <Link to="/login" className="mobile-link">Login</Link>
            <Link to="/register" className="btn-primary mobile-link">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
