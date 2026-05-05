import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Register.css';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Les mots de passe ne correspondent pas.");
       console.log("check failed");
      return;
    }

    try {
      await axios.post('http://localhost:3010/auth/signUp', {
        email,
        password
      });
      alert("Inscription réussie !");
      navigate('/faceid', { state: { email } });
    } catch (err) {
      console.error("Erreur détaillée :", err);
      alert("Erreur lors de l’inscription : " + (err.response?.data?.error || err.message));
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
      <form className="welcome-card" onSubmit={handleRegister}>
        <h2 className="title">Inscription</h2>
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
        <input
          type="password"
          placeholder="Confirmer le mot de passe"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          required
        />
        <button type="submit" className="primary">S’inscrire</button>

        <div className="links">
          <span>Déjà un compte ? </span>
          <Link to="/login">Se connecter</Link>
        </div>


        <button
          type="button"
          className="secondary"
          onClick={() => navigate('/faceid')}
        >
          Enregistrement FaceID
        </button>
      </form>
    </div>
  );
};

export default Register;
