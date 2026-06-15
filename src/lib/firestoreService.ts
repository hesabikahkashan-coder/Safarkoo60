import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export interface ChatMessageSession {
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp?: any;
  model: string;
}

export interface RideBookingRecord {
  passengerId: string;
  passengerName: string;
  pickup: string;
  destination: string;
  fare: number;
  paymentMethod: string;
  driverName: string;
  status: string;
  timestamp?: any;
}

export interface RideReviewRecord {
  rating: number;
  comment: string;
  passengerName: string;
  timestamp?: any;
}

const executeWithRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> => {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 1) throw err;
    await new Promise((resolve) => setTimeout(resolve, delay));
    return executeWithRetry(fn, retries - 1, delay * 2);
  }
};

const saveToLocalStorageQueue = (key: string, data: any) => {
  try {
    const queue = JSON.parse(localStorage.getItem(key) || '[]');
    queue.push({ ...data, queuedAt: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(queue));
  } catch (err) {
    console.error(err);
  }
};

export const saveChatMessageToFirestore = async (session: ChatMessageSession) => {
  const payload = {
    ...session,
    timestamp: serverTimestamp() || new Date()
  };
  try {
    return await executeWithRetry(async () => {
      const docRef = await addDoc(collection(db, 'chatbot_messages'), payload);
      return docRef.id;
    });
  } catch (error) {
    saveToLocalStorageQueue('safarko_offline_chats_queue', session);
    return null;
  }
};

export const saveBookingToFirestore = async (record: RideBookingRecord) => {
  const payload = {
    ...record,
    timestamp: serverTimestamp() || new Date()
  };
  try {
    return await executeWithRetry(async () => {
      const docRef = await addDoc(collection(db, 'ride_bookings'), payload);
      return docRef.id;
    });
  } catch (error) {
    saveToLocalStorageQueue('safarko_offline_bookings_queue', record);
    return null;
  }
};

export const saveReviewToFirestore = async (record: RideReviewRecord) => {
  const payload = {
    ...record,
    timestamp: serverTimestamp() || new Date()
  };
  try {
    return await executeWithRetry(async () => {
      const docRef = await addDoc(collection(db, 'reviews'), payload);
      return docRef.id;
    });
  } catch (error) {
    saveToLocalStorageQueue('safarko_offline_reviews_queue', record);
    return null;
  }
};
