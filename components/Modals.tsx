
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, Pencil, Trash2, Camera, Upload, Settings, Save, Check, Search, ChevronDown, ArrowRight, TrendingUp, TrendingDown, Minus, Download, FileJson, AlertTriangle, Image as ImageIcon, CreditCard, ExternalLink, Loader2, Sparkles, MapPin, Info, Calendar, Flower2, Plus, Scissors, Sprout, Users, MessageCircleHeart, ShoppingBag, Microscope, History } from 'lucide-react';
import * as Icons from 'lucide-react';
import { Rose, BrandData, CareType, CareEvent, AppSettings, FontSize, RoseDefinition, ProductDefinition, SoilMixComponent, PotChangeDetail, StoredData, UserProfile, MultiAngleImages, DiagnosisResult, CareTypeId } from '../types';
import { BRAND_MASTER, CARE_TYPES, ROSE_LIBRARY, PRODUCT_LIBRARY, SOIL_LIBRARY } from '../constants';
import { createCheckoutSession, createPortalSession } from '../lib/stripe';
import { diagnoseRoseHealth, AI_MODEL_NAME } from '../lib/ai';

// --- Interfaces ---

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}

interface RoseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rose: Rose) => void;
  onDelete?: (id: string) => void;
  initialData: Rose | null;
}

interface QuickPhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  roses: Rose[];
  onSave: (roseId: string, images: string[], type?: CareTypeId, diagnosis?: DiagnosisResult) => void;
  initialIntent?: 'record' | 'diagnosis';
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  currentData: { roses: Rose[]; events: CareEvent[] };
  onImportData: (data: StoredData) => void;
  userProfile: UserProfile | null;
  onLogout: () => void;
}

interface CareModalProps {
  isOpen: boolean;
  onClose: () => void;
  year: number;
  month: number;
  rose: Rose | null;
  existingEvents: CareEvent[];
  onAddEvent: (event: CareEvent) => void;
  onUpdateEvent: (event: CareEvent) => void;
  onDeleteEvent: (id: string) => void;
}

// --- Helpers ---

const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1000;
        const MAX_HEIGHT = 1000;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

const IconComponent = ({ name, className, color, size = 24 }: { name: string, className?: string, color?: string, size?: number }) => {
  const Icon = (Icons as any)[name] || Icons.HelpCircle;
  return <Icon className={className} size={size} stroke={color} strokeWidth={2} />;
};

// --- Multi-Angle Capture UI ---
const MultiAngleCapture: React.FC<{
  images: MultiAngleImages;
  onImageChange: (key: keyof MultiAngleImages, data: string | null) => void;
}> = ({ images, onImageChange }) => {
  const [activePicker, setActivePicker] = useState<keyof MultiAngleImages | null>(null);

  const handleFile = async (key: keyof MultiAngleImages, file: File) => {
    const data = await compressImage(file);
    onImageChange(key, data);
    setActivePicker(null);
  };

  const cats: { key: keyof MultiAngleImages; label: string; icon: any }[] = [
    { key: 'flower', label: '花 (Flower)', icon: Flower2 },
    { key: 'leaf', label: '葉 (Leaf)', icon: Sprout },
    { key: 'stem', label: '茎 (Stem)', icon: Scissors },
  ];

  return (
    <div className="space-y-4 bg-white p-6 rounded-[2.5rem] border-2 border-green-100 shadow-inner relative overflow-hidden">
      <div className="flex items-center gap-2 mb-2 text-green-800 font-bold">
        <Sparkles size={18} className="text-indigo-500" />
        <span className="text-sm tracking-tight">AI診断用：部位別アップロード</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {cats.map((cat) => (
          <div key={cat.key} className={`relative aspect-[3/4] rounded-3xl border-2 flex flex-col items-center justify-center overflow-hidden transition-all ${images[cat.key] ? 'border-[#4CAF50] bg-green-50' : 'border-dashed border-gray-200 bg-gray-50 hover:bg-white hover:border-green-300'}`}>
            {images[cat.key] ? (
              <>
                <img src={images[cat.key]} className="absolute inset-0 w-full h-full object-cover" />
                <button onClick={() => onImageChange(cat.key, null)} className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full text-red-600 shadow-md backdrop-blur-sm"><X size={16} /></button>
              </>
            ) : (
              <button 
                onClick={() => setActivePicker(cat.key)}
                className="flex flex-col items-center justify-center w-full h-full cursor-pointer text-center px-1 group"
              >
                <cat.icon size={28} className="text-gray-300 mb-2 group-hover:text-green-400 transition-colors" />
                <span className="text-[10px] font-bold text-gray-400 leading-tight">{cat.label}</span>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Source Picker Overlay */}
      {activePicker && (
        <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-xl flex flex-col items-center justify-center p-8 animate-fade-in border-4 border-green-100 rounded-[2.3rem]">
           <button onClick={() => setActivePicker(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 transition-colors"><X size={28}/></button>
           <div className="bg-green-50 p-4 rounded-full mb-4">
              <Sparkles size={32} className="text-indigo-500 animate-pulse" />
           </div>
           <h4 className="text-xl font-bold text-gray-800 mb-1">写真をアップロード</h4>
           <p className="text-sm text-gray-400 mb-8 font-serif italic">{cats.find(c => c.key === activePicker)?.label}</p>
           
           <div className="grid grid-cols-2 gap-4 w-full">
              <label className="flex flex-col items-center justify-center p-6 bg-[#4CAF50] text-white rounded-[2rem] shadow-xl shadow-green-200 cursor-pointer active:scale-95 transition-all group">
                 <Camera size={40} className="mb-3 group-hover:scale-110 transition-transform" />
                 <span className="font-bold text-lg">カメラ撮影</span>
                 <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(activePicker, e.target.files[0])} />
              </label>
              <label className="flex flex-col items-center justify-center p-6 bg-white border-2 border-green-200 text-[#4CAF50] rounded-[2rem] shadow-xl shadow-gray-100 cursor-pointer active:scale-95 transition-all group">
                 <ImageIcon size={40} className="mb-3 group-hover:scale-110 transition-transform" />
                 <span className="font-bold text-lg">写真選択</span>
                 <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(activePicker, e.target.files[0])} />
              </label>
           </div>
        </div>
      )}
    </div>
  );
};

// --- Pruning Capture UI ---
const PruningCapture: React.FC<{
  images: { before?: string; after?: string };
  onChange: (key: 'before' | 'after', data: string | null) => void;
}> = ({ images, onChange }) => {
  const [activePicker, setActivePicker] = useState<'before' | 'after' | null>(null);

  const handleFile = async (key: 'before' | 'after', file: File) => {
    const data = await compressImage(file);
    onChange(key, data);
    setActivePicker(null);
  };

  return (
    <div className="grid grid-cols-2 gap-4 bg-white p-6 rounded-[2.5rem] border-2 border-green-100 shadow-inner relative">
      {(['before', 'after'] as const).map((k) => (
        <div key={k} className={`relative aspect-square rounded-[2rem] border-2 flex flex-col items-center justify-center overflow-hidden transition-all ${images[k] ? 'border-[#4CAF50]' : 'border-dashed border-gray-200 bg-gray-50 hover:bg-white hover:border-green-300'}`}>
          {images[k] ? (
            <>
              <img src={images[k]} className="absolute inset-0 w-full h-full object-cover" />
              <button onClick={() => onChange(k, null)} className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full text-red-600 shadow-md backdrop-blur-sm"><X size={16}/></button>
              <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[11px] font-bold text-center py-2 backdrop-blur-sm uppercase tracking-widest">{k}</span>
            </>
          ) : (
            <button 
              onClick={() => setActivePicker(k)}
              className="flex flex-col items-center justify-center w-full h-full cursor-pointer group"
            >
              <Camera size={32} className="text-gray-300 mb-2 group-hover:text-green-400 transition-colors" />
              <span className="text-xs font-bold text-gray-400 tracking-widest uppercase">{k}</span>
            </button>
          )}
        </div>
      ))}

      {/* Source Picker for Pruning */}
      {activePicker && (
        <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-xl rounded-[2.3rem] flex items-center justify-center p-4 animate-fade-in border-4 border-green-100">
           <div className="grid grid-cols-2 gap-4 w-full">
              <label className="flex flex-col items-center justify-center p-6 bg-[#4CAF50] text-white rounded-[2rem] shadow-lg cursor-pointer transition-all active:scale-95">
                 <Camera size={32} />
                 <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(activePicker, e.target.files[0])} />
              </label>
              <label className="flex flex-col items-center justify-center p-6 bg-gray-100 text-gray-500 rounded-[2rem] shadow-lg cursor-pointer transition-all active:scale-95">
                 <ImageIcon size={32} />
                 <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(activePicker, e.target.files[0])} />
              </label>
              <button onClick={() => setActivePicker(null)} className="col-span-2 text-sm font-bold text-gray-400 py-3 uppercase tracking-tighter">キャンセル</button>
           </div>
        </div>
      )}
    </div>
  );
};

// --- Reusable Modal ---
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-md" onClick={onClose} />
      <div className="relative bg-[#FFFDE7] rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] w-full max-w-lg overflow-hidden border-[6px] border-white flex flex-col max-h-[92vh]">
        <div className="px-8 py-7 border-b border-green-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <h3 className="text-3xl font-serif font-bold text-gray-900 tracking-tight">{title || 'メニュー'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 bg-gray-100 rounded-full w-12 h-12 flex items-center justify-center transition-all active:scale-90"><X size={32} /></button>
        </div>
        <div className="overflow-y-auto flex-grow bg-gradient-to-b from-white/30 to-transparent">{children}</div>
      </div>
    </div>
  );
};

// --- Rose Form Modal ---
/**
 * Modal for creating and editing rose definitions.
 */
export const RoseFormModal: React.FC<RoseFormModalProps> = ({ isOpen, onClose, onSubmit, onDelete, initialData }) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Unknown');
  const [year, setYear] = useState<number | undefined>(undefined);
  const [acquisitionDate, setAcquisitionDate] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setBrand(initialData.brand);
      setYear(initialData.year);
      setAcquisitionDate(initialData.acquisitionDate || '');
      setDescription(initialData.description || '');
    } else {
      setName('');
      setBrand('Unknown');
      setYear(undefined);
      setAcquisitionDate('');
      setDescription('');
    }
  }, [initialData, isOpen]);

  const handleSave = () => {
    onSubmit({
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      name,
      brand,
      year,
      acquisitionDate: acquisitionDate || undefined,
      description: description || undefined,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "薔薇の編集" : "新しい薔薇"}>
      <div className="p-8 space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] px-2">Variety Name</label>
          <input className="w-full p-6 border-2 border-gray-100 rounded-[2.5rem] text-xl bg-white focus:border-[#4CAF50] outline-none transition-all" value={name} onChange={e => setName(e.target.value)} placeholder="品種名を入力..." />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] px-2">Brand / Breeder</label>
          <select className="w-full p-6 border-2 border-gray-100 rounded-[2.5rem] text-xl bg-white focus:border-[#4CAF50] outline-none transition-all" value={brand} onChange={e => setBrand(e.target.value)}>
            {Object.entries(BRAND_MASTER).map(([id, data]) => (
              <option key={id} value={id}>{data.label}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] px-2">Year</label>
            <input type="number" className="w-full p-6 border-2 border-gray-100 rounded-[2.5rem] text-xl bg-white focus:border-[#4CAF50] outline-none transition-all" value={year || ''} onChange={e => setYear(parseInt(e.target.value) || undefined)} placeholder="作出年" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] px-2">Acquisition</label>
            <input type="date" className="w-full p-6 border-2 border-gray-100 rounded-[2.5rem] text-xl bg-white focus:border-[#4CAF50] outline-none transition-all" value={acquisitionDate} onChange={e => setAcquisitionDate(e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] px-2">Description / Memo</label>
          <textarea className="w-full p-6 border-2 border-gray-100 rounded-[2.5rem] text-lg bg-white focus:border-[#4CAF50] outline-none transition-all min-h-[120px]" value={description} onChange={e => setDescription(e.target.value)} placeholder="特徴や由来など..." />
        </div>
        <div className="flex gap-4 pt-4">
          {initialData && onDelete && (
            <button onClick={() => { if(confirm('削除しますか？')) { onDelete(initialData.id); onClose(); } }} className="p-6 bg-gray-100 text-red-500 rounded-[2.5rem] active:scale-95 transition-all shadow-sm"><Trash2 size={32} /></button>
          )}
          <button onClick={handleSave} className="flex-1 py-6 bg-[#4CAF50] text-white rounded-[2.5rem] text-2xl font-bold shadow-xl shadow-green-900/10 active:scale-95 transition-all">
            {initialData ? "変更を保存" : "薔薇を登録"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// --- CareModal (Main Update for Expert UI) ---
export const CareModal: React.FC<CareModalProps> = ({ isOpen, onClose, year, month, rose, existingEvents, onAddEvent, onUpdateEvent, onDeleteEvent }) => {
  const [selectedType, setSelectedType] = useState<CareTypeId | null>(null);
  const [day, setDay] = useState(new Date().getDate());
  const [note, setNote] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [soilMix, setSoilMix] = useState<SoilMixComponent[]>([]);
  const [pruningImages, setPruningImages] = useState<{before?: string, after?: string}>({});
  const [multiAngleImages, setMultiAngleImages] = useState<MultiAngleImages>({});
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [location, setLocation] = useState<{latitude: number, longitude: number} | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }));
      }
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    setEditingId(null); setSelectedType(null); setNote(''); setSelectedProductId(''); setSoilMix([]); setPruningImages({}); setMultiAngleImages({}); setDiagnosis(null);
    setDay(new Date().getDate());
  };

  const handleEditEvent = (ev: CareEvent) => {
    setEditingId(ev.id); 
    setSelectedType(ev.typeId); 
    setNote(ev.note || ''); 
    setSelectedProductId(ev.productId || '');
    setSoilMix(ev.soilMix || []); 
    setPruningImages(ev.images || {}); 
    setMultiAngleImages(ev.multiAngleImages || {});
    setDiagnosis(ev.diagnosis || null);
    
    // Parse date for day
    const parts = ev.date.split('-');
    if (parts.length === 3) {
        setDay(parseInt(parts[2]));
    }
  };

  const handleDelete = () => {
    if (editingId && confirm('この記録を削除しますか？')) {
        onDeleteEvent(editingId);
        onClose();
    }
  };

  const handleDiagnose = async () => {
    if (!multiAngleImages.flower && !multiAngleImages.leaf && !multiAngleImages.stem) {
      alert("診断用の写真を1枚以上追加してください。");
      return;
    }
    setIsDiagnosing(true);
    try {
      const result = await diagnoseRoseHealth(multiAngleImages);
      setDiagnosis(result);
      if (!selectedType) setSelectedType('pest');
    } catch (e: any) { 
      console.error("AI Diagnosis Failed:", e);
      alert(`AI診断を開始できませんでした。\n時間をおいて再試行するか、写真の状態を確認してください。\n\n(エラー詳細: ${e.message})`); 
    } finally { 
      setIsDiagnosing(false); 
    }
  };

  const handleSave = () => {
    if (!selectedType || !rose) return;
    const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    const event: CareEvent = {
      id: editingId || Math.random().toString(36).substr(2, 9),
      roseId: rose.id, date: dateStr, typeId: selectedType, productId: selectedProductId || undefined,
      note, soilMix: soilMix.length > 0 ? soilMix : undefined,
      images: selectedType === 'pruning' ? pruningImages : undefined,
      multiAngleImages: Object.keys(multiAngleImages).length > 0 ? multiAngleImages : undefined,
      diagnosis: diagnosis || undefined,
      location: location || undefined
    };
    if (editingId) onUpdateEvent(event);
    else onAddEvent(event);
    onClose();
  };

  // Sort existing events by day
  const sortedEvents = useMemo(() => {
      return [...existingEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [existingEvents]);

  if (!rose) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${rose.name}`}>
      <div className="p-8 space-y-8 flex flex-col h-full">
        
        {/* --- History List (Existing Events in this month) --- */}
        {sortedEvents.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar snap-x">
                 <button 
                    onClick={resetForm}
                    className={`shrink-0 flex items-center justify-center w-14 h-14 rounded-2xl border-2 transition-all snap-start ${!editingId ? 'bg-green-600 border-green-600 text-white shadow-md' : 'bg-gray-50 border-gray-200 text-gray-400'}`}
                 >
                    <Plus size={24} />
                 </button>
                 {sortedEvents.map(ev => {
                    const typeInfo = CARE_TYPES.find(t => t.id === ev.typeId);
                    const evDay = parseInt(ev.date.split('-')[2]);
                    const isSelected = editingId === ev.id;
                    return (
                        <button 
                            key={ev.id}
                            onClick={() => handleEditEvent(ev)}
                            className={`shrink-0 flex flex-col items-center justify-center w-14 h-14 rounded-2xl border-2 transition-all snap-start relative ${isSelected ? 'border-green-500 bg-green-50 ring-2 ring-green-200' : 'border-gray-200 bg-white'}`}
                        >
                            <span className="text-[10px] font-bold text-gray-500 leading-none mb-1">{evDay}</span>
                            <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: typeInfo?.color || '#ccc' }}>
                                <IconComponent name={typeInfo?.iconName || 'HelpCircle'} size={14} color="white" />
                            </div>
                        </button>
                    );
                 })}
            </div>
        )}

        {/* context bar */}
        <div className={`bg-white p-6 rounded-[2.5rem] border-2 shadow-lg flex justify-between items-center transition-colors ${editingId ? 'border-amber-200 shadow-amber-900/5' : 'border-green-100 shadow-green-900/5'}`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${editingId ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-[#4CAF50]'}`}>
              {editingId ? <Pencil size={32} /> : <Calendar size={32} />}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{editingId ? 'Editing Record' : 'New Entry'}</span>
              <span className="text-2xl font-serif font-bold text-gray-800">{year}年 {month}月</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
             <span className="text-xs font-bold text-gray-400 uppercase mb-1">Day</span>
             <select value={day} onChange={e => setDay(parseInt(e.target.value))} className="text-3xl font-serif font-bold border-2 border-green-50 rounded-2xl px-4 py-2 bg-[#FFFDE7] focus:ring-4 focus:ring-green-100 outline-none transition-all">
                {[...Array(31)].map((_, i) => <option key={i+1} value={i+1}>{i+1}</option>)}
             </select>
          </div>
        </div>

        {/* --- 作業タイプ選択 --- */}
        <div className="grid grid-cols-4 gap-4">
          {CARE_TYPES.map(type => (
            <button key={type.id} onClick={() => setSelectedType(type.id)} className={`flex flex-col items-center p-4 rounded-[2rem] border-4 transition-all duration-300 ${selectedType === type.id ? 'border-[#4CAF50] bg-white scale-105 shadow-xl shadow-green-900/10' : 'border-transparent opacity-50 hover:opacity-100'}`}>
              <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white mb-3 shadow-md ${type.bgColor}`}>
                <IconComponent name={type.iconName} size={28} color="white" />
              </div>
              <span className="text-[11px] font-bold text-gray-800 tracking-tight">{type.label}</span>
            </button>
          ))}
        </div>

        {selectedType === 'pest' && (
          <div className="space-y-5 animate-fade-in">
            <MultiAngleCapture images={multiAngleImages} onImageChange={(k, v) => setMultiAngleImages({...multiAngleImages, [k]: v})} />
            <button 
              onClick={handleDiagnose} 
              disabled={isDiagnosing || (!multiAngleImages.flower && !multiAngleImages.leaf && !multiAngleImages.stem)} 
              className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-bold flex flex-col items-center justify-center gap-1 shadow-xl shadow-indigo-900/20 active:scale-95 disabled:opacity-30 transition-all overflow-hidden relative group"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              {isDiagnosing ? <Loader2 className="animate-spin" /> : <div className="flex items-center gap-3"><Sparkles size={24} className="text-indigo-200" /><span className="text-xl">AI専門家に相談する</span></div>}
              <span className="text-[10px] font-mono opacity-70">Model: {AI_MODEL_NAME}</span>
            </button>
            
            {diagnosis && (
              <div className="bg-white p-7 rounded-[2.5rem] border-2 border-indigo-100 shadow-xl shadow-indigo-900/5 space-y-5">
                
                {/* 専門家のコメント（科学的共感と分析） */}
                <div className="bg-indigo-50 p-5 rounded-[2rem] border border-indigo-100 relative">
                   <div className="absolute -top-3 -left-3 bg-indigo-600 text-white p-2 rounded-full shadow-lg">
                      <Microscope size={20} />
                   </div>
                   <p className="font-serif italic text-gray-700 leading-relaxed pt-2">
                       "{diagnosis.expertComment}"
                   </p>
                </div>

                <div className="flex justify-between items-start pt-2">
                   <div>
                      <p className="text-[10px] font-bold text-indigo-400 mb-1 uppercase tracking-[0.3em]">AI Diagnosis Result</p>
                      <h4 className="text-3xl font-serif font-bold text-gray-900 leading-tight">{diagnosis.pestOrDisease}</h4>
                   </div>
                </div>

                <p className="text-base text-gray-600 leading-relaxed pl-1">
                    {diagnosis.description}
                </p>

                {/* 具体的推奨（タンジブル・トラスト） */}
                <div className="bg-green-50 p-5 rounded-[2rem] border border-green-100">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-green-600 p-1.5 rounded-lg text-white"><ShoppingBag size={16} /></div>
                        <span className="text-xs font-bold text-green-600 uppercase tracking-widest">Expert's Choice</span>
                    </div>
                    {diagnosis.specificProductRecommendation ? (
                        <div>
                             <p className="text-sm text-gray-500 mb-1">こちらの商品をお勧めします：</p>
                             <p className="font-bold text-xl text-green-900 underline decoration-green-300 decoration-2 underline-offset-4">
                                {diagnosis.specificProductRecommendation}
                             </p>
                        </div>
                    ) : (
                        <p className="font-bold text-lg text-green-900">{diagnosis.recommendedAction}</p>
                    )}
                </div>

              </div>
            )}
          </div>
        )}

        {selectedType === 'pruning' && (
          <PruningCapture images={pruningImages} onChange={(k, v) => setPruningImages({...pruningImages, [k]: v || undefined})} />
        )}

        {selectedType && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] px-2">Garden Notes</label>
                <textarea className="w-full p-7 border-2 border-gray-100 rounded-[2.5rem] text-xl bg-white focus:border-green-300 outline-none min-h-[160px] shadow-sm transition-all" placeholder="気づいた変化や特別な作業内容..." value={note} onChange={e => setNote(e.target.value)} />
            </div>
            
            <div className="flex gap-4 pt-4">
              {editingId && (
                  <button 
                    onClick={handleDelete}
                    className="p-6 bg-red-50 text-red-500 rounded-[2.2rem] shadow-sm active:scale-95 transition-all"
                  >
                    <Trash2 size={32} />
                  </button>
              )}
              <button onClick={handleSave} className="flex-1 py-6 bg-[#E91E63] text-white rounded-[2.2rem] text-2xl font-bold shadow-2xl shadow-rose-900/30 flex items-center justify-center gap-4 active:scale-[0.98] transition-all group overflow-hidden relative">
                <Check size={36} className="group-hover:rotate-12 transition-transform" /> 
                <span>{editingId ? '記録を更新' : '記録を保存'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

// --- Quick Photo Modal (Update: Expert Integration) ---
export const QuickPhotoModal: React.FC<QuickPhotoModalProps> = ({ isOpen, onClose, roses, onSave, initialIntent }) => {
  const [selectedRoseId, setSelectedRoseId] = useState<string>('');
  const [images, setImages] = useState<MultiAngleImages>({});
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedRoseId(roses[0]?.id || '');
      setImages({});
      setDiagnosis(null);
    }
  }, [isOpen, roses]);

  const handleDiagnose = async () => {
    if (!images.flower && !images.leaf && !images.stem) return;
    setIsDiagnosing(true);
    try {
      const result = await diagnoseRoseHealth(images);
      setDiagnosis(result);
    } catch (e: any) {
      alert(`診断に失敗しました: ${e.message}`);
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleComplete = () => {
    if (!selectedRoseId) return;
    const imgList = [images.flower, images.leaf, images.stem].filter(Boolean) as string[];
    onSave(selectedRoseId, imgList, diagnosis ? 'pest' : 'blooming', diagnosis || undefined);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialIntent === 'diagnosis' ? "AI健康診断" : "クイック記録"}>
      <div className="p-8 space-y-8">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] px-2">Select Target Rose</label>
          <select className="w-full p-6 border-2 border-gray-100 rounded-[2.5rem] text-xl bg-white focus:border-[#4CAF50] outline-none transition-all shadow-sm" value={selectedRoseId} onChange={e => setSelectedRoseId(e.target.value)}>
            {roses.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>

        <MultiAngleCapture images={images} onImageChange={(k, v) => setImages({ ...images, [k]: v || undefined })} />

        {initialIntent === 'diagnosis' && (
          <button 
            onClick={handleDiagnose}
            disabled={isDiagnosing || (!images.flower && !images.leaf && !images.stem)}
            className="w-full py-6 bg-indigo-600 text-white rounded-[2.5rem] font-bold shadow-xl shadow-indigo-900/10 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
          >
            {isDiagnosing ? <Loader2 className="animate-spin" /> : <><Sparkles size={24} /><span>AI専門家に解析を依頼</span></>}
          </button>
        )}

        {diagnosis && (
          <div className="bg-indigo-50 p-6 rounded-[2.5rem] border border-indigo-100 space-y-3 shadow-inner">
             <div className="flex items-center gap-2 mb-1">
                 <Microscope size={18} className="text-indigo-500" />
                 <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Expert's Comment</span>
             </div>
             <p className="font-serif italic text-gray-700">"{diagnosis.expertComment}"</p>
             
             <div className="pt-2 border-t border-indigo-100 mt-2">
                <h4 className="text-xl font-bold text-indigo-900">{diagnosis.pestOrDisease}</h4>
                {diagnosis.specificProductRecommendation && (
                     <p className="text-sm mt-1 text-gray-600">推奨アイテム: <span className="font-bold text-green-700">{diagnosis.specificProductRecommendation}</span></p>
                )}
             </div>
          </div>
        )}

        <button 
          onClick={handleComplete}
          disabled={!selectedRoseId || (!images.flower && !images.leaf && !images.stem && !diagnosis)}
          className="w-full py-7 bg-[#E91E63] text-white rounded-[2.5rem] text-2xl font-bold shadow-2xl shadow-rose-900/20 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          <Check size={32} />
          <span>保存して終了</span>
        </button>
      </div>
    </Modal>
  );
};

// --- Settings Modal ---
export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onUpdateSettings, currentData, onImportData, userProfile, onLogout }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentData));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "rosarium_backup_" + new Date().toISOString().split('T')[0] + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        onImportData(json);
      } catch (err) {
        alert("ファイルの読み込みに失敗しました。正しいJSONファイルを選択してください。");
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Garden Settings">
      <div className="p-8 space-y-9">
        
        {/* Data Management Section */}
        <section className="space-y-4">
          <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] px-2">Data Management</h4>
          <div className="bg-white p-6 rounded-[2.5rem] border border-green-50 shadow-sm space-y-4">
             
             {/* Export */}
             <button 
                onClick={handleExport}
                className="w-full flex items-center justify-between p-5 bg-[#FFFDE7] border-2 border-green-100 rounded-[2rem] hover:bg-green-50 active:scale-95 transition-all group"
             >
                <div className="flex items-center gap-4">
                   <div className="bg-[#4CAF50] text-white p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform">
                      <Download size={24} />
                   </div>
                   <div className="text-left">
                      <p className="font-bold text-gray-800 text-lg">バックアップを保存</p>
                      <p className="text-xs text-gray-500 font-mono">Export JSON</p>
                   </div>
                </div>
             </button>

             {/* Import */}
             <button 
                onClick={handleImportClick}
                className="w-full flex items-center justify-between p-5 bg-white border-2 border-gray-100 rounded-[2rem] hover:bg-gray-50 active:scale-95 transition-all group"
             >
                <div className="flex items-center gap-4">
                   <div className="bg-gray-600 text-white p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform">
                      <Upload size={24} />
                   </div>
                   <div className="text-left">
                      <p className="font-bold text-gray-800 text-lg">データを復元</p>
                      <p className="text-xs text-gray-500 font-mono">Import JSON</p>
                   </div>
                </div>
                <input 
                   type="file" 
                   ref={fileInputRef} 
                   onChange={handleFileChange} 
                   accept=".json" 
                   className="hidden" 
                />
             </button>

             <div className="px-4 pt-2">
               <div className="flex items-start gap-2 text-xs text-gray-400 bg-gray-50 p-3 rounded-xl">
                 <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                 <p>復元を行うと、現在のデータはすべて上書きされます。事前にバックアップを取ることをお勧めします。</p>
               </div>
             </div>
          </div>
        </section>

        {userProfile && (
           <section className="space-y-4">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] px-2">Account</h4>
              <div className="bg-white p-6 rounded-[2.5rem] border border-green-50 shadow-sm flex justify-between items-center">
                  <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                          <Users size={20} />
                      </div>
                      <div className="text-sm text-gray-600">{userProfile.email}</div>
                  </div>
                  <button onClick={onLogout} className="text-xs font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">ログアウト</button>
              </div>
           </section>
        )}

        <div className="pt-4">
          <button onClick={onClose} className="w-full py-5 bg-gray-900 text-white rounded-[2rem] text-xl font-bold shadow-2xl transition-all active:scale-95">設定を閉じる</button>
        </div>
      </div>
    </Modal>
  );
};
