import { useState, useEffect, useRef } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [preview, setPreview] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const fileRef = useRef();
  const { user } = useAuth();

  const load = () => api.get('/photos').then(r => { setPhotos(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handleUpload = async () => {
    const file = fileRef.current?.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('photo', file);
    fd.append('caption', caption);
    try {
      await api.post('/photos', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setCaption('');
      setPreview(null);
      fileRef.current.value = '';
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'আপলোড ব্যর্থ হয়েছে');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setPreview(URL.createObjectURL(file));
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-forest-600 animate-pulse text-xl">⏳ লোড হচ্ছে...</div></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-forest-800 text-white py-12 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="font-display text-4xl font-bold mb-2">📸 ফটো গ্যালারি</h1>
          <p className="text-forest-200">ট্যুরের স্মরণীয় মুহূর্তগুলো</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Upload Section */}
        {user && (
          <div className="card p-6 mb-8">
            <h3 className="font-bold text-gray-700 mb-4">📤 ছবি আপলোড করুন</h3>
            <div className="flex flex-wrap gap-4 items-start">
              <div className="flex-1 min-w-48">
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-forest-100 file:text-forest-700 file:font-semibold hover:file:bg-forest-200 cursor-pointer" />
                <input type="text" className="input-field mt-2" placeholder="ছবির বিবরণ (ঐচ্ছিক)" value={caption} onChange={e => setCaption(e.target.value)} />
              </div>
              {preview && <img src={preview} alt="preview" className="w-20 h-20 object-cover rounded-lg shadow" />}
              <button onClick={handleUpload} disabled={uploading} className="btn-primary disabled:opacity-60 self-start">
                {uploading ? 'আপলোড হচ্ছে...' : '📤 আপলোড'}
              </button>
            </div>
          </div>
        )}

        {/* Photos Grid */}
        {photos.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-6xl mb-4">📷</div>
            <p className="text-lg">এখনও কোনো ছবি নেই</p>
            {user && <p className="text-sm mt-2">প্রথম ছবিটি আপলোড করুন!</p>}
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {photos.map(photo => (
              <div key={photo.id} className="break-inside-avoid group relative cursor-pointer"
                onClick={() => setSelectedPhoto(photo)}>
                <img
                  src={`/uploads/${photo.filename}`}
                  alt={photo.caption || 'Tour photo'}
                  className="w-full rounded-xl shadow-md group-hover:shadow-xl transition-all group-hover:scale-[1.02]"
                  onError={e => { e.target.src = 'https://via.placeholder.com/300x200/166534/ffffff?text=Photo'; }}
                />
                {photo.caption && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent rounded-b-xl p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-xs">{photo.caption}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setSelectedPhoto(null)}>
          <div className="max-w-3xl max-h-screen" onClick={e => e.stopPropagation()}>
            <img src={`/uploads/${selectedPhoto.filename}`} alt={selectedPhoto.caption} className="max-w-full max-h-[80vh] object-contain rounded-xl" />
            {selectedPhoto.caption && <p className="text-white text-center mt-3">{selectedPhoto.caption}</p>}
            <p className="text-gray-400 text-center text-sm mt-1">📸 {selectedPhoto.uploader_name || 'Unknown'}</p>
            <button onClick={() => setSelectedPhoto(null)} className="block mx-auto mt-4 bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-full transition-colors">বন্ধ করুন ✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
