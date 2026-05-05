import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import BuyTicket from './BuyTicket';
import './Confirmation.css';
import axios from 'axios';

export default function Confirmation() {
  const { ticketId } = useParams();
  const [montant, setMontant] = useState(null);
  const [mailEnvoye, setMailEnvoye] = useState(false);
  const [loading, setLoading] = useState(false);

  let userId = null;
  let userEmail = null;
  const userData = localStorage.getItem('user');

  if (userData) {
    try {
      const user = JSON.parse(userData);
      userId = user.id;
      userEmail = user.email;
    } catch (err) {
      console.error('Erreur parsing user localStorage :', err);
    }
  }


  useEffect(() => {
    const fetchTicketDetails = async () => {
      try {
        const res = await axios.get(`http://localhost:3010/tickets/${ticketId}`);
        if (res.data && res.data.prix) {
          setMontant(res.data.prix);
        }
      } catch (err) {
        console.error("❌ Erreur récupération du montant :", err);
      }
    };

    fetchTicketDetails();
  }, [ticketId]);

  const envoyerMailConfirmation = async () => {
    if (!userEmail) {
      alert("⚠️ Aucun email trouvé.");
      return;
    }

    if (!montant) {
      alert("⚠️ Montant du ticket non disponible.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3010/payment/send-confirmation', {
        ticketId,
        email: userEmail,
        montant
      });

      if (res.data.message) {
        setMailEnvoye(true);
        alert(`✅ Confirmation envoyée ! Montant : ${montant} USD`);
      }
    } catch (error) {
      console.error("❌ Erreur envoi mail confirmation :", error);
      alert("❌ Erreur lors de l'envoi de l'e-mail.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="confirmation-container">
      <div className="confirmation-box">
        <h2>Achat confirmé ✅</h2>
        <p>Merci pour votre confiance. Voici votre QR Code :</p>
        <BuyTicket userId={userId !== null ? userId : 0} ticketId={parseInt(ticketId, 10)} />

        {userId === null ? (
          <p style={{ color: 'orange' }}>QR Code généré pour un utilisateur invité.</p>
        ) : (
          !mailEnvoye && (
            <button
              className="btn-mail"
              onClick={envoyerMailConfirmation}
              disabled={loading || !montant}
            >
              {loading ? "Envoi en cours..." : "📧 Envoyer la confirmation par e-mail"}
            </button>
          )
        )}

        {mailEnvoye && (
          <p className="mail-sent">📩 Confirmation envoyée à {userEmail}</p>
        )}
      </div>
    </div>
  );
}
