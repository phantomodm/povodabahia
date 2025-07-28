// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getRemoteConfig } from "firebase/remote-config";
import { getAnalytics, isSupported } from "firebase/analytics";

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

const remoteConfig = getRemoteConfig(app);
// TODO: Set remote config settings and default values

let analytics;
if (typeof window !== 'undefined' && isSupported()) {
  analytics = getAnalytics(app);
}


export { app, remoteConfig, analytics };
