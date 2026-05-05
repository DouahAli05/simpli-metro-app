import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom'; 
import './navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  let user = null;
  const userData = localStorage.getItem('user');

  try {
    if (userData && userData !== 'undefined') {
      user = JSON.parse(userData);
    }
  } catch (err) {
    console.error('Erreur JSON.parse(user) :', err);
    user = null;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.setItem('guestMode', 'true');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <img src="/images/logo-simpli.png" alt="Logo" className="logo-image" />
      </div>

      <ul className="navbar-links">
        <li><Link to="/home">Accueil</Link></li>
        {user ? (
          <>
            <li><NavLink to="/scan">Scanner un billet</NavLink></li>
            <li><NavLink to="/historique">Historique</NavLink></li>
          </>
        ) : (
          <>
            <li><Link to="/Register">Se connecter</Link></li>
            <li><NavLink to="/scan">Scanner un billet</NavLink></li>
          </>
        )}
      </ul>

      <div className="navbar-user">
        {user ? (
          <>
            Bonjour {user.email}
            <button className="btn-deconnecter" onClick={handleLogout}>Déconnexion</button>
          </>
        ) : (
          <>Invité
          <button className="btn-deconnecter" onClick={handleLogout}>Exit</button>
          </>
        )}
      </div>
    </nav>
  );
}
