// src/firebase.js
import {
    initializeApp
} from "firebase/app";
import {
    getMessaging,
    getToken,
    onMessage
} from "firebase/messaging";

const firebaseConfig = {
    apiKey: "AIzaSyDUQdlfXbQvBr-_cC10wzmcUAiZHY-Go4M",
    authDomain: "afaq-alsyola-app-new.firebaseapp.com",
    projectId: "afaq-alsyola-app-new",
    storageBucket: "afaq-alsyola-app-new.appspot.com",
    messagingSenderId: "866255544509",
    appId: "1:866255544509:web:2cd0a277378e822ef997d4",
    measurementId: "G-S7K44CRH6V",
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestPermission = async () => {
    try {
        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            console.warn("⚠️ Notification permission not granted");
            return null;
        }

        const token = await getToken(messaging, {
            vapidKey: "BC54ynzFKUltsPHey0SI1LzTQ1YgXczSuxpVjD-taIxjKNckS01ca3IQ8_icMbqCW1otYvPhU287-YC1Ip_AWrI",
        });

        if (token) {
            return token;
        } else {
            console.warn("⚠️ No FCM token received.");
            return null;
        }
    } catch (error) {
        console.error("❌ Error getting FCM token:", error);
        return null;
    }
};

export const listenForMessages = () => {
    onMessage(messaging, (payload) => {

        if (payload.notification) {
            const {
                title,
                body
            } = payload.notification;
            new Notification(title, {
                body,
                icon: "/logo192.png",
            });
        }

        if (payload.data) {
            console.log("🧾 Extra data:", payload.data);
        }
    });
};