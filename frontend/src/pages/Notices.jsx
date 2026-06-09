import { useState, useEffect } from 'react';
import api from '../api';

export default function Notices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notices').then(r => { setNotices(r.data); setLoading(false); });
  }, []);

  const formatDate = (d) => new Date(d).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-forest-600 animate-pulse text-xl">⏳ লোড হচ্ছে...</div></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-forest-800 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-display text-4xl font-bold mb-2">📢 নোটিশ বোর্ড</h1>
          <p className="text-forest-200">সকল গুরুত্বপূর্ণ ঘোষণা ও নির্দেশনা</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        {notices.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">📭</div>
            <p>কোনো নোটিশ নেই</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map(n => (
              <div key={n.id} className={`card p-6 border-l-4 ${n.priority === 'high' ? 'border-red-500' : n.priority === 'medium' ? 'border-amber-400' : 'border-forest-400'}`}>
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    {n.priority === 'high' && <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">🔴 জরুরি</span>}
                    {n.priority === 'medium' && <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">🟡 গুরুত্বপূর্ণ</span>}
                    {n.priority === 'normal' && <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">🟢 সাধারণ</span>}
                    <h3 className="text-lg font-bold text-gray-800">{n.title}</h3>
                  </div>
                  <span className="text-xs text-gray-400">{formatDate(n.created_at)}</span>
                </div>
                <p className="mt-3 text-gray-600 leading-relaxed whitespace-pre-wrap">{n.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
