export interface Plant {
  id: string;
  name: string;
  species: string;
  wateringDays: number;
  sunlight: 'Direct' | 'Indirect' | 'Low light';
  notes: string;
  image?: string;
  created_at?: string;
  updated_at?: string;
}

export interface JournalEntry {
  id: string;
  plantId: string;
  note: string;
  mood: 'shading' | 'growing' | 'blooming' | 'wilting';
  created_at?: string;
  updated_at?: string;
}

export interface Reminder {
  id: string;
  plantId: string;
  title: string;
  dueDate: string;
  completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface FlowerItem {
  id: string;
  name: string;
  persianName: string;
  category: 'رز' | 'ارکیده' | 'ساکولنت' | 'فصلی' | 'آپارتمانی';
  price: number;
  stock: number;
  minStock: number;
  light: 'کم' | 'متوسط' | 'زیاد';
  water: 'کم' | 'متوسط' | 'زیاد';
  status: 'موجود' | 'رو به اتمام' | 'ناموجود';
  image: string;
  created_at?: string;
  updated_at?: string;
}

export interface QuizQuestion {
  id: number;
  title: string;
  options: { label: string; scoreCategory: string; points: number }[];
}

export interface InventoryLog {
  id: string;
  flowerId: string;
  flowerName: string;
  action: 'ورود' | 'خروش' | 'برداشت' | 'ویرایش';
  quantity: number;
  date: string;
}
