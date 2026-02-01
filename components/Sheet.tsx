
import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { Rose, CareEvent } from '../types';
import { CARE_TYPES, BRAND_MASTER, PRODUCT_LIBRARY } from '../constants';
import * as Icons from 'lucide-react';
import { Plus, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Search } from 'lucide-react';

interface SheetProps {
  roses: Rose[];
  events: CareEvent[];
  onOpenRoseModal: (rose?: Rose) => void;
  onOpenCareModal: (year: number, month: number, rose: Rose) => void;
  initialTarget?: { year: number, month: number } | null;
}

const IconComponent = React.memo(({ name, className, color, size = 16 }: { name: string, className?: string, color?: string, size?: number }) => {
  const Icon = (Icons as any)[name] || Icons.HelpCircle;
  return <Icon className={className} size={size} stroke={color} strokeWidth={2.5} />;
});

export const Sheet: React.FC<SheetProps> = ({ roses, events, onOpenRoseModal, onOpenCareModal, initialTarget }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomScale, setZoomScale] = useState(1.0);
  const touchStartDist = useRef<number | null>(null);
  const startScale = useRef<number>(1.0);
  
  const [years, setYears] = useState<number[]>(() => {
    const current = new Date().getFullYear();
    let rangeStart = current - 1;
    let rangeEnd = current + 1;
    if (events.length > 0) {
        const eventYears = events.map(e => parseInt(e.date.split('-')[0]));
        rangeStart = Math.min(rangeStart, Math.min(...eventYears));
        rangeEnd = Math.max(rangeEnd, Math.max(...eventYears));
    }
    const range = [];
    for (let y = rangeStart; y <= rangeEnd; y++) range.push(y);
    return range;
  });

  // Handle Pinch Zoom Gestures
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        touchStartDist.current = dist;
        startScale.current = zoomScale;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && touchStartDist.current !== null) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        const scale = dist / touchStartDist.current;
        const newScale = Math.min(Math.max(startScale.current * scale, 0.5), 1.5);
        setZoomScale(newScale);
      }
    };

    const handleTouchEnd = () => {
      touchStartDist.current = null;
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd);

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [zoomScale]);

  useLayoutEffect(() => {
    const today = new Date();
    const targetYear = initialTarget ? initialTarget.year : today.getFullYear();
    const targetMonth = initialTarget ? initialTarget.month : today.getMonth() + 1;

    requestAnimationFrame(() => {
        const currentId = `header-${targetYear}-${targetMonth}`;
        const element = document.getElementById(currentId);
        const container = containerRef.current;
        if (element && container) {
            const scrollTarget = element.offsetLeft - (container.clientWidth / 2) + (element.offsetWidth / 2);
            container.scrollTo({ left: scrollTarget, behavior: 'instant' });
        }
    });
  }, [initialTarget]); 

  const scrollByMonth = (direction: 'left' | 'right') => {
    if (containerRef.current) {
      const scrollAmount = 300 * zoomScale;
      containerRef.current.scrollBy({ 
        left: direction === 'left' ? -scrollAmount : scrollAmount, 
        behavior: 'smooth' 
      });
    }
  };

  const getEventsForCell = (roseId: string, year: number, month: number) => {
    const prefix = `${year}-${month.toString().padStart(2, '0')}`;
    return events.filter(e => e.roseId === roseId && e.date.startsWith(prefix));
  };

  const getGroupedEvents = (cellEvents: CareEvent[]) => {
      const groups: Record<string, CareEvent[]> = {};
      cellEvents.forEach(ev => {
          if (!groups[ev.typeId]) groups[ev.typeId] = [];
          groups[ev.typeId].push(ev);
      });
      Object.keys(groups).forEach(key => {
          groups[key].sort((a, b) => parseInt(a.date.split('-')[2]) - parseInt(b.date.split('-')[2]));
      });
      return CARE_TYPES.filter(t => groups[t.id]).map(t => ({ type: t, events: groups[t.id] }));
  };

  // Zoom styles derived from scale
  const tableStyle = {
    '--cell-width': `${100 * zoomScale}px`,
    '--cell-height': `${120 * zoomScale}px`,
    '--sidebar-width': `${280 * zoomScale}px`,
    '--font-main': `${24 * zoomScale}px`,
    '--font-sub': `${14 * zoomScale}px`,
    '--icon-size': `${18 * zoomScale}px`,
  } as React.CSSProperties;

  return (
    <div 
      className="flex-grow flex flex-col relative bg-[#FFFDE7] overflow-hidden"
      style={tableStyle}
    >
      
      {/* Zoom Control Buttons (Desktop/Fallback) */}
      <div className="absolute top-4 right-4 z-[60] flex flex-col gap-2">
          <button 
            onClick={() => setZoomScale(prev => Math.min(prev + 0.1, 1.5))}
            className="w-12 h-12 bg-white/90 border-2 border-green-100 rounded-full shadow-lg flex items-center justify-center text-[#4CAF50] hover:bg-[#4CAF50] hover:text-white transition-all active:scale-90"
          >
            <ZoomIn size={24} />
          </button>
          <button 
            onClick={() => setZoomScale(prev => Math.max(prev - 0.1, 0.5))}
            className="w-12 h-12 bg-white/90 border-2 border-green-100 rounded-full shadow-lg flex items-center justify-center text-[#4CAF50] hover:bg-[#4CAF50] hover:text-white transition-all active:scale-90"
          >
            <ZoomOut size={24} />
          </button>
      </div>

      <div className="absolute top-1/2 left-[var(--sidebar-width)] z-50 -translate-y-1/2 pointer-events-none hidden md:block transition-all duration-300">
        <button 
          onClick={() => scrollByMonth('left')}
          className="pointer-events-auto w-12 h-12 bg-white/90 border-2 border-green-100 rounded-full shadow-lg flex items-center justify-center text-[#4CAF50] hover:bg-[#4CAF50] hover:text-white transition-all active:scale-90 ml-4"
        >
          <ChevronLeft size={32} strokeWidth={3} />
        </button>
      </div>

      <div className="absolute top-1/2 right-4 z-50 -translate-y-1/2 pointer-events-none hidden md:block">
        <button 
          onClick={() => scrollByMonth('right')}
          className="pointer-events-auto w-12 h-12 bg-white/90 border-2 border-green-100 rounded-full shadow-lg flex items-center justify-center text-[#4CAF50] hover:bg-[#4CAF50] hover:text-white transition-all active:scale-90"
        >
          <ChevronRight size={32} strokeWidth={3} />
        </button>
      </div>

      <div className="flex-grow overflow-auto no-scrollbar scroll-smooth" ref={containerRef}>
        <table className="border-collapse table-fixed w-max">
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-50 w-[var(--sidebar-width)] p-6 bg-[#FFFDE7] border-r-4 border-b-4 border-green-200 text-left align-bottom shadow-md transition-all">
                <div className="flex justify-between items-end">
                  <div className="flex flex-col">
                      <span className="font-serif italic text-[var(--font-main)] font-bold text-gray-900 leading-none">My Roses</span>
                      <span className="text-[var(--font-sub)] font-bold text-[#4CAF50] mt-1 whitespace-nowrap">{roses.length} varieties</span>
                  </div>
                  {zoomScale > 0.7 && (
                    <button 
                        onClick={() => onOpenRoseModal()}
                        className="w-12 h-12 rounded-2xl bg-[#4CAF50] text-white hover:bg-green-600 flex items-center justify-center transition-all shadow-lg active:scale-95 shrink-0 ml-4"
                    >
                        <Plus size={24} />
                    </button>
                  )}
                </div>
              </th>

              {years.map(year => (
                <React.Fragment key={year}>
                  {[...Array(12)].map((_, i) => {
                    const month = i + 1;
                    return (
                      <th 
                        key={`${year}-${month}`}
                        id={`header-${year}-${month}`}
                        className="sticky top-0 z-40 h-[100px] min-w-[var(--cell-width)] bg-[#FFFDE7] border-b-4 border-r border-green-100 transition-all"
                      >
                        <div className="flex flex-col items-center justify-center h-full">
                          {month === 1 && <span className="text-xs font-bold text-[#4CAF50] mb-0.5">{year}</span>}
                          <span className="text-3xl font-serif text-gray-900">{month}</span>
                        </div>
                      </th>
                    );
                  })}
                </React.Fragment>
              ))}
            </tr>
          </thead>
          <tbody>
            {roses.map(rose => (
              <tr key={rose.id} className="hover:bg-white/50 transition-colors border-b border-green-50">
                <th 
                  className="sticky left-0 z-30 bg-white border-r-4 border-green-200 p-5 text-left shadow-lg cursor-pointer transition-all w-[var(--sidebar-width)]"
                  onClick={() => onOpenRoseModal(rose)}
                >
                  <div className="flex flex-col gap-1 overflow-hidden">
                    <div className="flex items-baseline gap-2">
                        <span className="font-bold text-gray-900 font-serif text-[var(--font-main)] leading-tight truncate">{rose.name}</span>
                    </div>
                    {zoomScale > 0.8 && (
                        <div className="flex items-center gap-1.5 text-[var(--font-sub)] truncate">
                           <span className="text-[#4CAF50] font-bold tracking-widest uppercase truncate">
                               {BRAND_MASTER[rose.brand]?.label.split('(')[0] || rose.brand}
                           </span>
                           {rose.year && (
                             <span className="text-gray-400 font-serif italic text-[0.9em] flex-shrink-0">
                               ({rose.year})
                             </span>
                           )}
                        </div>
                    )}
                  </div>
                </th>

                {years.map(year => (
                  <React.Fragment key={year}>
                    {[...Array(12)].map((_, i) => {
                      const month = i + 1;
                      const cellEvents = getEventsForCell(rose.id, year, month);
                      const groupedEvents = getGroupedEvents(cellEvents);
                      return (
                        <td 
                          key={`${year}-${month}`}
                          className="relative h-[var(--cell-height)] border-r border-green-50 align-top hover:bg-green-50 cursor-pointer transition-all"
                          onClick={() => onOpenCareModal(year, month, rose)}
                        >
                          <div className="flex flex-row h-full w-full p-2 gap-1.5 overflow-x-auto overflow-y-hidden items-start no-scrollbar">
                            {groupedEvents.map(group => (
                                <div key={group.type.id} className="flex flex-col gap-1.5 shrink-0">
                                    {group.events.map(ev => {
                                        const prod = ev.productId ? PRODUCT_LIBRARY[ev.productId] : null;
                                        const color = prod ? prod.color : (group.type.color || '#ccc');
                                        return (
                                          <div 
                                            key={ev.id} 
                                            className="flex flex-col items-center justify-center w-[var(--icon-size)] min-w-[32px] h-[var(--icon-size)] min-h-[40px] rounded-lg bg-white border-2 shadow-sm transition-all"
                                            style={{ borderColor: color }}
                                          >
                                              <span className="text-[9px] font-bold leading-none mb-1" style={{ color }}>{parseInt(ev.date.split('-')[2])}</span>
                                              <IconComponent name={group.type.iconName || 'HelpCircle'} color={color} size={zoomScale * 18} />
                                          </div>
                                        );
                                    })}
                                </div>
                            ))}
                          </div>
                        </td>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
