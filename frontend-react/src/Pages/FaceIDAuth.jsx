import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as faceapi from "face-api.js";
import "./FaceIDAuth.css"; // ✅ Ton fichier CSS

const FaceIDAuth = () => {
  const videoRef = useRef(null);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [isFaceDetected, setIsFaceDetected] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadModels = async () => {
      try {
        await faceapi.nets.ssdMobilenetv1.loadFromUri("/models/ssd_mobilenetv1");
        await faceapi.nets.faceLandmark68Net.loadFromUri("/models/face_landmark_68");
        await faceapi.nets.faceRecognitionNet.loadFromUri("/models/face_recognition_model");
        console.log("✅ Modèles FaceAPI chargés !");
        setIsModelsLoaded(true);
      } catch (err) {
        console.error("❌ Erreur chargement modèles :", err);
        alert("Problème avec FaceID, redirection vers la connexion classique.");
        navigate("/login");
      }
    };
    loadModels();
  }, [navigate]);

  useEffect(() => {
    if (isModelsLoaded) {
      navigator.mediaDevices
        .getUserMedia({ video: true })
        .then((stream) => {
          videoRef.current.srcObject = stream;
        })
        .catch((err) => {
          console.error("❌ Erreur accès caméra :", err);
          alert("Impossible d'accéder à la caméra, redirection.");
          navigate("/login");
        });
    }
  }, [isModelsLoaded, navigate]);

  const detectFace = async () => {
    if (!isModelsLoaded) return;
    const detection = await faceapi
      .detectSingleFace(videoRef.current)
      .withFaceLandmarks()
      .withFaceDescriptor();
    if (detection) {
      console.log("✅ Visage détecté !");
      setIsFaceDetected(true);
    } else {
      console.warn("⏳ Aucun visage détecté pour l'instant...");
      setIsFaceDetected(false);
    }
  };

  useEffect(() => {
    let interval;
    if (isModelsLoaded) {
      interval = setInterval(detectFace, 1000); 
    }
    return () => clearInterval(interval);
  }, [isModelsLoaded]);

  const handleRegister = async () => {
    if (!isFaceDetected) {
      alert("Aucun visage détecté !");
      return;
    }
    alert("✅ Visage enregistré avec succès !");
    navigate("/home");
  };

  return (
    <div className="faceid-container">
      <h2 className="title">FaceID</h2>
      <video ref={videoRef} autoPlay muted width="320" height="240" className="video"></video>

      <button
        className="btn-register"
        disabled={!isFaceDetected}
        onClick={handleRegister}
      >
        Enregistrer mon visage
      </button>

      <button
        className="btn-secondary"
        onClick={() => navigate("/login")}
      >
        Passer (Connexion classique)
      </button>
    </div>
  );
};

export default FaceIDAuth;
