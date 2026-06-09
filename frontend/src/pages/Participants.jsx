import { useState, useEffect } from 'react';
import api from '../api';

export default function Participants() {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/participants').then(r => { setParticipants(r.data); setLoading(false); });
  }, []);

  const filtered = participants.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.student_id.includes(search)
  );

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-forest-600 animate-pulse text-xl">⏳ লোড হচ্ছে...</div></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-forest-800 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-display text-4xl font-bold mb-2">👥 অংশগ্রহণকারী তালিকা</h1>
          <p className="text-forest-200">মোট অনুমোদিত অংশগ্রহণকারী: <strong className="text-white">{participants.length} জন</strong></p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <input
            type="text"
            className="input-field max-w-sm"
            placeholder="🔍 নাম বা আইডি দিয়ে খুঁজুন..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-3">👤</div>
            <p>কোনো অংশগ্রহণকারী পাওয়া যায়নি</p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-forest-700 text-white">
                <tr>
                  <th className="text-left px-4 py-3">#</th>
                  <th className="text-left px-4 py-3">নাম</th>
                  <th className="text-left px-4 py-3">স্টুডেন্ট আইডি</th>
                  <th className="text-left px-4 py-3">পেমেন্ট</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr key={p.id} className={`border-b border-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-forest-50 transition-colors`}>
                    <td className="px-4 py-3 text-gray-400 font-mono">{i + 1}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-forest-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                        {p.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-mono">{p.student_id}</td>
                    <td className="px-4 py-3">
                      <span className={p.payment_status === 'paid' ? 'badge-paid' : 'badge-unpaid'}>
                        {p.payment_status === 'paid' ? '✅ পরিশোধিত' : '⏳ বাকি'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-center text-gray-400 text-sm mt-6">
          মোট {filtered.length} জন দেখাচ্ছে
        </p>
      </div>
    </div>
  );
}
