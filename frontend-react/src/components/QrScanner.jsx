// src/components/QrScanner.jsx

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';
import jsQR from 'jsqr';
import axios from 'axios';

export default function QrScanner() {
  const [message, setMessage] = useState('');
  const html5QrCodeRef = useRef(null);
  const startedRef    = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const qrRegionId = 'html5qr-code-full-region';
    const html5QrCode = new Html5Qrcode(qrRegionId);
    html5QrCodeRef.current = html5QrCode;

    html5QrCode
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        decodedText => handleDecode(decodedText),
        _error => {}
      )
      .catch(err => {
        console.warn('Caméra indisponible :', err);
        setMessage('Caméra indisponible, vous pouvez uploader une image.');
      });
  }, []);

  const handleDecode = async (decodedText) => {
    setMessage(`Données lues : ${decodedText}`);
    // stop
    try {
      const scanner = html5QrCodeRef.current;
      if (scanner.getState() === Html5QrcodeScannerState.SCANNING) {
        await scanner.stop();
      }
    } catch {}
    // validate backend
    try {
      const res = await axios.post('http://localhost:3010/tickets/validate', { qrData: decodedText });
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || err.message);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return setMessage('Aucun fichier sélectionné');
    setMessage('Analyse de l’image…');

    const reader = new FileReader();
    reader.onload = () => {
      // crée une image temporaire
      const img = new Image();
      img.onload = () => {
        // dessine sur canvas
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        // extrait les pixels
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        // decode avec jsQR
        const code = jsQR(imageData.data, canvas.width, canvas.height);
        if (code && code.data) {
          handleDecode(code.data);
        } else {
          setMessage('Aucun QR détecté dans l’image.');
        }
      };
      img.onerror = () => {
        setMessage('Impossible de charger l’image.');
      };
      img.src = reader.result;
    };
    reader.onerror = () => {
      setMessage('Erreur lecture du fichier.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <h2>Scanner un billet</h2>

      {/* caméra */}
      <div
        id="html5qr-code-full-region"
        style={{ width: '300px', height: '300px', margin: 'auto' }}
      />

      <p>— ou —</p>

      {/* upload */}
      <input
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
      />

      {message && (
        <p style={{ marginTop: '1rem' }}>
          <strong>Statut :</strong> {message}
        </p>
      )}
    </div>
  );
}
