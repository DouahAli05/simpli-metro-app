import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './Achat.css';

function Achat() {
  const { ticketId } = useParams();

  useEffect(() => {
    const lancerStripe = async () => {
      try {
        const res = await axios.post('http://localhost:3010/payment/create-checkout-session', {
          ticketId: parseInt(ticketId)
        });

        if (res.data.url) {
          window.location.href = res.data.url;
        } else {
          console.error('❌ Pas d\'URL retournée:', res.data);
        }
      } catch (err) {
        console.error('❌ Erreur appel Stripe:', err.response?.data || err.message);
      }
    };

    lancerStripe();
  }, [ticketId]);

  return (
    <div className="achat-container">
      <div className="achat-box">
        <h2>Redirection vers le paiement</h2>
        <p>Veuillez patienter pendant que nous vous redirigeons vers notre partenaire de paiement sécurisé...</p>
        <div className="loader"></div>
      </div>
    </div>
  );
}

export default Achat;
