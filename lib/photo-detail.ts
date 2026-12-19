import type { GalleryItem } from "./gallery";

// "Lenta" ko'rinishida surat joyida ochilganda API qaytaradigan ma'lumot.
export type PhotoDetail = {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  author: { name: string; username: string };
  likes: number;
  liked: boolean;
  award: string | null;
  loggedIn: boolean;
  canDelete: boolean;
  canAward: boolean;
  comments: { id: string; body: string; date: string; author: { name: string; username: string; role: string }; canDelete: boolean }[];
  more: GalleryItem[];
};
