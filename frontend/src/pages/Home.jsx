import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Home() {
  const [tourInfo, setTourInfo] = useState(null);
  const [notices, setNotices] = useState([]);
  const [stats, setStats] = useState({ participants: 0 });

  useEffect(() => {
    api.get('/tour-info').then(r => setTourInfo(r.data));
    api.get('/notices').then(r => setNotices(r.data.slice(0, 3)));
    api.get('/participants').then(r => setStats({ participants: r.data.length }));
  }, []);

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-forest-800 via-forest-700 to-forest-600 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-6xl mb-4">🌿</div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            {tourInfo?.title || 'Botany 51 Batch'}
          </h1>
          <p className="text-forest-200 text-lg mb-2">ইন্ডাস্ট্রিয়াল স্টাডি ট্যুর ২০২৪</p>
          {tourInfo && (
            <div className="flex flex-wrap justify-center gap-4 mt-6 text-sm">
              <span className="bg-white/20 px-4 py-2 rounded-full">📍 {tourInfo.destination}</span>
              <span className="bg-white/20 px-4 py-2 rounded-full">📅 {formatDate(tourInfo.start_date)} — {formatDate(tourInfo.end_date)}</span>
              <span className="bg-white/20 px-4 py-2 rounded-full">💰 ৳{tourInfo.total_fee?.toLocaleString()}</span>
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link to="/register" className="bg-white text-forest-800 font-bold px-8 py-3 rounded-full hover:bg-forest-100 transition-all shadow-lg">
              রেজিস্ট্রেশন করুন →
            </Link>
            <Link to="/schedule" className="border-2 border-white px-8 py-3 rounded-full hover:bg-white/10 transition-all">
              সময়সূচি দেখুন
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-5xl mx-auto px-4 -mt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '👥', label: 'অংশগ্রহণকারী', value: stats.participants },
            { icon: '📅', label: 'দিন', value: tourInfo ? Math.ceil((new Date(tourInfo.end_date) - new Date(tourInfo.start_date)) / 86400000) + 1 : '—' },
            { icon: '📍', label: 'গন্তব্য', value: tourInfo?.destination?.split(' ')[0] || '—' },
            { icon: '💰', label: 'ফি', value: tourInfo ? `৳${tourInfo.total_fee?.toLocaleString()}` : '—' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl shadow-md p-4 text-center">
              <div className="text-3xl mb-1">{s.icon}</div>
              <div className="text-2xl font-bold text-forest-700">{s.value}</div>
              <div className="text-gray-500 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* About & Notices */}
      <div className="max-w-5xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-8">
        {/* About */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-forest-800 mb-3 flex items-center gap-2">🎯 ট্যুর সম্পর্কে</h2>
          <p className="text-gray-600 leading-relaxed">
            {tourInfo?.description || 'বোটানি বিভাগের ৫১তম ব্যাচের ইন্ডাস্ট্রিয়াল স্টাডি ট্যুরে আপনাকে স্বাগতম।'}
          </p>
          <Link to="/schedule" className="inline-block mt-4 text-forest-600 font-semibold hover:underline">
            সম্পূর্ণ সময়সূচি দেখুন →
          </Link>
        </div>

        {/* Latest Notices */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-forest-800 mb-3 flex items-center gap-2">📢 সাম্প্রতিক নোটিশ</h2>
          <div className="space-y-3">
            {notices.length === 0 ? (
              <p className="text-gray-400">কোনো নোটিশ নেই</p>
            ) : notices.map(n => (
              <div key={n.id} className="border-l-4 border-forest-500 pl-3">
                <div className="flex items-center gap-2">
                  {n.priority === 'high' && <span className="text-red-500 text-xs font-bold">● জরুরি</span>}
                  <span className="font-semibold text-sm text-gray-800">{n.title}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">{n.content.substring(0, 80)}...</p>
              </div>
            ))}
          </div>
          <Link to="/notices" className="inline-block mt-4 text-forest-600 font-semibold hover:underline">
            সব নোটিশ দেখুন →
          </Link>
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-forest-800 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-8">দ্রুত অ্যাক্সেস</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { to: '/schedule', icon: '📅', label: 'সময়সূচি' },
              { to: '/gallery', icon: '📸', label: 'ফটো গ্যালারি' },
              { to: '/participants', icon: '👥', label: 'অংশগ্রহণকারী' },
              { to: '/notices', icon: '📢', label: 'নোটিশ বোর্ড' },
            ].map((item, i) => (
              <Link key={i} to={item.to} className="bg-white/10 hover:bg-white/20 rounded-xl p-6 transition-all">
                <div className="text-4xl mb-2">{item.icon}</div>
                <div className="font-semibold">{item.label}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <footer className="text-center py-6 text-gray-400 text-sm">
        © 2024 Botany 51 Batch | Industrial Study Tour | Developed with 🌿
      </footer>
    </div>
  );
}
