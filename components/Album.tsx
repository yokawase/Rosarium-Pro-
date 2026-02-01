
import React, { useState } from 'react';
import { Rose, CareEvent } from '../types';
import { Image as ImageIcon, ArrowRight, Sparkles, AlertTriangle, CheckCircle2, X, Maximize2, Layers, ArrowLeft } from 'lucide-react';

interface AlbumProps {
  roses: Rose[];
  events: CareEvent[];
  onBack: () => void;
}

export const Album: React.FC<AlbumProps> = ({ roses, events, onBack }) => {
  const [selectedEvent, setSelectedEvent] = useState<CareEvent | null>(null);

  // Filter events that have ANY images (Legacy Before/After OR New Multi-angle)
  const photoEvents = events.filter(ev => 
    (ev.images && (ev.images.before || ev.images.after)) ||
    (ev.multiAngleImages && (ev.multiAngleImages.flower || ev.multiAngleImages.leaf || ev.multiAngleImages.stem))
  );

  // Sort by date descending
  photoEvents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Helper to pick the best thumbnail image
  const getMainImage = (ev: CareEvent): string | null => {
    if (ev.multiAngleImages?.flower) return ev.multiAngleImages.flower;
    if (ev.images?.after) return ev.images.after;
    if (ev.images?.before) return ev.images.before;
    if (ev.multiAngleImages?.leaf) return ev.multiAngleImages.leaf;
    if (ev.multiAngleImages?.stem) return ev.multiAngleImages.stem;
    return null;
  };

  // Helper to check if multiple images exist
  const hasMultipleImages = (ev: CareEvent): boolean => {
      let count = 0;
      if (ev.images?.before) count++;
      if (ev.images?.after) count++;
      if (ev.multiAngleImages) {
          if (ev.multiAngleImages.flower) count++;
          if (ev.multiAngleImages.leaf) count++;
          if (ev.multiAngleImages.stem) count++;
      }
      return count > 1;
  };

  // Helper to extract all images for the carousel
  const getGalleryImages = (ev: CareEvent) => {
    const images: { src: string; label: string }[] = [];
    
    // Priority 1: Multi-angle
    if (ev.multiAngleImages) {
        if (ev.multiAngleImages.flower) images.push({ src: ev.multiAngleImages.flower, label: '花 (Flower)' });
        if (ev.multiAngleImages.leaf) images.push({ src: ev.multiAngleImages.leaf, label: '葉 (Leaf)' });
        if (ev.multiAngleImages.stem) images.push({ src: ev.multiAngleImages.stem, label: '茎 (Stem)' });
    }

    // Priority 2: Before/After (Legacy or Pruning)
    // Order: Before -> After makes sense chronologically
    if (ev.images) {
        if (ev.images.before) images.push({ src: ev.images.before, label: 'Before' });
        if (ev.images.after) images.push({ src: ev.images.after, label: 'After' });
    }

    // Deduplicate if needed (though structure usually prevents overlap unless migrating data)
    return images;
  };

  return (
    <div className="flex-grow overflow-y-auto bg-[#FDFBF7] animate-fade-in relative">
      
      {/* --- Sticky Back Button Header (Album List View) --- */}
      <div className="sticky top-0 left-0 z-30 px-4 py-3 w-full flex justify-start pointer-events-none bg-gradient-to-b from-[#FDFBF7] via-[#FDFBF7]/80 to-transparent">
        <button 
           onClick={onBack}
           className="pointer-events-auto flex items-center gap-2 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-gray-100 text-gray-600 hover:text-green-800 transition-all hover:shadow-md active:scale-95 group"
        >
           <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
           <span className="font-bold text-sm text-gray-700">戻る</span>
        </button>
      </div>

      <div className="px-2 md:px-8 pb-24 max-w-6xl mx-auto -mt-2">
        <div className="text-center mb-6 md:mb-10 pt-2">
          <h2 className="text-2xl md:text-3xl font-serif font-light text-gray-800 mb-2">Garden Album</h2>
          <p className="text-gray-500 text-xs md:text-sm tracking-widest uppercase">Memories & Diagnostics</p>
        </div>

        {photoEvents.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300 mx-4">
            <ImageIcon className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500 font-serif">まだ写真がありません</p>
            <p className="text-xs text-gray-400 mt-2">「剪定」や「AI診断」、ヘッダーのカメラボタンから写真を登録してください</p>
          </div>
        ) : (
          /* Thumbnail Grid Layout */
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-1 md:gap-4">
            {photoEvents.map(ev => {
              const rose = roses.find(r => r.id === ev.roseId);
              if (!rose) return null;
              
              const [year, month, day] = ev.date.split('-');
              const mainImage = getMainImage(ev);
              const isDiagnosis = !!ev.diagnosis;
              const isMultiple = hasMultipleImages(ev);
              
              return (
                <div 
                  key={ev.id} 
                  onClick={() => setSelectedEvent(ev)}
                  className="relative aspect-square bg-gray-200 overflow-hidden cursor-pointer group md:rounded-lg"
                >
                  {mainImage ? (
                    <img 
                        src={mainImage} 
                        alt={rose.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                        loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Img</div>
                  )}
                  
                  {/* Icons / Badges */}
                  <div className="absolute top-1 right-1 flex flex-col gap-1 items-end z-10">
                     {isDiagnosis && (
                         <div className="bg-indigo-600/80 backdrop-blur-[2px] p-1 rounded-full shadow-sm">
                             <Sparkles size={10} className="text-white" />
                         </div>
                     )}
                     {isMultiple && (
                         <div className="bg-black/50 backdrop-blur-[2px] p-1 rounded-full shadow-sm">
                             <Layers size={10} className="text-white" />
                         </div>
                     )}
                  </div>

                  {/* Gradient & Info Overlay (Visible on Hover) */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                      <p className="text-white text-[10px] font-bold truncate leading-tight">{rose.name}</p>
                      <p className="text-white/80 text-[9px] font-mono">{year}.{month}.{day}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* --- Image Detail Modal (Lightbox) --- */}
        {selectedEvent && (
          <div 
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-0 md:p-4 animate-fade-in"
            onClick={() => setSelectedEvent(null)}
          >
             {/* Back Button (Top Left) - For Mobile Navigation */}
             <button 
                className="absolute top-4 left-4 text-white/70 hover:text-white p-2 z-20 bg-black/20 rounded-full transition-colors md:bg-white/10"
                onClick={(e) => { e.stopPropagation(); setSelectedEvent(null); }}
             >
                <ArrowLeft size={28} />
             </button>

             {/* Close Button (Top Right) */}
             <button 
                className="absolute top-4 right-4 text-white/70 hover:text-white p-2 z-20 bg-black/20 rounded-full transition-colors md:bg-white/10"
                onClick={(e) => { e.stopPropagation(); setSelectedEvent(null); }}
             >
                <X size={28} />
             </button>

             <div 
                className="relative w-full max-w-5xl h-full md:h-auto flex flex-col items-center justify-center" 
                onClick={(e) => e.stopPropagation()}
             >
                {/* Horizontal Scroll Carousel */}
                <div 
                    className="flex overflow-x-auto snap-x snap-mandatory w-full h-[60vh] md:h-[75vh] items-center no-scrollbar"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {getGalleryImages(selectedEvent).map((img, idx, arr) => (
                        <div key={idx} className="snap-center shrink-0 w-full h-full flex items-center justify-center relative px-2 md:px-10">
                            <img 
                                src={img.src} 
                                className="max-w-full max-h-full object-contain shadow-2xl rounded-sm"
                                alt={img.label}
                            />
                            {/* Label Overlay */}
                            <div className="absolute bottom-4 bg-black/60 text-white px-4 py-1.5 rounded-full text-sm backdrop-blur-sm font-bold tracking-wide border border-white/10 shadow-lg">
                                {img.label}
                            </div>
                            
                            {/* Counter (Visible if multiple) */}
                            {arr.length > 1 && (
                                <div className="absolute top-4 left-4 md:left-12 bg-black/50 text-white text-xs font-mono px-2 py-1 rounded border border-white/10">
                                    {idx + 1} / {arr.length}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-4 md:mt-6 text-center text-white w-full max-w-lg px-6 pb-6">
                   <h3 className="text-xl md:text-2xl font-serif mb-1">
                      {roses.find(r => r.id === selectedEvent.roseId)?.name}
                   </h3>
                   <p className="text-white/60 text-xs md:text-sm font-mono tracking-wider mb-2">
                      {selectedEvent.date.replace(/-/g, '.')}
                   </p>
                   
                   {/* Scroll Hint if multiple */}
                   {getGalleryImages(selectedEvent).length > 1 && (
                       <p className="text-[10px] text-white/40 uppercase tracking-widest mb-4 animate-pulse">
                           &larr; Swipe to view more &rarr;
                       </p>
                   )}

                   {/* Diagnosis info if applicable */}
                   {selectedEvent.diagnosis && (
                      <div className="bg-white/10 p-4 rounded-xl backdrop-blur-md text-left border border-white/20 mt-2">
                         <div className="flex items-center gap-2 mb-2 text-indigo-300 font-bold">
                            <Sparkles size={16} />
                            <span>{selectedEvent.diagnosis.pestOrDisease}</span>
                             <span className="text-[10px] text-white/60 font-normal border border-white/20 px-1 rounded">
                                {Math.round(selectedEvent.diagnosis.confidence * 100)}%
                             </span>
                         </div>
                         <p className="text-xs md:text-sm text-gray-200 leading-relaxed">
                            {selectedEvent.diagnosis.description}
                         </p>
                      </div>
                   )}
                   
                   {selectedEvent.note && (
                       <p className="mt-4 text-xs md:text-sm text-gray-400 italic bg-white/5 p-3 rounded text-left">
                         "{selectedEvent.note}"
                       </p>
                   )}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
