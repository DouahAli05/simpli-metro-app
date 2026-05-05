import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ChatWidget from '../components/ChatWidget';
import Slider from 'react-slick';
import './Accueil.css';

function Accueil() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    setLoading(true);
    axios.get('http://localhost:3010/tickets')
      .then(res => {
        setTickets(res.data);
        setError(null);
      })
      .catch(err => {
        console.error('Erreur chargement tickets:', err);
        setError('Impossible de charger les billets pour le moment.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAcheter = (ticketId) => {
    navigate(`/achat/${ticketId}`);
  };

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 600,
    slidesToShow: Math.min(3, tickets.length),
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    arrows: true,
    responsive: [
      { breakpoint: 900, settings: { slidesToShow: 2 } },
      { breakpoint: 600, settings: { slidesToShow: 1 } },
    ]
  };

  const backgroundStyle = {
    backgroundColor: '#f4f4f4',
    minHeight: '100vh',
    padding: '2rem',
    paddingBottom: '120px'
  };


  return (
    <main className="accueil-container">
      <h1 className="accueil-title">Billets disponibles</h1>

      {loading && <p className="message-info">Chargement des billets...</p>}
      {error && <p className="message-error">{error}</p>}

      {!loading && !error && tickets.length > 0 && (
        <>
          <section className="slider-section">
            <Slider {...sliderSettings}>
              {tickets.map(ticket => (
                <div key={ticket.id} className="ticket-card">
                  <img
                    src="/simpli.png"
                    alt={ticket.titre}
                    className="card-image"
                  />
                  <h3>{ticket.titre}</h3>
                  <p className="prix">{ticket.prix} $</p>
                  <button
                    className="btn-acheter"
                    onClick={() => handleAcheter(ticket.id)}
                  >
                    Acheter
                  </button>
                </div>
              ))}
            </Slider>
          </section>

          <section className="ticket-grid">
            {tickets.map(ticket => (
              <article key={ticket.id} className="ticket-card">
                <img
                  src="/simpli.png"
                  alt={ticket.titre}
                  className="card-image"
                />
                <div className="ticket-info">
                  <h3>{ticket.titre}</h3>
                  <p>{ticket.description}</p>
                  <p className="prix">{ticket.prix} $</p>
                  <button
                    onClick={() => handleAcheter(ticket.id)}
                    className="btn-acheter"
                  >
                    Acheter
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {!loading && !error && tickets.length === 0 && (
        <p className="message-info">Aucun billet disponible pour le moment.</p>
      )}

      {user && <ChatWidget userId={user.id} />}
    </main>
  );
}

export default Accueil;
