
import React, { useState, useEffect } from 'react';
import { Flower, BarChart3, Grid, Image as ImageIcon, Settings as SettingsIcon, Layers, Loader2, Camera, Home, Users, Leaf } from 'lucide-react';
import { Sheet } from './components/Sheet';
import { Dashboard } from './components/Dashboard';
import { Album } from './components/Album';
import { BatchEntry } from './components/BatchEntry';
import { RoseFormModal, CareModal, SettingsModal, QuickPhotoModal } from './components/Modals';
import { AuthScreen } from './components/Auth';
import { CoverPage } from './components/CoverPage';
import { Rose, CareEvent, ViewMode, AppSettings, StoredData, UserProfile, DiagnosisResult, CareTypeId } from './types';
import { INITIAL_ROSES, CARE_TYPES } from './constants';
import { supabase, signOut } from './lib/supabase';

const STORAGE_KEY = 'rosarium_data_v1';

const DEFAULT_SETTINGS: AppSettings = {
  fontSize: 'normal',
  highContrast: false,
};

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [dataLoaded, setDataLoaded] = useState(false);
  const [view, setView] = useState<ViewMode>('dashboard'); 
  const [roses, setRoses] = useState<Rose[]>(INITIAL_ROSES);
  const [events, setEvents] = useState<CareEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [sheetTargetDate, setSheetTargetDate] = useState<{year: number, month: number} | null>(null);

  useEffect(() => {
    let mounted = true;
    const initializeSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!error && mounted) {
           setSession(data.session);
           if (data.session?.user) fetchUserProfile(data.session.user.id);
        }
      } catch (err) {
        console.warn("Supabase init error", err);
      } finally {
        if (mounted) setIsLoadingSession(false);
      }
    };
    initializeSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session);
        if (session?.user) fetchUserProfile(session.user.id);
        else setUserProfile(null);
      }
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  const fetchUserProfile = async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setUserProfile(data as UserProfile);
  };

  const handleLogout = async () => { await signOut(); setSession(null); };

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: StoredData = JSON.parse(stored);
        if (parsed.roses) setRoses(parsed.roses);
        if (parsed.events) setEvents(parsed.events);
        if (parsed.settings) setSettings(parsed.settings);
      }
    } catch (e) { console.error("Load fail", e); }
    finally { setDataLoaded(true); }
  }, []);

  useEffect(() => {
    if (!dataLoaded) return;
    try {
      const data: StoredData = { roses, events, settings };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) { console.error("Save fail", e); }
  }, [roses, events, settings, dataLoaded]);

  const [isRoseModalOpen, setRoseModalOpen] = useState(false);
  const [editingRose, setEditingRose] = useState<Rose | null>(null);
  const [isCareModalOpen, setCareModalOpen] = useState(false);
  const [careContext, setCareContext] = useState<{year: number, month: number, rose: Rose | null}>({ year: 0, month: 0, rose: null });
  const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
  const [isQuickPhotoModalOpen, setQuickPhotoModalOpen] = useState(false);
  const [quickPhotoIntent, setQuickPhotoIntent] = useState<'record' | 'diagnosis'>('record');

  const handleOpenRoseModal = (rose?: Rose) => { setEditingRose(rose || null); setRoseModalOpen(true); };
  const handleSaveRose = (rose: Rose) => {
    setRoses(prev => {
      const exists = prev.find(r => r.id === rose.id);
      return exists ? prev.map(r => r.id === rose.id ? rose : r) : [rose, ...prev];
    });
  };
  const handleDeleteRose = (id: string) => {
    setRoses(prev => prev.filter(r => r.id !== id));
    setEvents(prev => prev.filter(e => e.roseId !== id));
  };
  const handleOpenCareModal = (year: number, month: number, rose: Rose) => {
    setCareContext({ year, month, rose });
    setCareModalOpen(true);
  };
  const handleAddEvent = (event: CareEvent) => setEvents(prev => [...prev, event]);
  const handleAddBatchEvents = (newEvents: CareEvent[]) => setEvents(prev => [...prev, ...newEvents]);
  const handleUpdateEvent = (updatedEvent: CareEvent) => setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  const handleDeleteEvent = (eventId: string) => setEvents(prev => prev.filter(e => e.id !== eventId));

  const handleImportData = (newData: StoredData) => {
    if (newData.roses) setRoses(newData.roses);
    if (newData.events) setEvents(newData.events);
    if (newData.settings) setSettings(newData.settings);
    alert('データをインポートしました。');
  };

  const handleSaveQuickPhoto = (roseId: string, images: string[], typeId: CareTypeId = 'blooming', diagnosis?: DiagnosisResult) => {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    const newEvents: CareEvent[] = images.length > 0 ? images.map(img => ({
        id: Math.random().toString(36).substr(2, 9),
        roseId,
        date: dateStr,
        typeId,
        multiAngleImages: { flower: img },
        diagnosis
    })) : [{
        id: Math.random().toString(36).substr(2, 9),
        roseId,
        date: dateStr,
        typeId,
        diagnosis
    }];
    setEvents(prev => [...prev, ...newEvents]);
    setView('album');
  };

  const getEventsForContext = () => {
    if(!careContext.rose) return [];
    const prefix = `${careContext.year}-${careContext.month.toString().padStart(2, '0')}`;
    return events.filter(e => e.roseId === careContext.rose?.id && e.date.startsWith(prefix));
  };

  if (isLoadingSession) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FFFDE7]">
         <Loader2 className="animate-spin text-[#4CAF50]" size={48} />
      </div>
    );
  }

  const sheetKey = `sheet-${events.length}-${sheetTargetDate ? `${sheetTargetDate.year}-${sheetTargetDate.month}` : 'default'}`;

  return (
    <div className="h-screen flex flex-col bg-[#FFFDE7] text-[#212121]">
      {/* --- Cover Page (Splash Screen) --- */}
      {showSplash && <CoverPage onFadeComplete={() => setShowSplash(false)} />}
      
      {/* --- Silver UI Header --- */}
      <header className="flex-none px-6 py-4 border-b border-green-200 flex justify-between items-center bg-[#FFFDE7] z-50 sticky top-0 shadow-sm">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setView('dashboard')}>
          <div className="bg-[#4CAF50] p-2 rounded-2xl text-white shadow-md">
            <Flower size={28} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#4CAF50] tracking-tight">Rosarium</h1>
        </div>

        <div className="flex items-center gap-3">
            <button 
                onClick={() => setSettingsModalOpen(true)}
                className="p-3 text-gray-600 hover:text-gray-900 bg-white/50 rounded-full transition-colors border border-gray-200 shadow-sm"
            >
                <SettingsIcon size={24} />
            </button>
        </div>
      </header>

      {/* --- Main Content Area --- */}
      <main className="flex-grow flex flex-col relative overflow-hidden pb-24 md:pb-0"> 
        {view === 'sheet' ? (
          <Sheet key={sheetKey} roses={roses} events={events} onOpenRoseModal={handleOpenRoseModal} onOpenCareModal={handleOpenCareModal} initialTarget={sheetTargetDate} />
        ) : view === 'batch' ? (
          <BatchEntry roses={roses} onAddBatchEvents={handleAddBatchEvents} onComplete={(target) => { if (target) setSheetTargetDate(target); setView('sheet'); }} />
        ) : view === 'dashboard' ? (
          <Dashboard 
            roses={roses} 
            events={events} 
            onStartRecord={() => { setQuickPhotoIntent('record'); setQuickPhotoModalOpen(true); }} 
            onStartDiagnosis={() => { setQuickPhotoIntent('diagnosis'); setQuickPhotoModalOpen(true); }} 
          />
        ) : (
          <Album roses={roses} events={events} onBack={() => setView('dashboard')} />
        )}
      </main>

      {/* --- Silver UI Fixed Bottom Navigation --- */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-green-100 px-4 py-3 pb-8 flex justify-around items-end z-[60] shadow-[0_-4px_12px_rgba(0,0,0,0.05)] md:hidden">
        <button 
          onClick={() => setView('sheet')}
          className={`flex flex-col items-center gap-1 w-20 transition-all ${view === 'sheet' ? 'text-[#4CAF50]' : 'text-gray-400'}`}
        >
          <Leaf size={32} />
          <span className="text-xs font-bold">マイローズ</span>
        </button>
        
        {/* Central Floating Action Button */}
        <button 
          onClick={() => { setQuickPhotoIntent('record'); setQuickPhotoModalOpen(true); }}
          className="flex flex-col items-center justify-center -mt-12 bg-[#E91E63] text-white w-20 h-20 rounded-full shadow-xl border-4 border-white active:scale-95 transition-transform"
        >
          <Camera size={40} />
        </button>
        
        <button 
          onClick={() => setView('dashboard')}
          className={`flex flex-col items-center gap-1 w-20 transition-all ${view === 'dashboard' ? 'text-[#4CAF50]' : 'text-gray-400'}`}
        >
          <Home size={32} />
          <span className="text-xs font-bold">ホーム</span>
        </button>
      </nav>

      {/* Desktop sidebar-like nav if needed, but keeping mobile-first focus */}
      <div className="hidden md:flex fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-2xl border border-green-100 gap-8 z-[60]">
         {[
           { id: 'dashboard', icon: Home, label: 'ホーム' },
           { id: 'sheet', icon: Grid, label: '記録表' },
           { id: 'batch', icon: Layers, label: '一括入力' },
           { id: 'album', icon: ImageIcon, label: '写真' },
         ].map(item => (
           <button 
             key={item.id}
             onClick={() => setView(item.id as ViewMode)}
             className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all ${view === item.id ? 'bg-[#4CAF50] text-white shadow-md' : 'text-gray-600 hover:bg-green-50'}`}
           >
             <item.icon size={20} />
             <span>{item.label}</span>
           </button>
         ))}
      </div>

      {/* Modals */}
      <RoseFormModal isOpen={isRoseModalOpen} onClose={() => setRoseModalOpen(false)} initialData={editingRose} onSubmit={handleSaveRose} onDelete={handleDeleteRose} />
      <CareModal isOpen={isCareModalOpen} onClose={() => setCareModalOpen(false)} year={careContext.year} month={careContext.month} rose={careContext.rose} existingEvents={getEventsForContext()} onAddEvent={handleAddEvent} onUpdateEvent={handleUpdateEvent} onDeleteEvent={handleDeleteEvent} />
      <QuickPhotoModal isOpen={isQuickPhotoModalOpen} onClose={() => setQuickPhotoModalOpen(false)} roses={roses} onSave={handleSaveQuickPhoto} initialIntent={quickPhotoIntent} />
      <SettingsModal isOpen={isSettingsModalOpen} onClose={() => setSettingsModalOpen(false)} settings={settings} onUpdateSettings={setSettings} currentData={{ roses, events }} onImportData={handleImportData} userProfile={userProfile} onLogout={handleLogout} />
    </div>
  );
};

export default App;
