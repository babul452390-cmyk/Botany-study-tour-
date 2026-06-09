import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [students, setStudents] = useState([]);
  const [notices, setNotices] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [tourInfo, setTourInfo] = useState({});
  const [loading, setLoading] = useState(true);

  // Notice form
  const [noticeForm, setNoticeForm] = useState({ title: '', content: '', priority: 'normal' });
  const [editNotice, setEditNotice] = useState(null);

  // Schedule form
  const [scheduleForm, setScheduleForm] = useState({ day_number: '', date: '', title: '', activities: '', location: '' });
  const [editSchedule, setEditSchedule] = useState(null);

  useEffect(() => {
    if (!isAdmin) { navigate('/login'); return; }
    loadAll();
  }, [isAdmin]);

  const loadAll = async () => {
    setLoading(true);
    const [s, stu, n, sch, t] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/students'),
      api.get('/notices'),
      api.get('/schedule'),
      api.get('/tour-info'),
    ]);
    setStats(s.data);
    setStudents(stu.data);
    setNotices(n.data);
    setSchedule(sch.data);
    setTourInfo(t.data || {});
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/students/${id}/status`, { status });
    loadAll();
  };

  const updatePayment = async (id, payment_status) => {
    const student = students.find(s => s.id === id);
    const payment_amount = payment_status === 'paid' ? (tourInfo.total_fee || 0) : 0;
    await api.patch(`/admin/students/${id}/payment`, { payment_status, payment_amount });
    loadAll();
  };

  const saveNotice = async () => {
    if (!noticeForm.title || !noticeForm.content) return alert('শিরোনাম ও বিষয়বস্তু লিখুন');
    if (editNotice) {
      await api.put(`/admin/notices/${editNotice.id}`, noticeForm);
      setEditNotice(null);
    } else {
      await api.post('/admin/notices', noticeForm);
    }
    setNoticeForm({ title: '', content: '', priority: 'normal' });
    loadAll();
  };

  const deleteNotice = async (id) => {
    if (!confirm('নোটিশ মুছে ফেলবেন?')) return;
    await api.delete(`/admin/notices/${id}`);
    loadAll();
  };

  const saveSchedule = async () => {
    if (!scheduleForm.day_number || !scheduleForm.title || !scheduleForm.date) return alert('সব তথ্য পূরণ করুন');
    if (editSchedule) {
      await api.put(`/admin/schedule/${editSchedule.id}`, scheduleForm);
      setEditSchedule(null);
    } else {
      await api.post('/admin/schedule', scheduleForm);
    }
    setScheduleForm({ day_number: '', date: '', title: '', activities: '', location: '' });
    loadAll();
  };

  const deleteSchedule = async (id) => {
    if (!confirm('এই দিনের সূচি মুছে ফেলবেন?')) return;
    await api.delete(`/admin/schedule/${id}`);
    loadAll();
  };

  const saveTourInfo = async () => {
    await api.put('/admin/tour-info', tourInfo);
    alert('ট্যুর তথ্য আপডেট হয়েছে ✅');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-forest-600 animate-pulse text-xl">⏳ লোড হচ্ছে...</div></div>;

  const tabs = [
    { key: 'dashboard', label: '📊 ড্যাশবোর্ড' },
    { key: 'students', label: '👥 শিক্ষার্থী' },
    { key: 'notices', label: '📢 নোটিশ' },
    { key: 'schedule', label: '📅 সময়সূচি' },
    { key: 'tourinfo', label: '✈️ ট্যুর তথ্য' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-gray-900 to-forest-900 text-white py-6 px-4 shadow-xl">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <div className="text-3xl">⚙️</div>
          <div>
            <h1 className="font-display text-2xl font-bold">Admin Panel</h1>
            <p className="text-gray-300 text-sm">Botany 51 Batch Study Tour — স্বাগতম, {user?.name}</p>
          </div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="bg-white shadow-sm sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-4 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${tab === t.key ? 'border-forest-600 text-forest-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* DASHBOARD TAB */}
        {tab === 'dashboard' && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
              {[
                { label: 'মোট শিক্ষার্থী', value: stats.total, icon: '👥', color: 'bg-blue-500' },
                { label: 'অনুমোদিত', value: stats.approved, icon: '✅', color: 'bg-green-500' },
                { label: 'অপেক্ষমান', value: stats.pending, icon: '⏳', color: 'bg-yellow-500' },
                { label: 'পেমেন্ট সম্পন্ন', value: stats.paid, icon: '💰', color: 'bg-purple-500' },
                { label: 'মোট আয়', value: `৳${(stats.totalRevenue || 0).toLocaleString()}`, icon: '📈', color: 'bg-forest-600' },
              ].map((s, i) => (
                <div key={i} className="card p-5">
                  <div className={`w-10 h-10 ${s.color} text-white rounded-lg flex items-center justify-center text-xl mb-3`}>{s.icon}</div>
                  <div className="text-2xl font-bold text-gray-800">{s.value}</div>
                  <div className="text-sm text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Pending students alert */}
            {stats.pending > 0 && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-center gap-3">
                <span className="text-2xl">⚠️</span>
                <div>
                  <strong className="text-amber-800">{stats.pending} জন শিক্ষার্থী অনুমোদনের অপেক্ষায়</strong>
                  <p className="text-amber-600 text-sm">শিক্ষার্থী ট্যাব থেকে অনুমোদন দিন</p>
                </div>
                <button onClick={() => setTab('students')} className="ml-auto bg-amber-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-amber-600">
                  দেখুন →
                </button>
              </div>
            )}
          </div>
        )}

        {/* STUDENTS TAB */}
        {tab === 'students' && (
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">শিক্ষার্থী ব্যবস্থাপনা</h2>
            <div className="card overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead className="bg-forest-700 text-white">
                  <tr>
                    <th className="text-left px-4 py-3">নাম / আইডি</th>
                    <th className="text-left px-4 py-3">ইমেইল / ফোন</th>
                    <th className="text-left px-4 py-3">স্ট্যাটাস</th>
                    <th className="text-left px-4 py-3">পেমেন্ট</th>
                    <th className="text-left px-4 py-3">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 && (
                    <tr><td colSpan={5} className="text-center py-8 text-gray-400">কোনো শিক্ষার্থী নেই</td></tr>
                  )}
                  {students.map(s => (
                    <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-gray-800">{s.name}</div>
                        <div className="text-xs text-gray-400 font-mono">{s.student_id}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-600">{s.email}</div>
                        <div className="text-xs text-gray-400">{s.phone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge-${s.status}`}>
                          {s.status === 'approved' ? 'অনুমোদিত' : s.status === 'pending' ? 'অপেক্ষমান' : 'বাতিল'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={s.payment_status === 'paid' ? 'badge-paid' : 'badge-unpaid'}>
                          {s.payment_status === 'paid' ? `✅ পরিশোধিত` : '⏳ বাকি'}
                        </span>
                        {s.payment_amount > 0 && <div className="text-xs text-gray-400 mt-0.5">৳{s.payment_amount}</div>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {s.status !== 'approved' && (
                            <button onClick={() => updateStatus(s.id, 'approved')} className="bg-green-100 text-green-700 hover:bg-green-200 px-2 py-1 rounded text-xs font-semibold">✅ অনুমোদন</button>
                          )}
                          {s.status !== 'rejected' && (
                            <button onClick={() => updateStatus(s.id, 'rejected')} className="bg-red-100 text-red-700 hover:bg-red-200 px-2 py-1 rounded text-xs font-semibold">❌ বাতিল</button>
                          )}
                          {s.payment_status !== 'paid' ? (
                            <button onClick={() => updatePayment(s.id, 'paid')} className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-2 py-1 rounded text-xs font-semibold">💰 পেমেন্ট ✓</button>
                          ) : (
                            <button onClick={() => updatePayment(s.id, 'unpaid')} className="bg-gray-100 text-gray-600 hover:bg-gray-200 px-2 py-1 rounded text-xs font-semibold">↩ পূর্বাবস্থা</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* NOTICES TAB */}
        {tab === 'notices' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-bold text-gray-800 mb-4">{editNotice ? '✏️ নোটিশ সম্পাদনা' : '➕ নতুন নোটিশ'}</h3>
              <div className="space-y-3">
                <input className="input-field" placeholder="নোটিশের শিরোনাম" value={noticeForm.title} onChange={e => setNoticeForm({ ...noticeForm, title: e.target.value })} />
                <textarea className="input-field min-h-32 resize-none" placeholder="নোটিশের বিষয়বস্তু..." value={noticeForm.content} onChange={e => setNoticeForm({ ...noticeForm, content: e.target.value })} />
                <select className="input-field" value={noticeForm.priority} onChange={e => setNoticeForm({ ...noticeForm, priority: e.target.value })}>
                  <option value="normal">🟢 সাধারণ</option>
                  <option value="medium">🟡 গুরুত্বপূর্ণ</option>
                  <option value="high">🔴 জরুরি</option>
                </select>
                <div className="flex gap-2">
                  <button onClick={saveNotice} className="btn-primary flex-1">{editNotice ? 'আপডেট করুন' : 'পোস্ট করুন'}</button>
                  {editNotice && <button onClick={() => { setEditNotice(null); setNoticeForm({ title: '', content: '', priority: 'normal' }); }} className="px-4 py-2 bg-gray-200 rounded-lg">বাতিল</button>}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-700 mb-3">বিদ্যমান নোটিশ ({notices.length})</h3>
              <div className="space-y-3">
                {notices.map(n => (
                  <div key={n.id} className="card p-4">
                    <div className="flex justify-between items-start gap-2">
                      <div className="font-semibold text-sm text-gray-800">{n.title}</div>
                      <div className="flex gap-1 flex-shrink-0">
                        <button onClick={() => { setEditNotice(n); setNoticeForm({ title: n.title, content: n.content, priority: n.priority }); }}
                          className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs">✏️</button>
                        <button onClick={() => deleteNotice(n.id)} className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">🗑️</button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{n.content.substring(0, 60)}...</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SCHEDULE TAB */}
        {tab === 'schedule' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-bold text-gray-800 mb-4">{editSchedule ? '✏️ সূচি সম্পাদনা' : '➕ নতুন দিন যোগ'}</h3>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input className="input-field" type="number" placeholder="দিন নং" value={scheduleForm.day_number} onChange={e => setScheduleForm({ ...scheduleForm, day_number: e.target.value })} />
                  <input className="input-field" type="date" value={scheduleForm.date} onChange={e => setScheduleForm({ ...scheduleForm, date: e.target.value })} />
                </div>
                <input className="input-field" placeholder="দিনের শিরোনাম" value={scheduleForm.title} onChange={e => setScheduleForm({ ...scheduleForm, title: e.target.value })} />
                <textarea className="input-field min-h-24 resize-none" placeholder="কার্যক্রম বিবরণ..." value={scheduleForm.activities} onChange={e => setScheduleForm({ ...scheduleForm, activities: e.target.value })} />
                <input className="input-field" placeholder="স্থান (ঐচ্ছিক)" value={scheduleForm.location} onChange={e => setScheduleForm({ ...scheduleForm, location: e.target.value })} />
                <div className="flex gap-2">
                  <button onClick={saveSchedule} className="btn-primary flex-1">{editSchedule ? 'আপডেট' : 'যোগ করুন'}</button>
                  {editSchedule && <button onClick={() => { setEditSchedule(null); setScheduleForm({ day_number: '', date: '', title: '', activities: '', location: '' }); }} className="px-4 py-2 bg-gray-200 rounded-lg">বাতিল</button>}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-700 mb-3">বিদ্যমান সূচি</h3>
              <div className="space-y-3">
                {schedule.map(s => (
                  <div key={s.id} className="card p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="bg-forest-600 text-white text-xs px-2 py-0.5 rounded-full mr-2">দিন {s.day_number}</span>
                        <span className="font-semibold text-sm text-gray-800">{s.title}</span>
                        <div className="text-xs text-gray-400 mt-1">{s.date} | {s.location}</div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => { setEditSchedule(s); setScheduleForm({ day_number: s.day_number, date: s.date, title: s.title, activities: s.activities, location: s.location || '' }); }}
                          className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs">✏️</button>
                        <button onClick={() => deleteSchedule(s.id)} className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">🗑️</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TOUR INFO TAB */}
        {tab === 'tourinfo' && (
          <div className="card p-6 max-w-2xl">
            <h3 className="font-bold text-gray-800 mb-4">✈️ ট্যুর তথ্য আপডেট</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">ট্যুরের শিরোনাম</label>
                <input className="input-field" value={tourInfo.title || ''} onChange={e => setTourInfo({ ...tourInfo, title: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">গন্তব্য</label>
                <input className="input-field" value={tourInfo.destination || ''} onChange={e => setTourInfo({ ...tourInfo, destination: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">শুরুর তারিখ</label>
                  <input type="date" className="input-field" value={tourInfo.start_date || ''} onChange={e => setTourInfo({ ...tourInfo, start_date: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">শেষের তারিখ</label>
                  <input type="date" className="input-field" value={tourInfo.end_date || ''} onChange={e => setTourInfo({ ...tourInfo, end_date: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">ট্যুর ফি (টাকা)</label>
                <input type="number" className="input-field" value={tourInfo.total_fee || ''} onChange={e => setTourInfo({ ...tourInfo, total_fee: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">বিবরণ</label>
                <textarea className="input-field min-h-28 resize-none" value={tourInfo.description || ''} onChange={e => setTourInfo({ ...tourInfo, description: e.target.value })} />
              </div>
              <button onClick={saveTourInfo} className="btn-primary w-full py-3">💾 সংরক্ষণ করুন</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
