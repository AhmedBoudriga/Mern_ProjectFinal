import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';

export default function Navbar() {
  const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '14px 20px' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Polytech Portal -- MERN S7</h1>
          <p style={{ fontSize: '0.8rem', color: '#93c5fd' }}>React Router SPA & Communication Axios</p>
        </div>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <NavLink to="/" end className={linkClass}>Accueil</NavLink>
          <NavLink to="/articles" className={linkClass}>Articles (API)</NavLink>

          {user ? (
            <>
              <NavLink to="/nouveau" className={linkClass}>+ Publier</NavLink>
              <button
                onClick={handleLogout}
                style={{ background: '#dc2626', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
              >
                Logout ({user.name})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Connexion</NavLink>
              <NavLink to="/register" className={linkClass}>Inscription</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}