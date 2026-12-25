// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAFkfpljmBh61I5nCCYJHPvltL8vqRv_SI",
  authDomain: "stockwise-woc.firebaseapp.com",
  projectId: "stockwise-woc",
  storageBucket: "stockwise-woc.firebasestorage.app",
  messagingSenderId: "632797336727",
  appId: "1:632797336727:web:4b653bff45830e03ab05d2",
  measurementId: "G-BL7VWD98G5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
