import React, { useState, useEffect } from 'react';
import { 
  Sprout, Droplets, Sun, Calendar, Plus, Search, Filter, Trash2, Edit3, 
  CheckCircle, AlertTriangle, Heart, BookOpen, Sparkles, X, ChevronLeft, 
  ChevronRight, RefreshCw, Leaf, Bell, Settings
} from 'lucide-react';
import { Plant, JournalEntry, Reminder, Task } from './types';
import { initialPlants, initialJournal, initialReminders } from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState<'garden' | 'journal' | 'reminders' | 'ai'>('garden');
  const [plants, setPlants] = useState<Plant[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLight, setFilterLight] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Modals
  const [isAddPlantOpen, setIsAddPlantOpen] = useState(false);
  const [isAddJournalOpen, setIsAddJournalOpen] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // New Plant Form State
  const [newPlantName, setNewPlantName] = useState('');
  const [newPlantSpecies, setNewPlantSpecies] = useState('');
  const [newPlantWateringDays, setNewPlantWateringDays] = useState(7);
  const [newPlantSunlight, setNewPlantSunlight] = useState<'Direct' | 'Indirect' | 'Low light'>('Indirect');
  const [newPlantNotes, setNewPlantNotes] = useState('');

  // New Journal Form State
  const [newJournalPlantId, setNewJournalPlantId] = useState('');
  const [newJournalNote, setNewJournalNote] = useState('');
  const [newJournalMood, setNewJournalMood] = useState<'shading' | 'growing' | 'blooming' | 'wilting'>('growing');

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      // Try db or fallback to mock data
      let dbPlants: Plant[] = [];
      let dbJournal: JournalEntry[] = [];
      let dbReminders: Reminder[] = [];

      try {
        const resPlants = await (window as any).db?.query('plants', { order: { field: 'created_at', dir: 'desc' } });
        if (resPlants && resPlants.rows && resPlants.rows.length > 0) {
          dbPlants = resPlants.rows;
        } else {
          dbPlants = initialPlants;
          // Seed if empty
          for (const p of initialPlants) {
            await (window as any).db?.insert('plants', p).catch(() => {});
          }
        }
      } catch {
        dbPlants = initialPlants;
      }

      try {
        const resJournal = await (window as any).db?.query('journal', { order: { field: 'created_at', dir: 'desc' } });
        if (resJournal && resJournal.rows && resJournal.rows.length > 0) {
          dbJournal = resJournal.rows;
        } else {
          dbJournal = initialJournal;
        }
      } catch {
        dbJournal = initialJournal;
      }

      try {
        const resReminders = await (window as any).db?.query('reminders', { order: { field: 'created_at', dir: 'desc' } });
        if (resReminders && resReminders.rows && resReminders.rows.length > 0) {
          dbReminders = resReminders.rows;
        } else {
          dbReminders = initialReminders;
        }
      } catch {
        dbReminders = initialReminders;
      }

      setPlants(dbPlants);
      setJournal(dbJournal);
      setReminders(dbReminders);
      setLoading(false);
    } catch (err: any) {
      setError(err?.message || 'خطا در بارگذاری اطلاعات');
      setLoading(false);
    }
  };

  const handleCreatePlant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlantName.trim()) return;

    try {
      const newPlantData = {
        name: newPlantName,
        species: newPlantSpecies || 'نامشخص',
        watering_days: Number(newPlantWateringDays),
        sunlight: newPlantSunlight,
        notes: newPlantNotes,
        health: 'good',
        last_watered: new Date().toISOString().split('T')[0],
        image: '/__l5e/assets-v1/459d47c5-f16d-4fab-a010-5ab0d6e5f8eb/prototype-education.jpg',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      try {
        const created = await (window as any).db?.insert('plants', newPlantData);
        if (created) {
          setPlants(prev => [created, ...prev]);
        } else {
          setPlants(prev => [{ id: Date.now().toString(), ...newPlantData }, ...prev]);
        }
      } catch {
        setPlants(prev => [{ id: Date.now().toString(), ...newPlantData }, ...prev]);
      }

      setIsAddPlantOpen(false);
      setNewPlantName('');
      setNewPlantSpecies('');
      setNewPlantNotes('');
      showToast('گیاه جدید با موفقیت به باغچه شما افزوده شد!');
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleWaterPlant = async (plantId: string) => {
    const today = new Date().toISOString().split('T')[0];
    try {
      try {
        await (window as any).db?.update('plants', plantId, { last_watered: today, updated_at: new Date().toISOString() });
      } catch {}

      setPlants(prev => prev.map(p => p.id === plantId ? { ...p, last_watered: today } : p));
      showToast('آبیاری گیاه ثبت شد! 💧');
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleDeletePlant = async (plantId: string) => {
    if (!window.confirm('آیا از حذف این گیاه اطمینان دارید؟')) return;
    try {
      try {
        await (window as any).db?.remove('plants', plantId);
      } catch {}

      setPlants(prev => prev.filter(p => p.id !== plantId));
      if (selectedPlant?.id === plantId) setSelectedPlant(null);
      showToast('گیاه از لیست حذف شد.');
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleAddJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJournalNote.trim()) return;

    try {
      const entry = {
        plant_id: newJournalPlantId || plants[0]?.id || '1',
        note: newJournalNote,
        mood: newJournalMood,
        created_at: new Date().toISOString()
      };

      try {
        const created = await (window as any).db?.insert('journal', entry);
        if (created) setJournal(prev => [created, ...prev]);
        else setJournal(prev => [{ id: Date.now().toString(), ...entry }, ...prev]);
      } catch {
        setJournal(prev => [{ id: Date.now().toString(), ...entry }, ...prev]);
      }

      setIsAddJournalOpen(false);
      setNewJournalNote('');
      showToast('یادداشت روزانه ثبت شد 🌿');
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleAskAi = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiResponse('');
    try {
      let ans = '';
      try {
        ans = await (window as any).ai?.generate(`شما دستیار هوشمند مراقبت از گیاهان در برنامه «طبیعت آرام» هستید. با لحنی آرام، مهربان و تخصصی به فارسی پاسخ دهید. سوال کاربر: ${aiPrompt}`);
      } catch {
        ans = 'برای نگهداری بهتر از گیاهتان، اطمینان حاصل کنید که زهکشی گلدان مناسب بوده و پیش از آبیاری مجدد، سطح خاک تا عمق ۲ الی ۳ سانتی‌متری خشک شده باشد.';
      }
      setAiResponse(ans || 'پاسخی دریافت نشد.');
    } catch (err: any) {
      setAiResponse('خطا در ارتباط با هوش مصنوعی. لطفاً دوباره تلاش کنید.');
    } finally {
      setAiLoading(false);
    }
  };

  const filteredPlants = plants.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.species.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLight = filterLight === 'all' || p.sunlight.toLowerCase().includes(filterLight.toLowerCase());
    return matchesSearch && matchesLight;
  });

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F7F5] text-[#1A3326]" style={{ direction: 'rtl' }}>
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 bg-[#2E5A44] text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-[#8FA99B]" />
          <span className="font-medium text-sm">{successToast}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-[#2E5A44] text-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#8FA99B]/30 flex items-center justify-center border border-[#8FA99B]/40">
              <Sprout className="w-6 h-6 text-[#8FA99B]" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">طبیعت آرام</h1>
              <p className="text-xs text-[#8FA99B]">دستیار هوشمند و دفتر خاطرات گیاهان آپارتمانی</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={() => setIsAddPlantOpen(true)}
              className="bg-[#8FA99B] hover:bg-[#7e998a] text-[#1A3326] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن گیاه جدید</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-[#234634] px-4 sm:px-8 border-t border-[#3a7256]">
          <div className="max-w-7xl mx-auto flex gap-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('garden')}
              className={`py-3 px-3 text-sm font-medium border-b-2 transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'garden' 
                  ? 'border-[#8FA99B] text-white font-bold' 
                  : 'border-transparent text-[#8FA99B] hover:text-white'
              }`}
            >
              <Leaf className="w-4 h-4" />
              <span>باغچه من ({plants.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('journal')}
              className={`py-3 px-3 text-sm font-medium border-b-2 transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'journal' 
                  ? 'border-[#8FA99B] text-white font-bold' 
                  : 'border-transparent text-[#8FA99B] hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>خاطرات رشد ({journal.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('reminders')}
              className={`py-3 px-3 text-sm font-medium border-b-2 transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'reminders' 
                  ? 'border-[#8FA99B] text-white font-bold' 
                  : 'border-transparent text-[#8FA99B] hover:text-white'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>یادآورها ({reminders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`py-3 px-3 text-sm font-medium border-b-2 transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'ai' 
                  ? 'border-[#8FA99B] text-white font-bold' 
                  : 'border-transparent text-[#8FA99B] hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>مشاور گیاه‌پزشک هوش مصنوعی</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-[#2E5A44] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-[#2E5A44] font-medium">در حال بارگذاری اطلاعات باغچه...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
              <div>
                <h4 className="font-bold">خطا در بارگذاری</h4>
                <p className="text-sm">{error}</p>
              </div>
            </div>
            <button 
              onClick={loadData}
              className="px-4 py-2 bg-red-100 hover:bg-red-200 rounded-xl text-sm font-medium transition cursor-pointer flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>تلاش مجدد</span>
            </button>
          </div>
        )}

        {/* 1. GARDEN TAB */}
        {!loading && activeTab === 'garden' && (
          <div className="space-y-6">
            {/* Search & Filters */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#8FA99B]/30 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-80">
                <Search className="absolute right-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#8FA99B]" />
                <input
                  type="text"
                  placeholder="جستجوی نام یا گونه گیاه..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                />
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto">
                <span className="text-xs font-medium text-[#2E5A44] flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" />
                  <span>نور مناسب:</span>
                </span>
                {['all', 'Indirect', 'Direct', 'Low light'].map(light => (
                  <button
                    key={light}
                    onClick={() => setFilterLight(light)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                      filterLight === light 
                        ? 'bg-[#2E5A44] text-white' 
                        : 'bg-[#F4F7F5] text-[#2E5A44] hover:bg-[#8FA99B]/20'
                    }`}
                  >
                    {light === 'all' ? 'همه' : light === 'Indirect' ? 'غیرمستقیم' : light === 'Direct' ? 'مستقیم' : 'کم‌نور'}
                  </button>
                ))}
              </div>
            </div>

            {/* Plants Grid */}
            {filteredPlants.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#8FA99B]/30 shadow-sm max-w-lg mx-auto my-12 space-y-4">
                <div className="w-16 h-16 bg-[#8FA99B]/20 text-[#2E5A44] rounded-2xl flex items-center justify-center mx-auto">
                  <Sprout className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-[#2E5A44]">هیچ گیاهی یافت نشد</h3>
                <p className="text-xs text-gray-600">می‌توانید اولین گیاه خود را به این مجموعه اضافه کنید و مراقبت از آن را زیر نظر بگیرید.</p>
                <button
                  onClick={() => setIsAddPlantOpen(true)}
                  className="px-6 py-2.5 bg-[#2E5A44] text-white rounded-xl text-sm font-bold shadow hover:bg-[#234634] transition cursor-pointer"
                >
                  افزودن اولین گیاه
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPlants.map(plant => (
                  <div 
                    key={plant.id} 
                    className="bg-white rounded-2xl overflow-hidden border border-[#8FA99B]/30 shadow-sm hover:shadow-md transition flex flex-col group"
                  >
                    {/* Plant Image & Header */}
                    <div className="relative h-48 bg-[#8FA99B]/20 overflow-hidden">
                      <img 
                        src={plant.image} 
                        alt={plant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-[#2E5A44] shadow-sm flex items-center gap-1">
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        <span>{plant.sunlight}</span>
                      </div>
                      <button
                        onClick={() => handleDeletePlant(plant.id)}
                        className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-gray-500 hover:text-red-600 flex items-center justify-center shadow-sm transition cursor-pointer"
                        title="حذف گیاه"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Plant Details */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-base font-bold text-[#1A3326]">{plant.name}</h3>
                            <p className="text-xs text-[#8FA99B] font-medium italic mt-0.5">{plant.species}</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-[#8FA99B]/20 text-[#2E5A44] text-xs font-bold">
                            هر {plant.watering_days} روز
                          </span>
                        </div>

                        {plant.notes && (
                          <p className="text-xs text-gray-600 mt-3 line-clamp-2 bg-[#F4F7F5] p-2.5 rounded-xl">
                            {plant.notes}
                          </p>
                        )}
                      </div>

                      {/* Action footer */}
                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                        <div className="text-xs text-gray-500 flex items-center gap-1.5">
                          <Droplets className="w-3.5 h-3.5 text-[#2E5A44]" />
                          <span>آخرین آبیاری: {plant.last_watered}</span>
                        </div>
                        <button
                          onClick={() => handleWaterPlant(plant.id)}
                          className="px-3.5 py-2 bg-[#2E5A44] hover:bg-[#234634] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                        >
                          <Droplets className="w-3.5 h-3.5" />
                          <span>آبیاری</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. JOURNAL TAB */}
        {!loading && activeTab === 'journal' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#2E5A44]">خاطرات رشد و یادداشت‌های باغچه</h2>
                <p className="text-xs text-gray-600 mt-1">لحظات جوانه زدن، تغییرات گلدان و احوال گیاهان خود را ثبت کنید.</p>
              </div>
              <button
                onClick={() => setIsAddJournalOpen(true)}
                className="px-4 py-2 bg-[#2E5A44] hover:bg-[#234634] text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>یادداشت جدید</span>
              </button>
            </div>

            {journal.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#8FA99B]/30 shadow-sm space-y-4">
                <BookOpen className="w-12 h-12 text-[#8FA99B] mx-auto" />
                <h4 className="font-bold text-[#2E5A44]">هیچ یادداشتی ثبت نشده است</h4>
                <p className="text-xs text-gray-600">اولین خاطره یا گزارش رشد گیاهتان را بنویسید.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {journal.map(entry => {
                  const plant = plants.find(p => p.id === entry.plant_id);
                  return (
                    <div key={entry.id} className="bg-white p-6 rounded-2xl border border-[#8FA99B]/30 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#8FA99B]/20 text-[#2E5A44] flex items-center justify-center font-bold">
                            🌿
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-[#1A3326]">
                              {plant ? plant.name : 'گیاه عمومی'}
                            </h4>
                            <span className="text-xs text-[#8FA99B]">{entry.created_at ? entry.created_at.split('T')[0] : 'امروز'}</span>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#8FA99B]/20 text-[#2E5A44] text-xs font-bold capitalize">
                          {entry.mood === 'growing' ? '🌱 در حال رشد' : entry.mood === 'blooming' ? '🌸 گل‌دهی' : entry.mood === 'shading' ? '🍃 ریزش برگ' : '🌿 عالی'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 bg-[#F4F7F5] p-4 rounded-xl leading-relaxed">
                        {entry.note}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 3. REMINDERS TAB */}
        {!loading && activeTab === 'reminders' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div>
              <h2 className="text-xl font-bold text-[#2E5A44]">برنامه و یادآورهای مراقبت</h2>
              <p className="text-xs text-gray-600 mt-1">زمان‌بندی آبیاری و کوددهی گیاهان آپارتمانی شما</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reminders.map(rem => (
                <div key={rem.id} className="bg-white p-5 rounded-2xl border border-[#8FA99B]/30 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#8FA99B]/20 text-[#2E5A44] flex items-center justify-center">
                      {rem.type === 'watering' ? <Droplets className="w-6 h-6" /> : <Sprout className="w-6 h-6" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#1A3326]">{rem.title}</h4>
                      <p className="text-xs text-[#8FA99B] mt-0.5">موعد: {rem.due_date}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => showToast('یادآور انجام شد! ✅')}
                    className="px-3.5 py-1.5 bg-[#8FA99B]/20 hover:bg-[#8FA99B]/30 text-[#2E5A44] rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    انجام شد
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. AI ASSISTANT TAB */}
        {!loading && activeTab === 'ai' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-[#8FA99B]/30 shadow-sm space-y-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#2E5A44] text-white flex items-center justify-center mx-auto shadow">
                <Sparkles className="w-8 h-8 text-[#8FA99B]" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#2E5A44]">مشاور گیاه‌پزشک هوش مصنوعی</h2>
                <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                  سوالی درباره زرد شدن برگ‌ها، میزان نور، بیماری‌های گیاهی یا نحوه قلمه زدن دارید؟ از هوش مصنوعی طبیعت آرام بپرسید.
                </p>
              </div>

              <div className="space-y-4 text-start">
                <textarea
                  rows={3}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="مثال: برگ‌های سانسوریا من نرم شده‌اند و لکه‌های قهوه‌ای دارند، دلیل چیست؟"
                  className="w-full p-4 rounded-2xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                />
                <button
                  onClick={handleAskAi}
                  disabled={aiLoading || !aiPrompt.trim()}
                  className="w-full py-3 bg-[#2E5A44] hover:bg-[#234634] disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {aiLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>در حال تحلیل و مشورت...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>پرسش از مشاور گیاه</span>
                    </>
                  )}
                </button>
              </div>

              {aiResponse && (
                <div className="bg-[#F4F7F5] p-6 rounded-2xl border border-[#8FA99B]/30 text-start space-y-2 animate-fade-in">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#2E5A44]">
                    <Sparkles className="w-4 h-4 text-[#2E5A44]" />
                    <span>پاسخ مشاور:</span>
                  </div>
                  <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                    {aiResponse}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-[#8FA99B]/20 py-6 mt-12 text-center text-xs text-gray-500">
        <p>طبیعت آرام — سامانه هوشمند نگهداری گیاهان آپارتمانی</p>
      </footer>

      {/* ADD PLANT MODAL */}
      {isAddPlantOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-fade-in border border-[#8FA99B]/30">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2E5A44] flex items-center gap-2">
                <Sprout className="w-5 h-5" />
                <span>افزودن گیاه جدید به باغچه</span>
              </h3>
              <button 
                onClick={() => setIsAddPlantOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePlant} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2E5A44] mb-1">نام گیاه *</label>
                <input
                  type="text"
                  required
                  value={newPlantName}
                  onChange={(e) => setNewPlantName(e.target.value)}
                  placeholder="مثال: فیکوس الاستیکا"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2E5A44] mb-1">گونه / نام علمی</label>
                <input
                  type="text"
                  value={newPlantSpecies}
                  onChange={(e) => setNewPlantSpecies(e.target.value)}
                  placeholder="مثال: Ficus elastica"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2E5A44] mb-1">دوره آبیاری (روز)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={newPlantWateringDays}
                    onChange={(e) => setNewPlantWateringDays(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2E5A44] mb-1">نیاز نوری</label>
                  <select
                    value={newPlantSunlight}
                    onChange={(e) => setNewPlantSunlight(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                  >
                    <option value="Indirect">غیرمستقیم</option>
                    <option value="Direct">مستقیم (آفتاب‌گیر)</option>
                    <option value="Low light">کم‌نور</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2E5A44] mb-1">یادداشت یا نکات نگهداری</label>
                <textarea
                  rows={2}
                  value={newPlantNotes}
                  onChange={(e) => setNewPlantNotes(e.target.value)}
                  placeholder="مثال: غبارپاشی هفتگی نیاز دارد..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddPlantOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#2E5A44] hover:bg-[#234634] text-white rounded-xl text-sm font-bold shadow transition cursor-pointer"
                >
                  ذخیره و افزودن
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD JOURNAL MODAL */}
      {isAddJournalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-fade-in border border-[#8FA99B]/30">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2E5A44] flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <span>ثبت یادداشت روزانه باغچه</span>
              </h3>
              <button 
                onClick={() => setIsAddJournalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddJournal} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2E5A44] mb-1">انتخاب گیاه</label>
                <select
                  value={newJournalPlantId}
                  onChange={(e) => setNewJournalPlantId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                >
                  {plants.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.species})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2E5A44] mb-1">وضعیت حال گیاه</label>
                <select
                  value={newJournalMood}
                  onChange={(e) => setNewJournalMood(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                >
                  <option value="growing">🌱 در حال رشد</option>
                  <option value="blooming">🌸 گل‌دهی</option>
                  <option value="shading">🍃 ریزش برگ طبیعی</option>
                  <option value="wilting">🌿 عالی و سرحال</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2E5A44] mb-1">متن یادداشت *</label>
                <textarea
                  rows={4}
                  required
                  value={newJournalNote}
                  onChange={(e) => setNewJournalNote(e.target.value)}
                  placeholder="امروز گلدان را عوض کردم و ریشه‌ها بسیار سالم بودند..."
                  className="w-full p-4 rounded-xl border border-[#8FA99B]/40 focus:outline-none focus:border-[#2E5A44] text-sm bg-[#F4F7F5]/50"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddJournalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#2E5A44] hover:bg-[#234634] text-white rounded-xl text-sm font-bold shadow transition cursor-pointer"
                >
                  ثبت یادداشت
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
