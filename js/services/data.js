import { initializeApp } from 'firebase/app';
import { getAuth, sendPasswordResetEmail } from "firebase/auth";
import { getDatabase, ref, get, set} from "firebase/database";

const appId = "online-portfolio-cms";
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
;
export async function initializeFirebaseAndAuth() {
    return { auth, db };
}

export async function saveResumeData(path, data) {
    if (!path) throw new Error("saveResumeData: path is required");
    if (!data) throw new Error("saveResumeData: data is required");
    const dataRef = ref(db, path);
    await set(dataRef, data);
}

/**
 * Firebase hangs rather than rejects when the Realtime Database is
 * deactivated or unreachable. An unbounded `await` here means the JSON
 * fallback below is never reached — the user sees a spinner forever.
 * 4s is generous for a working connection and short enough to stay usable.
 */
const FIREBASE_TIMEOUT_MS = 4000;

const withTimeout = (promise, label) =>
    Promise.race([
        promise,
        new Promise((_, reject) =>
            setTimeout(
                () => reject(new Error(`${label} timed out after ${FIREBASE_TIMEOUT_MS}ms`)),
                FIREBASE_TIMEOUT_MS
            )
        ),
    ]);

export async function loadResume() {
    try {
        const data = await firebaseResumeData();
        if (data) return data;
    } catch (err) {
        console.warn('[data] Firebase resume unavailable, using local copy:', err.message);
    }
    return jsonFileResumeData();
}

async function firebaseResumeData() {
    const database = getDatabase()
    const resumeRef = ref(database, 'resume');
    const snapshot = await withTimeout(get(resumeRef), 'resume read');
    const data = snapshot.val();
    return data;
}

async function jsonFileResumeData() {
    const response = await fetch("/content/resume.json");
    if (!response.ok) throw new Error(`Failed to load content/resume.json (${response.status})`);
    return response.json();
}

export async function loadMediaAssets() {
    const database = getDatabase()
    const mediaRef = ref(database, 'assets');
    const snapshot = await get(mediaRef);
    const data = snapshot.val();
    return Array.isArray(data) ? data : [];
}

export async function saveMediaAssets(assets) {
    if (!assets) throw new Error("Assets data is required");
    const dataRef = ref(db, "assets");
    await set(dataRef, assets);
}

const DEFAULT_CONFIG = {
    siteTitle: 'Sobodh Jagaran | Full-Stack Developer & Systems Architect',
    siteDescription: "Sobodh Jagaran: Don't Just Write Code. Architect Reliability. Polyglot Full-Stack Developer and Systems Architect with 10+ years of experience in Java, C#, Angular, and robust system automation.",
    gaId: '',
    maintenanceMode: false
};

export async function loadConfig() {
    try {
        const configRef = ref(db, 'config');
        const snapshot = await withTimeout(get(configRef), 'config read');
        if (snapshot.exists()) return snapshot.val();
    } catch (err) {
        console.warn('[data] Firebase config unavailable, using defaults:', err.message);
    }
    return { ...DEFAULT_CONFIG };
}

export async function saveConfig(config) {
    if (!config) throw new Error("Config data is required");
    const dataRef = ref(db, "config");
    await set(dataRef, config);
}

export const handlePasswordReset = async () => {
    const auth = getAuth();
    const email = auth.currentUser?.email;
    if (!email) throw new Error('No authenticated email is available');
    await sendPasswordResetEmail(auth, email);
};
