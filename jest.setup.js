// jest.setup.js
import 'react-native-gesture-handler/jestSetup';

jest.mock('@react-native-async-storage/async-storage', () =>
    require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('firebase/app', () => ({
    initializeApp: jest.fn(() => ({})),
}));

jest.mock('firebase/auth', () => ({
    getAuth: jest.fn(() => ({})),
    initializeAuth: jest.fn(() => ({})),
    getReactNativePersistence: jest.fn(),
    browserLocalPersistence: {},
    signInWithEmailAndPassword: jest.fn(),
    createUserWithEmailAndPassword: jest.fn(),
    signOut: jest.fn(),
}));

jest.mock('firebase/firestore', () => ({
    getFirestore: jest.fn(() => ({})),
    collection: jest.fn(() => ({})),
    doc: jest.fn(() => ({})),
    getDoc: jest.fn(),
    getDocs: jest.fn(),
    setDoc: jest.fn(),
    updateDoc: jest.fn(),
    addDoc: jest.fn(),
    query: jest.fn(),
    where: jest.fn(),
    orderBy: jest.fn(),
    limit: jest.fn(),
    Timestamp: {
        now: jest.fn(() => ({ toDate: () => new Date(), toMillis: () => Date.now() })),
        fromDate: jest.fn((date) => ({ toDate: () => date, toMillis: () => date.getTime() })),
    },
}));

jest.mock('@react-native-firebase/auth', () => () => ({
    signInWithEmailAndPassword: jest.fn(),
    createUserWithEmailAndPassword: jest.fn(),
    signOut: jest.fn(),
    onAuthStateChanged: jest.fn(),
    currentUser: {
        uid: 'test-user-id',
        email: 'test@example.com',
    },
}));

jest.mock('@react-native-firebase/firestore', () => () => ({
    collection: jest.fn(() => ({
        doc: jest.fn(() => ({
            get: jest.fn(),
            set: jest.fn(),
            update: jest.fn(),
        })),
        add: jest.fn(),
        where: jest.fn(() => ({
            get: jest.fn(),
        })),
    })),
}));
