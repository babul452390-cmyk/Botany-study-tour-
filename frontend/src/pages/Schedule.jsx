import { useState, useEffect } from 'react';
import api from '../api';

export default function Schedule() {
  const [schedule, setSchedule] = useState([]);
  const [tourInfo, setTourInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/schedule'), api.get('/tour-info')]).then(([s, t]) => {
      setSchedule(s.data);
      setTourInfo(t.data);
      setLoading(false);
    });
  }, []);

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('bn-BD', { weekday: 'long', day: 'numeric', month: 'long' }) : '';

  const dayColors = ['bg-forest-600', 'bg-teal-600', 'bg-blue-600', 'bg-purple-600', 'bg-orange-600', 'bg-rose-600'];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-forest-600 text-xl animate-pulse">⏳ লোড হচ্ছে...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-forest-800 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-display text-4xl font-bold mb-2">📅 ট্যুর সময়সূচি</h1>
          <p className="text-forest-200">
            {tourInfo?.destination} | {tourInfo?.start_date} — {tourInfo?.end_date}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {schedule.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <div className="text-5xl mb-4">📭</div>
            <p>এখনও সময়সূচি যোগ করা হয়নি</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-forest-200 hidden md:block"></div>

            <div className="space-y-6">
              {schedule.map((day, i) => (
                <div key={day.id} className="relative flex gap-6 md:ml-0">
                  {/* Day number circle */}
                  <div className={`flex-shrink-0 w-16 h-16 rounded-full ${dayColors[i % dayColors.length]} text-white flex flex-col items-center justify-center shadow-lg z-10`}>
                    <div className="text-xs font-bold">দিন</div>
                    <div className="text-xl font-bold">{day.day_number}</div>
                  </div>

                  {/* Content */}
                  <div className="card flex-1 p-5 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">{day.title}</h3>
                        <p className="text-sm text-forest-600 font-medium mt-0.5">
                          📅 {formatDate(day.date)}
                        </p>
                      </div>
                      {day.location && (
                        <span className="bg-forest-100 text-forest-700 px-3 py-1 rounded-full text-sm font-medium">
                          📍 {day.location}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {day.activities}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tour fee box */}
        {tourInfo?.total_fee && (
          <div className="mt-10 bg-gradient-to-r from-forest-700 to-forest-600 text-white rounded-2xl p-6 text-center shadow-xl">
            <div className="text-3xl mb-2">💰</div>
            <h3 className="text-xl font-bold mb-1">মোট ট্যুর ফি</h3>
            <div className="text-4xl font-display font-bold">৳{tourInfo.total_fee.toLocaleString()}</div>
            <p className="text-forest-200 text-sm mt-2">পেমেন্ট সংক্রান্ত তথ্যের জন্য নোটিশ বোর্ড দেখুন</p>
          </div>
        )}
      </div>
    </div>
  );
}
