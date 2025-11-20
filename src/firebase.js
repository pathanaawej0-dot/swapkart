import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDbIYoG9DbeuPYEgwjaStj35mZBiGmIO-M",
  authDomain: "swipkart-a98ee.firebaseapp.com",
  projectId: "swipkart-a98ee",
  storageBucket: "swipkart-a98ee.firebasestorage.app",
  messagingSenderId: "1007667712588",
  appId: "1:1007667712588:web:897bc8c9fdad81aaa3dae9",
  measurementId: "G-4H2KJ535EJ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
