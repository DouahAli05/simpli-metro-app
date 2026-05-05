import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const res = await axios.post('http://localhost:3010/auth/login', {
      email,
      password
    });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    localStorage.removeItem('guestMode');

    alert("Connexion réussie !");
    navigate('/home');

  } catch (err) {
    console.error("Erreur connexion :", err.response?.data || err.message);
    alert("Échec de la connexion. Vérifiez vos informations.");
  }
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
      <form className="welcome-card" onSubmit={handleLogin}>
        <h2 className="title">Connexion</h2>

        <input
          type="email"
          placeholder="Adresse email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        <button type="submit" className="primary">Se connecter</button>

        <div className="links">
          <Link to="/register">Créer un compte</Link>
          <Link to="/update-password">Mot de passe oublié ?</Link>
        </div>

            <button
          type="button"
          className="secondary"
          onClick={() => {
            if (!email || !password) {
              alert("Entrez d'abord votre email et mot de passe !");
              return;
            }
            navigate('/faceid', { state: { email, password } }); // ✅ on passe email + mdp
          }}
        >
          Connexion FaceID
        </button>

      </form>
    </div>
  );
};

export default Login;
