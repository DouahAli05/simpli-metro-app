import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './DeleteAccount.css';

const DeleteAccount = () => {
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleDelete = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      await axios.delete('http://localhost:3010/auth/deleteAccount', {
        headers: {
          Authorization: `Bearer ${token}`
        },
        data: { password }
      });
      alert("Compte supprimé avec succès !");
      localStorage.removeItem('token');
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.error || "Erreur lors de la suppression");
    }
  };

  return (
    <div className="delete-container">
      <form className="delete-form" onSubmit={handleDelete}>
        <h2>Supprimer le compte</h2>
        <p>Entrez votre mot de passe pour confirmer la suppression :</p>
        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="danger-button">Supprimer mon compte</button>
      </form>
    </div>
  );
};

export default DeleteAccount;
