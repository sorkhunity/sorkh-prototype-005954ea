export interface Plant {
  id: string;
  name: string;
  species: string;
  wateringDays: number;
  sunlight: 'Direct' | 'Indirect' | 'Low light';
  notes: string;
  image?: string;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  plantId: string;
  note: string;
  mood: 'shading' | 'growing' | 'blooming' | 'wilting';
  created_at: string;
}

export interface Reminder {
  id: string;
  plantId: string;
  title: string;
  dueDate: string;
  completed: boolean;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
}
