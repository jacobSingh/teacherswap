export interface DateRange {
  startDate: string; // ISO date string
  endDate: string;   // ISO date string
}

export interface Listing {
  id: string;
  location: string;
  country: string;
  imageUrl: string; // Primary image (for backward compatibility)
  images?: string[]; // Array of all images
  title: string;
  description: string;
  rating: number;
  reviewCount: number;
  bedrooms: number;
  amenities: string[];
  hasCar: boolean;
  hasPetCare: boolean;
  teacher: {
    name: string;
    subject: string;
    gradeLevel: string;
  };
  availableDates: DateRange[]; // Array of date ranges
  userId: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  subject?: string;
  gradeLevel?: string;
  school?: string;
  bio?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  listingId?: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface SwapRequest {
  id: string;
  requesterId: string;
  listingId: string;
  status: 'pending' | 'accepted' | 'rejected';
  message: string;
  createdAt: string;
}

export interface Match {
  id: string;
  userId1: string;
  userId2: string;
  listing1Id: string;
  listing2Id: string;
  score: number;
  createdAt: string;
}
