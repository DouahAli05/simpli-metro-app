import React, { useState } from 'react';
import axios from 'axios';
import './UpdatePassword.css';

const UpdatePassword = () => {
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put('http://localhost:3010/auth/updatePassword', {
        email,
        currentPassword,
        newPassword
      });
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.error || "Erreur lors de la mise à jour");
    }
  };

  return (
    <div className="update-container">
      <form className="update-form" onSubmit={handleUpdate}>
        <h2>Modifier le mot de passe</h2>
        <input
          type="email"
          placeholder="Adresse email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Mot de passe actuel"
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Nouveau mot de passe"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          required
        />
        <button type="submit" className="primary-button">Mettre à jour</button>
      </form>
    </div>
  );
};

export default UpdatePassword;
