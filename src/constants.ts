import { Service, FAQItem, Review } from './types';

export const SERVICES: Service[] = [
  {
    id: "1",
    title: "Foam & Power Jet AC Service",
    description: "2X dust removal with deep coil cleaning and filter washing for maximum cooling.",
    price: 599,
    icon: "Wind",
    category: "service",
    image: "https://images.unsplash.com/photo-1590486803833-ffc6f0861f3c?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "2",
    title: "Power Jet Cleaning",
    description: "Deep pressure washing for improved airflow and reduced electricity consumption.",
    price: 499,
    icon: "Zap",
    category: "service",
    image: "https://images.unsplash.com/photo-1621905252507-b35482cd8d14?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "3",
    title: "AC Gas Refilling",
    description: "Multi-point leak testing and nitrogen pressure checks before complete gas top-up.",
    price: 2800,
    icon: "Gauge",
    category: "repair",
    image: "https://images.unsplash.com/photo-1621905251149-13020683648e?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "4",
    title: "AC Installation",
    description: "Professional indoor and outdoor unit setup with safe wall mounting and wiring.",
    price: 1499,
    icon: "Home",
    category: "installation",
    image: "https://images.unsplash.com/photo-1599833719482-bc187978117a?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "5",
    title: "PCB Repair",
    description: "Expert circuit board diagnostics and component-level repairs for all brands.",
    price: 1500,
    icon: "Cpu",
    category: "repair",
    image: "https://images.unsplash.com/photo-1581094146881-20812303b109?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "6",
    title: "Water Leakage Repair",
    description: "Fixing drain pipe blockages and tray issues to prevent indoor water dripping.",
    price: 599,
    icon: "Droplets",
    category: "repair",
    image: "https://images.unsplash.com/photo-1558227691-41ea71d1f631?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "7",
    title: "Compressor Repair",
    description: "Heavy-duty compressor diagnostics and capacitor replacement.",
    price: 4000,
    icon: "Activity",
    category: "repair",
    image: "https://images.unsplash.com/photo-1621259182978-fbf9ad1326a3?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "8",
    title: "Anti-Rust Deep Cleaning",
    description: "Specialized coating to protect coils from corrosion and gas leakage.",
    price: 949,
    icon: "ShieldCheck",
    category: "service",
    image: "https://images.unsplash.com/photo-1590483734724-383b853b237d?auto=format&fit=crop&q=80&w=800"
  }
];

export const REVIEWS: Review[] = [
  {
    id: "r1",
    name: "Arjun Sharma",
    rating: 5,
    comment: "Excellent service! The power jet cleaning made a huge difference. Highly recommended for anyone in Sector 62.",
    location: "Noida Sector 62",
    date: "2 days ago"
  },
  {
    id: "r2",
    name: "Priya Verma",
    rating: 5,
    comment: "Very professional technicians. They arrived on time and fixed the gas leak quickly. Best AC service in Indirapuram.",
    location: "Indirapuram",
    date: "1 week ago"
  },
  {
    id: "r3",
    name: "Rohan Gupta",
    rating: 5,
    comment: "Great experience with Zyphora. The booking was seamless and the staff was polite. Professional tools were used.",
    location: "Noida Extension",
    date: "3 days ago"
  },
  {
    id: "r4",
    name: "Anjali Singh",
    rating: 5,
    comment: "Used their deep installation service for my new Split AC. Very clean work, no wires hanging. Impressed!",
    location: "Greater Noida",
    date: "5 days ago"
  },
  {
    id: "r5",
    name: "Vikram Mehta",
    rating: 5,
    comment: "The AI assistant actually helped me diagnose a water leak. Technician arrives within 45 mins. Incredible speed.",
    location: "Sector 137, Noida",
    date: "1 day ago"
  },
  {
    id: "r6",
    name: "Suresh Chandra",
    rating: 4,
    comment: "Reliable service for window ACs too. They did a thorough job with the foam wash. Cooling is back to normal.",
    location: "Ghaziabad",
    date: "4 days ago"
  },
  {
    id: "r7",
    name: "Meena Kumari",
    rating: 5,
    comment: "Technicians were very respectful of our home. They even wore shoe covers! Excellent attention to detail.",
    location: "Noida Sector 50",
    date: "6 days ago"
  },
  {
    id: "r8",
    name: "Rahul Deshmukh",
    rating: 5,
    comment: "Gas refilling was done perfectly. They double checked for leaks before leaving. Value for money guaranteed.",
    location: "Noida Extension",
    date: "1 week ago"
  },
  {
    id: "r9",
    name: "Sneha Kapoor",
    rating: 5,
    comment: "Zyphora is my go-to for AC maintenance. Their annual plan is a lifesaver for residents in Sector 121.",
    location: "Noida Sector 121",
    date: "2 weeks ago"
  },
  {
    id: "r10",
    name: "Amitabh Raj",
    rating: 4,
    comment: "Good service, a bit pricey but worth it for the quality. The 30-day warranty gives peace of mind.",
    location: "Greater Noida West",
    date: "3 days ago"
  },
  {
    id: "r11",
    name: "Deepika Padukone",
    rating: 5,
    comment: "Professional approach. The power jet cleaning is definitely better than local vendors. Highly recommended.",
    location: "Indirapuram, Ghaziabad",
    date: "4 days ago"
  },
  {
    id: "r12",
    name: "Shahrukh Khan",
    rating: 5,
    comment: "Excellent technicians. Knowledgeable and quick. They explained the issue before fixing it.",
    location: "Noida Sector 62",
    date: "1 day ago"
  },
  {
    id: "r13",
    name: "Ishan Kishan",
    rating: 5,
    comment: "Fantastic service! Booked at 10 AM, job done by 12 PM. Noida residents should definitely try Zyphora.",
    location: "Sector 137, Noida",
    date: "2 days ago"
  },
  {
    id: "r14",
    name: "Hardik Pandya",
    rating: 5,
    comment: "Top notch equipment. They don't make a mess. Very clean and professional service.",
    location: "Crossing Republik",
    date: "5 days ago"
  },
  {
    id: "r15",
    name: "Smriti Mandhana",
    rating: 5,
    comment: "The technician helped me understand why my AC was smelling. Deep foam cleaning solved it instantly.",
    location: "Noida Extension",
    date: "6 days ago"
  },
  {
    id: "r16",
    name: "Virat Kohli",
    rating: 5,
    comment: "Great experience. The AI call confirm was a nice touch. Felt very tech-forward and reliable.",
    location: "Gurgaon",
    date: "1 week ago"
  }
];

export const TRUST_STATS = [
  { label: 'Happy Customers', value: 10000, suffix: '+' },
  { label: 'Verified Techs', value: 500, suffix: '+' },
  { label: 'Average Rating', value: 4.9, suffix: '★' },
  { label: 'Service Coverage', value: 25, suffix: ' Sectors' }
];

export const FAQS: FAQItem[] = [
  {
    question: "How often should I service my AC?",
    answer: "For optimal performance and air quality, we recommend servicing your AC every 3-4 months, especially before the peak summer season."
  },
  {
    question: "What is included in Foam & Power Jet service?",
    answer: "It includes indoor & outdoor unit cleaning, coil cleaning with foam, 2X dust removal, filter cleaning, drain tray check, and gas pressure inspection."
  },
  {
    question: "Do you provide same-day repair?",
    answer: "Yes, we prioritize emergency repair requests and aim to provide doorstep support within 60 minutes for most locations in Noida."
  },
  {
    question: "Is gas refill included in basic servicing?",
    answer: "No, gas refilling is a separate service that includes leak testing and nitrogen pressure checks to ensure zero leakage in the future."
  },
  {
    question: "Do you repair both Split & Window ACs?",
    answer: "Yes, our experts are trained in all types of AC units including Split, Window, Inverter, and Centralized AC systems across all major brands."
  },
  {
    question: "Are your technicians verified?",
    answer: "Absolutely. Every partner on Zyphora undergoes rigorous background checks, technical training, and identity verification for your safety."
  },
  {
    question: "Do you provide a service warranty?",
    answer: "Yes, Zyphora Air provides a 30-day warranty on all service and repair work. If any issue persists, we fix it for free."
  }
];

export const CONTACT = {
  phone: "9568377210",
  email: "care@zyphora.air",
  address: "Sector 62, Noida, UP",
  whatsapp: "919568377210"
};

