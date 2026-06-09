import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function Register() {
  const [form, setForm] = useState({ name: '', student_id: '', email: '', phone: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) return setError('পাসওয়ার্ড মিলছে না');
    if (form.password.length < 6) return setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      setSuccess(res.data.message);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'রেজিস্ট্রেশন ব্যর্থ হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 to-forest-100 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🌿</div>
          <h1 className="font-display text-3xl font-bold text-forest-800">রেজিস্ট্রেশন করুন</h1>
          <p className="text-gray-500 mt-1">Botany 51 Batch Industrial Study Tour</p>
        </div>

        <div className="card p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
              ⚠️ {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">
              ✅ {success} <br /><span className="text-xs">কয়েক সেকেন্ডের মধ্যে লগইন পেজে যাচ্ছেন...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">পুরো নাম *</label>
                <input type="text" className="input-field" placeholder="আপনার নাম" value={form.name} onChange={set('name')} required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">স্টুডেন্ট আইডি *</label>
                <input type="text" className="input-field" placeholder="যেমন: 2101001" value={form.student_id} onChange={set('student_id')} required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">ইমেইল *</label>
              <input type="email" className="input-field" placeholder="আপনার ইমেইল" value={form.email} onChange={set('email')} required />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">ফোন নম্বর</label>
              <input type="tel" className="input-field" placeholder="০১XXXXXXXXX" value={form.phone} onChange={set('phone')} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">পাসওয়ার্ড *</label>
                <input type="password" className="input-field" placeholder="কমপক্ষে ৬ অক্ষর" value={form.password} onChange={set('password')} required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">পাসওয়ার্ড নিশ্চিত *</label>
                <input type="password" className="input-field" placeholder="পুনরায় লিখুন" value={form.confirm_password} onChange={set('confirm_password')} required />
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
              ℹ️ রেজিস্ট্রেশনের পর Admin অনুমোদন করলে আপনি লগইন করতে পারবেন।
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-3 text-base disabled:opacity-60">
              {loading ? 'রেজিস্ট্রেশন হচ্ছে...' : 'রেজিস্ট্রেশন করুন'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-gray-500">
            ইতিমধ্যে অ্যাকাউন্ট আছে?{' '}
            <Link to="/login" className="text-forest-600 font-semibold hover:underline">লগইন করুন</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
