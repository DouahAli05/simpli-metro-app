import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Welcome from './Pages/Welcome';
import Login from './Pages/Login';
import Register from './Pages/Register';
import DeleteAccount from './Pages/DeleteAccount';
import UpdatePassword from './Pages/UpdatePassword';
import Accueil from './Pages/Accueil';
import Achat from './Pages/Achat';
import Confirmation from './Pages/Confirmation';
import FaceIDAuth from './Pages/FaceIDAuth';
import QrScanner from './components/QrScanner';
import Historique from './Pages/Historique';

import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <Routes>
        {/* Pages sans Navbar/Footer */}
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/faceid" element={<FaceIDAuth />} /> {/* 👈 déplacée ici */}

        {/* Pages avec Navbar/Footer */}
        <Route element={<Layout />}>
          <Route path="/home" element={<Accueil />} />
          <Route path="/achat/:ticketId" element={<Achat />} />
          <Route path="/delete" element={<DeleteAccount />} />
          <Route path="/update-password" element={<UpdatePassword />} />
          <Route path="/confirmation/:ticketId" element={<Confirmation />} />
          <Route path="/scan" element={<QrScanner />} />
          <Route path="/historique" element={<Historique />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
