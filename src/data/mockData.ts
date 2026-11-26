import { Plant, JournalEntry, Reminder, Task } from '../types';

export const initialPlants: Plant[] = [
  {
    id: 'p-1',
    name: 'پتوس سلطنتی',
    species: 'Epipremnum aureum',
    wateringDays: 7,
    sunlight: 'Indirect',
    notes: 'بسیار مقاوم، تصفیه‌کننده هوا و مناسب محیط اداری و خانگی.',
    image: '/__l5e/assets-v1/459d47c5-f16d-4fab-a010-5ab0d6e5f8eb/prototype-education.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'p-2',
    name: 'فیکوس الاستیکا',
    species: 'Ficus elastica',
    wateringDays: 10,
    sunlight: 'Direct',
    notes: 'برگ‌های واکسی و براق. نیاز به نور غیرمستقیم روشن.',
    image: '/__l5e/assets-v1/37676bb5-fabf-42e6-97a0-a98cdbd1de16/prototype-workplace.jpg',
    created_at: new Date().toISOString()
  },
  {
    id: 'p-3',
    name: 'سانسیوریا شمشیری',
    species: 'Sansevieria trifasciata',
    wateringDays: 14,
    sunlight: 'Low light',
    notes: 'مقاوم در برابر کم‌آبی و کم‌نوری، تولید اکسیژن در شب.',
    image: '/__l5e/assets-v1/ee055612-0d60-456e-b148-d6c54a724bcf/prototype-food.jpg',
    created_at: new Date().toISOString()
  }
];

export const initialJournal: JournalEntry[] = [
  {
    id: 'j-1',
    plantId: 'p-1',
    note: 'برگ‌های جدید با خطوط طلایی ظاهر شدند. رشد گیاه عالی است.',
    mood: 'growing',
    created_at: new Date().toISOString()
  },
  {
    id: 'j-2',
    plantId: 'p-2',
    note: 'آبیاری انجام شد و با دستمال مرطوب برگ‌ها تمیز شدند.',
    mood: 'blooming',
    created_at: new Date().toISOString()
  }
];

export const initialReminders: Reminder[] = [
  {
    id: 'r-1',
    plantId: 'p-1',
    title: 'آبیاری پتوس سلطنتی',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    completed: false,
    created_at: new Date().toISOString()
  },
  {
    id: 'r-2',
    plantId: 'p-2',
    title: 'کوددهی فیکوس الاستیکا',
    dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    completed: false,
    created_at: new Date().toISOString()
  }
];

export const initialTasks: Task[] = [
  {
    id: 't-1',
    title: 'تعویض خاک گلدان‌های بالکن',
    completed: false,
    created_at: new Date().toISOString()
  }
];
