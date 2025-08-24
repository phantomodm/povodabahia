

// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, PhoneAuthProvider, RecaptchaVerifier } from "firebase/auth";
import { getRemoteConfig, fetchAndActivate, getBoolean, getNumber, RemoteConfig } from "firebase/remote-config";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getMessaging } from "firebase/messaging";


// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

let remoteConfig: RemoteConfig | null = null;
let analytics;
let messaging = null;

if (typeof window !== 'undefined') {
    if ('serviceWorker' in navigator) {
      const queryString = 
        `apiKey=${firebaseConfig.apiKey}&authDomain=${firebaseConfig.authDomain}&projectId=${firebaseConfig.projectId}&storageBucket=${firebaseConfig.storageBucket}&messagingSenderId=${firebaseConfig.messagingSenderId}&appId=${firebaseConfig.appId}`;

      navigator.serviceWorker.register(`/firebase-messaging-sw.js?${queryString}`, { scope: '/' })
        .then((registration) => {
          console.log('Service Worker registration successful with scope: ', registration.scope);
          messaging = getMessaging(app);
        }).catch((err) => {
          console.log('Service Worker registration failed: ', err);
        });
    }
    
    remoteConfig = getRemoteConfig(app);
    remoteConfig.settings.minimumFetchIntervalMillis = process.env.NEXT_PUBLIC_APP_MODE === 'development' ? 0 : 3600000;
    
    // Default values for all feature flags and app settings
    remoteConfig.defaultConfig = {
      // General App Settings
      "dev_mode_enabled": true,
      "maintenance_mode_enabled": false,
      "povo_pay_enabled": true,
      "ad_serving_radius_km": 25,
      "global_ad_rate_multiplier": 2.5,
      "targeted_city_ad_rate_multiplier": 1.5,
      "ml_interest_inference_enabled": true,

      // --- Dating Module ---
      "dating_enabled": true,
      "dating_video_chat_enabled": true,
      "dating_caminhos_conectados_enabled": true,
      "dating_premium_tier_enabled": true,
      "dating_free_message_limit": 5,
      "dating_quizzes_json": JSON.stringify([
        {
          "id": "q_date_preference",
          "title": "Preferência de Encontro",
          "description": "Como você imagina um primeiro encontro ideal?",
          "questions": [
            {
              "id": "q1",
              "text": "Um primeiro encontro perfeito para mim é:",
              "options": [
                { "id": "q1o1", "text": "Um jantar romântico à luz de velas." },
                { "id": "q1o2", "text": "Um show de música ao vivo ou um barzinho animado." },
                { "id": "q1o3", "text": "Uma caminhada na praia ou uma trilha na natureza." },
                { "id": "q1o4", "text": "Uma visita a um museu ou galeria de arte." }
              ]
            }
          ]
        }
      ]),

      // --- Services & Vendor Module ---
      "services_enabled": true,
      "services_video_chat_enabled": true,
      "services_paid_consultations_enabled": false,
      "services_show_individual_workers_tab": true,
      "services_worker_enrolled_services_limit": 1,
      "vendor_subscription_enabled": true,
      "vendor_plan_price": "29.90",
      "vendor_plan_description": "Desbloqueie ferramentas para crescer seu negócio: receba pedidos, crie promoções e muito mais.",


      // --- Marketplace Module ---
      "marketplace_enabled": true,
      "marketplace_seller_dashboard_enabled": true,
      "seller_promotion_pay_at_creation_enabled": true,

      // --- Community & Social Modules ---
      "journalism_enabled": true,
      "forum_enabled": true,
      "social_feed_enabled": true,
      "social_feed_posts_per_page": 10
    };

    fetchAndActivate(remoteConfig);
    
    isSupported().then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    });
}


export { app, db, auth, remoteConfig, messaging, getBoolean, getNumber, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, PhoneAuthProvider, RecaptchaVerifier };
