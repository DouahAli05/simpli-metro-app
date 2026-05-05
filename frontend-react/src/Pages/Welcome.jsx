import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();

  const handleGuest = () => {
    localStorage.setItem('guestMode', 'true');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/home');
  };


  const backgroundStyle = {
    backgroundImage: `url(${process.env.PUBLIC_URL}/images/stm-bg.png)`, 
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  return (
    <div style={backgroundStyle}>
      <div className="welcome-card">
        <h1 className="title">Bienvenue sur <span>Simplimétro</span></h1>
        <div className="button-group">
          <button onClick={() => navigate('/login')}>Se connecter</button>
          <button onClick={() => navigate('/register')}>S’inscrire</button>
          <button className="guest" onClick={handleGuest}>Continuer en tant qu’invité</button>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
