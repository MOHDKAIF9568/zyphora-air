import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp,
  getDoc,
  setDoc,
  orderBy,
  limit
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../lib/firebase';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const getServices = async () => {
  const path = 'services';
  try {
    const q = query(collection(db, path));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const createBooking = async (bookingData: any) => {
  const path = 'bookings';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...bookingData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getMyBookings = (callback: (data: any[]) => void) => {
  const path = 'bookings';
  let unsubSnap: (() => void) | undefined;
  
  const unsubAuth = onAuthStateChanged(auth, (user) => {
    if (unsubSnap) unsubSnap();
    if (!user) {
      callback([]);
      return;
    }
    
    const q = query(collection(db, path), where('customerId', '==', user.uid));
    unsubSnap = onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  });

  return () => {
    unsubAuth();
    if (unsubSnap) unsubSnap();
  };
};

export const getAllBookings = (callback: (data: any[]) => void) => {
  const path = 'bookings';
  let unsubSnap: (() => void) | undefined;
  
  const unsubAuth = onAuthStateChanged(auth, (user) => {
    if (unsubSnap) unsubSnap();
    if (!user) {
      callback([]);
      return;
    }
    
    const q = query(collection(db, path));
    unsubSnap = onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      if (error.code === 'permission-denied') {
        console.warn('Permission denied for getAllBookings. User might not be Admin/Tech yet.');
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    });
  });

  return () => {
    unsubAuth();
    if (unsubSnap) unsubSnap();
  };
};

export const getTechnicianBookings = (techId: string, callback: (data: any[]) => void) => {
  const path = 'bookings';
  const q = query(collection(db, path), where('technicianId', '==', techId));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const updateBookingStatus = async (bookingId: string, status: string, extraData: any = {}) => {
  const path = `bookings/${bookingId}`;
  try {
    const ref = doc(db, 'bookings', bookingId);
    await updateDoc(ref, {
      status,
      ...extraData,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const sendChatMessage = async (bookingId: string, text: string, type: 'user' | 'ai' | 'tech') => {
  const path = 'chats';
  try {
    await addDoc(collection(db, path), {
      bookingId,
      senderId: auth.currentUser?.uid || 'system',
      text,
      type,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getChatMessages = (bookingId: string, callback: (messages: any[]) => void) => {
  const path = 'chats';
  let unsubSnap: (() => void) | undefined;
  
  const unsubAuth = onAuthStateChanged(auth, (user) => {
    if (unsubSnap) unsubSnap();
    if (!user) {
      callback([]);
      return;
    }
    
    const q = query(collection(db, path), where('bookingId', '==', bookingId));
    unsubSnap = onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a: any, b: any) => (a.timestamp?.seconds || 0) - (b.timestamp?.seconds || 0));
      callback(messages);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  });

  return () => {
    unsubAuth();
    if (unsubSnap) unsubSnap();
  };
};

export const getNotifications = (callback: (notifs: any[]) => void) => {
  const path = 'notifications';
  let unsubSnap: (() => void) | undefined;
  
  const unsubAuth = onAuthStateChanged(auth, (user) => {
    if (unsubSnap) unsubSnap();
    if (!user) {
      callback([]);
      return;
    }
    
    const q = query(collection(db, path), where('userId', '==', user.uid));
    unsubSnap = onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  });

  return () => {
    unsubAuth();
    if (unsubSnap) unsubSnap();
  };
};

export const createNotification = async (userId: string, title: string, message: string) => {
  const path = 'notifications';
  try {
    await addDoc(collection(db, path), {
      userId,
      title,
      message,
      read: false,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getMyNotifications = (uid: string, callback: (data: any[]) => void) => {
  const path = 'notifications';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(notifications);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const getTechnicianProfile = async (techId: string) => {
  try {
    const snap = await getDoc(doc(db, 'technicians', techId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `technicians/${techId}`);
  }
};

export const updateTechnicianProfile = async (techId: string, data: any) => {
  const path = `technicians/${techId}`;
  try {
    const ref = doc(db, 'technicians', techId);
    await updateDoc(ref, {
      ...data,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const getTransactions = (userId: string, callback: (data: any[]) => void) => {
  const path = 'transactions';
  const q = query(collection(db, path), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
    callback(docs.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0)));
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const registerTechnician = async (userId: string, data: any) => {
  try {
    await setDoc(doc(db, 'technicians', userId), {
      ...data,
      status: 'online',
      rating: 5,
      completedJobs: 0,
      experience: 1,
      walletBalance: 0,
      earningsTotal: 0,
      commissionRate: 15,
      kycStatus: 'pending',
      createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `technicians/${userId}`);
  }
};

export const assignTechnicianToBooking = async (bookingId: string, technicianId: string, technicianName: string) => {
  const path = `bookings/${bookingId}`;
  try {
    const ref = doc(db, 'bookings', bookingId);
    await updateDoc(ref, {
      technicianId,
      technicianName,
      status: 'confirmed',
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const updateTechnicianLocation = async (techId: string, latitude: number, longitude: number) => {
  const path = `technicians/${techId}/location/current`;
  try {
    const ref = doc(db, 'technicians', techId);
    await updateDoc(ref, {
      location: {
        lat: latitude,
        lng: longitude,
        updatedAt: serverTimestamp()
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const listenToTechnicianLocation = (techId: string, callback: (location: any) => void) => {
  const path = `technicians/${techId}`;
  return onSnapshot(doc(db, 'technicians', techId), (snap) => {
    if (snap.exists()) {
      callback(snap.data().location);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

export const updateBookingPayment = async (bookingId: string, paymentId: string, status: 'paid' | 'failed') => {
  const path = `bookings/${bookingId}`;
  try {
    const ref = doc(db, 'bookings', bookingId);
    const updateData: any = {
      paymentStatus: status,
      paymentId: paymentId,
      updatedAt: serverTimestamp()
    };
    
    if (status === 'paid') {
      updateData.status = 'confirmed';
    }

    await updateDoc(ref, updateData);
    
    // Create transaction record
    const bookingSnap = await getDoc(ref);
    if (bookingSnap.exists() && status === 'paid') {
      const data = bookingSnap.data();
      await addDoc(collection(db, 'transactions'), {
        userId: data.customerId,
        bookingId,
        amount: data.totalAmount,
        type: 'payment',
        status: 'success',
        timestamp: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const addReview = async (bookingId: string, reviewData: { rating: number; comment: string; userName: string }) => {
  const path = 'reviews';
  try {
    await addDoc(collection(db, path), {
      ...reviewData,
      bookingId,
      userId: auth.currentUser?.uid,
      createdAt: serverTimestamp()
    });
    
    // Update booking with review ref
    await updateDoc(doc(db, 'bookings', bookingId), {
      hasReview: true,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getAllUsers = async () => {
  const techs = await getDocs(collection(db, 'technicians'));
  const admins = await getDocs(collection(db, 'admins'));
  const customers = await getDocs(collection(db, 'users'));
  
  const techList = techs.docs.map(doc => ({ id: doc.id, ...doc.data(), role: 'technician' }));
  const adminList = admins.docs.map(doc => ({ id: doc.id, ...doc.data(), role: 'admin' }));
  const customerList = customers.docs.map(doc => ({ id: doc.id, ...doc.data(), role: 'customer' }));
  
  return [...techList, ...adminList, ...customerList];
};

export const blockUser = async (userId: string, isBlocked: boolean) => {
  try {
    // Determine which collection the user is in
    const collections = ['users', 'technicians', 'admins'];
    for (const coll of collections) {
      const ref = doc(db, coll, userId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, { isBlocked, updatedAt: serverTimestamp() });
        break;
      }
    }
  } catch (error) {
    console.error('Error blocking user:', error);
  }
};

export const getAllServicesRealtime = (callback: (data: any[]) => void) => {
  const path = 'services';
  const q = query(collection(db, path));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const updateServiceDetails = async (serviceId: string, data: any) => {
  const path = `services/${serviceId}`;
  try {
    const ref = doc(db, 'services', serviceId);
    await setDoc(ref, {
      ...data,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const deleteService = async (serviceId: string) => {
  const path = `services/${serviceId}`;
  try {
    // In actual production we might want to just flag as deleted
    const ref = doc(db, 'services', serviceId);
    await updateDoc(ref, { isActive: false, deletedAt: serverTimestamp() });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const getContentSettings = (callback: (data: any[]) => void) => {
  const path = 'content';
  const q = query(collection(db, path));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const updateContentSetting = async (contentId: string, data: any) => {
  const path = `content/${contentId}`;
  try {
    const ref = doc(db, 'content', contentId);
    await setDoc(ref, {
      ...data,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const broadcastNotification = async (title: string, message: string, targetRole: 'all' | 'customer' | 'technician' = 'all') => {
  const users = await getAllUsers();
  const targets = targetRole === 'all' ? users : users.filter(u => u.role === targetRole);
  
  const promises = targets.map(u => createNotification(u.id, title, message));
  await Promise.all(promises);
};

export const getAISettings = (callback: (data: any) => void) => {
  const path = 'settings';
  const ref = doc(db, 'settings', 'ai_neural_core');
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? snap.data() : { 
      chatPersonality: 'professional', 
      basePrompt: 'You are the Zyphora AI Assistant. You are professional, helpful and efficient.', 
      enableDiagnostics: true,
      voiceGreeting: 'Hello, I am the Zyphora AI Assistant. How can I help you with your AC service today?',
      autoCallOnBooking: false
    });
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

export const updateAISettings = async (data: any) => {
  const path = 'settings/ai_neural_core';
  try {
    const ref = doc(db, 'settings', 'ai_neural_core');
    await setDoc(ref, {
      ...data,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const submitReview = async (bookingId: string, rating: number, comment: string) => {
  const path = 'reviews';
  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    const bookingSnap = await getDoc(bookingRef);
    const booking = bookingSnap.data();

    // Create review
    await addDoc(collection(db, path), {
      bookingId,
      userId: auth.currentUser?.uid,
      userName: auth.currentUser?.displayName,
      rating,
      comment,
      serviceTitle: booking?.serviceTitle,
      createdAt: serverTimestamp()
    });

    // Mark booking as reviewed
    await updateDoc(bookingRef, {
      hasReview: true,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const getReviewsRealtime = (callback: (data: any[]) => void) => {
  const path = 'reviews';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, (error) => {
    // Fail gracefully for permissions
  });
};

export const logAICall = async (bookingId: string, type: 'confirmation' | 'reminder', status: 'success' | 'failed') => {
  const path = 'ai_calls';
  try {
    await addDoc(collection(db, path), {
      bookingId,
      type,
      status,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const getAICalls = (callback: (calls: any[]) => void) => {
  const path = 'ai_calls';
  const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(10));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, (error) => {
    // Silent fail for permissions
  });
};

export const getAllTransactions = (callback: (data: any[]) => void) => {
  const path = 'transactions';
  const q = query(collection(db, path));
  return onSnapshot(q, (snapshot) => {
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(docs.sort((a: any, b: any) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0)));
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const getPaymentSettings = (callback: (data: any[]) => void) => {
  const path = 'settings';
  const q = query(collection(db, path));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const updatePaymentSetting = async (provider: string, data: any) => {
  const path = `settings/${provider}`;
  try {
    const ref = doc(db, 'settings', provider);
    await setDoc(ref, {
      ...data,
      provider,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};
