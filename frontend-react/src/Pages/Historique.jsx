import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { QRCodeCanvas } from 'qrcode.react';
import './Historique.css';

export default function Historique() {
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);
  const [qrVisibleId, setQrVisibleId] = useState(null); 

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (!userData) {
        setError("Utilisateur non connecté.");
        return;
      }

      const parsedUser = JSON.parse(userData);
      if (!parsedUser?.id) {
        setError("Utilisateur non connecté.");
        return;
      }

      setUserId(parsedUser.id);

      axios.get(`http://localhost:3010/tickets/history/${parsedUser.id}`)
        .then(res => setHistory(res.data))
        .catch(err => {
          console.error(err);
          setError("Impossible de charger l’historique.");
        });

    } catch (err) {
      console.error("Erreur JSON.parse :", err);
      setError("Erreur lors de la récupération des informations utilisateur.");
    }
  }, []);

  if (error) {
    return (
      <div className="historique-container">
        <p className="message-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="historique-container">
      <h1>Mon historique de billets</h1>
      {history.length === 0 ? (
        <p className="message-info">Aucun billet trouvé.</p>
      ) : (
        <div className="historique-list">
          {history.map(b => (
            <div key={b.id} className="historique-item">
              <div className="historique-details">
                <strong>{new Date(b.date_achat).toLocaleString()}</strong> — {b.titre}
              </div>
              <div className="historique-status">
                Statut : <span className={`status-badge ${b.status}`}>{b.status}</span>
              </div>
              <button
                className="btn-qr"
                onClick={() => setQrVisibleId(prev => prev === b.id ? null : b.id)}
              >
                Voir QR
              </button>

              {qrVisibleId === b.id && b.qr_data && (
                <div style={{ marginTop: '1rem' }}>
                  <QRCodeCanvas value={b.qr_data} size={160} />
                </div>
              )}

              {qrVisibleId === b.id && !b.qr_data && (
                <p style={{ color: 'red' }}>QR Code non disponible.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
