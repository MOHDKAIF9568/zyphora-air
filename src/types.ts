
export interface Service {
  id: string;
  title: string;
  description: string;
  price: number;
  icon: string;
  category: "service" | "repair" | "installation";
  image?: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  location: string;
  date: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Technician {
  id: string;
  name: string;
  photo: string;
  rating: number;
  completedJobs: number;
  experience: number;
  specialization: string[];
  status: "online" | "offline" | "busy";
  walletBalance: number;
  earningsTotal: number;
  commissionRate: number;
  kycStatus: "pending" | "verified" | "rejected";
  phone: string;
  email: string;
}

export interface Transaction {
  id: string;
  userId: string;
  bookingId?: string;
  amount: number;
  type: 'earning' | 'withdrawal' | 'commission';
  status: 'pending' | 'completed' | 'failed';
  timestamp: any;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  acType: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  technicianId?: string;
  technicianName?: string;
  status: "pending" | "confirmed" | "on_the_way" | "in_progress" | "completed" | "cancelled";
  scheduledAt: any;
  timeSlot: string;
  totalAmount: number;
  notes?: string;
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  createdAt: any;
  updatedAt: any;
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  senderId: string;
  text: string;
  timestamp: any;
  type: 'user' | 'ai' | 'tech';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  timestamp: any;
}
