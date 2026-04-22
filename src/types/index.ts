import { Timestamp } from 'firebase/firestore';

export interface Concert {
  id: string;
  userId: string;
  title: string;
  performer: string;
  genre: string;
  date: Timestamp;
  venue: string;
  seat: string;
  repertoire: string; // Keeping for legacy or general notes about program
  programList?: { title: string; youtubeLink?: string }[];
  notes: string;
  price?: number;
  duration?: number; // in minutes
  rating?: number; // 1-10
  coverUrl?: string; // Main visual image
  certUrl?: string; // Certification/Verification photo
  youtubeLinks?: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
}
