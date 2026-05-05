// src/components/BuyTicket.jsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function BuyTicket({ userId, ticketId }) {
  const [qrImage, setQrImage] = useState(null);
  const [error, setError] = useState(null);
  const hasGenerated = useRef(false);

  useEffect(() => {
    if (hasGenerated.current) return;
    hasGenerated.current = true;

    const generateQr = async () => {
      try {
        const res = await axios.post('http://localhost:3010/tickets/buy', {
          user_id: userId !== null ? userId : null,
          ticket_id: ticketId !== null ? ticketId : null
        });

        setQrImage(res.data.qrImage);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      }
    };

    generateQr();
  }, [userId, ticketId]);

  if (error) return <p style={{ color: 'red' }}>Erreur : {error}</p>;
  if (!qrImage) return <p>⏳ Génération de votre billet…</p>;

  return <img src={qrImage} alt="QR Code billet" style={{ marginTop: '1rem' }} />;
}
