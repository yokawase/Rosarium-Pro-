
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Rose, CareEvent } from '../types';
import { CARE_TYPES } from '../constants';
import { Users, Info, Camera, ArrowRight, Sparkles, Leaf, Image as ImageIcon, Search, Wind, Droplets, Award, Scroll } from 'lucide-react';

interface DashboardProps {
  roses: Rose[];
  events: CareEvent[];
  onStartRecord: () => void;
  onStartDiagnosis: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ roses, events, onStartRecord, onStartDiagnosis }) => {
  const currentYear = new Date().getFullYear();
  
  // Stats
  const typeCounts = events.reduce((acc, ev) => {
    acc[ev.typeId] = (acc[ev.typeId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.keys(typeCounts).map(typeId => {
    const type = CARE_TYPES.find(t => t.id === typeId);
    return { name: type?.label || typeId, value: typeCounts[typeId], color: type?.color || '#ccc' };
  });

  return (
    <div className="flex-grow overflow-y-auto bg-[#FFFDE7] animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 pb-32">
        
        {/* Today's Highlight Card - Silver Style */}
        <section className="bg-white rounded-[2rem] overflow-hidden shadow-xl border-2 border-green-100">
          <div className="relative h-72 bg-gray-200">
            <img 
              src="https://images.unsplash.com/photo-1496857239036-1fb137683000?auto=format&fit=crop&q=80&w=800" 
              alt="Today's Rose" 
              className="w-full h-full object-cover"
            />
            <div className="absolute top-6 left-6 bg-[#E91E63] text-white px-6 py-2 rounded-full text-lg font-bold shadow-lg">
              今日のピックアップ
            </div>
            {/* Expert's Insight (Tangible Trust) */}
            <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-green-100 max-w-sm">
                <div className="flex items-center gap-2 mb-1">
                    <Sparkles size={16} className="text-[#4CAF50]" />
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Expert's Insight</span>
                </div>
                <p className="text-sm font-serif text-gray-800">
                    「素晴らしい花弁の巻きです。昨年の写真と比較しても、肥料の効果が色濃く出ておりますね。」
                </p>
            </div>
          </div>
          
          <div className="p-8">
            <h2 className="text-4xl font-serif font-bold text-gray-900 mb-4">シェエラザード</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={onStartRecord}
                className="w-full bg-[#4CAF50] hover:bg-green-600 text-white text-2xl font-bold py-6 rounded-2xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-4"
              >
                <Camera size={32} />
                記録を始める
              </button>
              <button 
                onClick={onStartDiagnosis}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-2xl font-bold py-6 rounded-2xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-4"
              >
                <Sparkles size={32} />
                AI健康診断
              </button>
            </div>
          </div>
        </section>

        {/* New Strategy: Tangible Trust & Micro-climate Advice */}
        {/* 「具体的推奨」による認知負荷低減 */}
        <section className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-[2.5rem] border border-blue-100 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-10">
                 <Wind size={120} className="text-blue-900" />
             </div>
             <h3 className="text-sm font-bold text-blue-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                 <Wind size={18} />
                 Micro-climate Forecast
             </h3>
             <div className="flex flex-col md:flex-row gap-6 items-start relative z-10">
                 <div className="flex-1">
                     <p className="text-2xl font-serif font-bold text-gray-800 mb-2">
                         現在、南風（5m/s）が吹いています。
                     </p>
                     <p className="text-gray-600 leading-relaxed mb-4">
                         あなたのベランダ（15階相当）では、通常の2倍の速さで土が乾く予報です。
                         <span className="font-bold text-blue-700 underline decoration-blue-300 decoration-2 underline-offset-4 ml-1">
                             今すぐ「リキダス」を1000倍希釈で与えてください。
                         </span>
                     </p>
                 </div>
                 <div className="bg-white/60 p-4 rounded-2xl border border-white flex flex-col items-center gap-2 min-w-[120px]">
                     <Droplets size={32} className="text-blue-500" />
                     <span className="text-xs font-bold text-gray-500">Water Stress</span>
                     <span className="text-xl font-bold text-red-500">High</span>
                 </div>
             </div>
        </section>

        {/* New Strategy: Citizen Science Mission */}
        {/* 「エンタメ性を市民科学へ昇華」 */}
        <section className="bg-[#FFF8E1] p-6 rounded-[2.5rem] border border-amber-200 shadow-sm relative overflow-hidden group cursor-pointer hover:shadow-md transition-all">
             {/* Background Pattern */}
             <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#F59E0B 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
             
             <div className="relative z-10">
                 <div className="flex justify-between items-start mb-4">
                     <div className="flex items-center gap-3">
                         <div className="bg-amber-500 text-white p-2 rounded-xl shadow-md">
                             <Scroll size={24} />
                         </div>
                         <div>
                             <h3 className="text-sm font-bold text-amber-800 uppercase tracking-widest">Call for Action</h3>
                             <p className="text-xs text-amber-600">市民科学プロジェクト</p>
                         </div>
                     </div>
                     <div className="bg-white px-3 py-1 rounded-full border border-amber-200 text-xs font-bold text-amber-700 flex items-center gap-1">
                         <Users size={12} />
                         <span>328人参加中</span>
                     </div>
                 </div>

                 <h4 className="text-xl font-serif font-bold text-gray-800 mb-2">
                     木村卓功氏からの招集：『耐陰性』の限界調査
                 </h4>
                 <p className="text-gray-700 text-sm mb-6 leading-relaxed">
                     「北向きベランダで『シェエラザード』を育てている方のデータが不足しています。
                     あなたの記録が、次世代の『タイプ0』バラ開発の鍵になります。」
                 </p>

                 <div className="flex items-center gap-4">
                     <button className="flex-1 bg-amber-500 text-white py-3 rounded-xl font-bold text-sm shadow-md group-hover:bg-amber-600 transition-colors flex items-center justify-center gap-2">
                         <Camera size={18} />
                         報告用写真を撮る
                     </button>
                     <div className="flex -space-x-2">
                         {[1,2,3].map(i => (
                             <div key={i} className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[8px] font-bold text-gray-500">
                                 USR
                             </div>
                         ))}
                     </div>
                 </div>
             </div>
        </section>

        {/* Analytics Charts */}
        <div className="space-y-6">
          <h3 className="text-2xl font-serif font-bold text-gray-800 px-2 border-l-4 border-[#4CAF50] ml-2">Garden Data</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Type Counts Pie */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">お世話の分布</h4>
                <div className="h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                        {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                    {pieData.slice(0, 4).map(d => (
                        <div key={d.name} className="flex items-center gap-2 text-xs font-bold text-gray-600">
                            <span className="w-2 h-2 rounded-full" style={{backgroundColor: d.color}}></span>
                            {d.name}
                        </div>
                    ))}
                </div>
              </div>

              {/* Totals Summary with Badges */}
              <div className="bg-[#4CAF50] p-8 rounded-3xl shadow-lg text-white flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Award size={100} />
                  </div>
                  
                  <div className="space-y-6 relative z-10">
                      <div>
                          <p className="text-green-100 text-sm font-bold uppercase tracking-widest">Total My Roses</p>
                          <div className="flex items-baseline gap-2">
                              <span className="text-6xl font-serif font-bold">{roses.length}</span>
                              <span className="text-xl">株</span>
                          </div>
                      </div>
                      <div>
                          <p className="text-green-100 text-sm font-bold uppercase tracking-widest">Total Activities</p>
                          <div className="flex items-baseline gap-2">
                              <span className="text-6xl font-serif font-bold">{events.length}</span>
                              <span className="text-xl">件</span>
                          </div>
                      </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-white/20">
                      <div className="flex items-center gap-2 mb-2">
                          <Award size={18} className="text-yellow-300" />
                          <span className="text-xs font-bold uppercase tracking-widest text-green-100">Earned Title</span>
                      </div>
                      <p className="font-serif text-lg font-bold">
                          シェードガーデン・リサーチャー
                      </p>
                  </div>
              </div>
          </div>
        </div>

        {/* Quick Link to Album */}
        <button 
          onClick={() => {}} // Handle album navigation if prop added
          className="w-full bg-white p-6 rounded-3xl border-2 border-green-50 flex items-center justify-between group shadow-sm hover:shadow-md transition-all"
        >
            <div className="flex items-center gap-4">
                <div className="bg-pink-100 p-3 rounded-2xl text-[#E91E63]">
                    <ImageIcon size={32} />
                </div>
                <div className="text-left">
                    <h4 className="text-xl font-bold text-gray-800">Garden Album</h4>
                    <p className="text-sm text-gray-400">成長の記録を写真で振り返る</p>
                </div>
            </div>
            <ArrowRight size={28} className="text-gray-300 group-hover:text-[#4CAF50] group-hover:translate-x-1 transition-all" />
        </button>

      </div>
    </div>
  );
};
