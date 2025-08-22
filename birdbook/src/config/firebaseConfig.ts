// src/config/firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Sua configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBWdhHf88-Ise9K1yWF5mD-Zeop3Sma0zY",
  authDomain: "birdbook-ba16f.firebaseapp.com",
  projectId: "birdbook-ba16f",
  storageBucket: "birdbook-ba16f.firebasestorage.app",
  messagingSenderId: "1096875259512",
  appId: "1:1096875259512:web:cf7836afd89386d0055f8d",
  measurementId: "G-73PDNB0VLZ"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta serviços que você vai usar
export const auth = getAuth(app);
export const db = getFirestore(app);
