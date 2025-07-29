
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, AppleAuthProvider, PhoneAuthProvider, RecaptchaVerifier } from "firebase/auth";
import { getRemoteConfig, fetchAndActivate, getBoolean, getNumber, RemoteConfig } from "firebase/remote-config";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";


// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB2NIYUK1ysIffhUy1q_Yd0VxRhLfC9iKQ",
  authDomain: "povo-da-bahia-app.firebaseapp.com",
  projectId: "povo-da-bahia-app",
  storageBucket: "povo-da-bahia-app.firebasestorage.app",
  messagingSenderId: "268872386365",
  appId: "1:268872386365:web:37da84a61b9cef5271e754",
  measurementId: "G-L258SZR0HM"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

let remoteConfig: RemoteConfig | null = null;
let analytics;

if (typeof window !== 'undefined') {
    remoteConfig = getRemoteConfig(app);
    remoteConfig.settings.minimumFetchIntervalMillis = process.env.NEXT_PUBLIC_APP_MODE === 'development' ? 0 : 3600000;
    
    // Default values for all feature flags and app settings
    remoteConfig.defaultConfig = {
      // General App Settings
      "maintenance_mode_enabled": false,
      "povo_pay_enabled": true,

      // --- Dating Module ---
      "dating_enabled": true,
      "dating_video_chat_enabled": true,
      "dating_caminhos_conectados_enabled": true,
      "dating_premium_tier_enabled": true,
      "dating_free_message_limit": 5, // New configurable limit

      // --- Services Module ---
      "services_enabled": true,
      "services_video_chat_enabled": true,
      "services_paid_consultations_enabled": false,
      "services_show_individual_workers_tab": true,

      // --- Marketplace Module ---
      "marketplace_enabled": true,
      "marketplace_seller_dashboard_enabled": true,

      // --- Community & Social Modules ---
      "journalism_enabled": true,
      "forum_enabled": true,
      "social_feed_enabled": true
    };

    fetchAndActivate(remoteConfig);
    
    isSupported().then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    });
}


export { app, db, auth, remoteConfig, getBoolean, getNumber, GoogleAuthProvider, FacebookAuthProvider, AppleAuthProvider, PhoneAuthProvider, RecaptchaVerifier };
