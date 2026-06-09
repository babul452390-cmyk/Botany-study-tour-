import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const navLinks = [
    { to: '/', label: 'হোম' },
    { to: '/schedule', label: 'সময়সূচি' },
    { to: '/notices', label: 'নোটিশ' },
    { to: '/participants', label: 'অংশগ্রহণকারী' },
    { to: '/gallery', label: 'গ্যালারি' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-forest-800 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🌿</span>
            <div>
              <div className="font-display font-bold text-sm leading-tight">Botany 51 Batch</div>
              <div className="text-xs text-forest-300">Industrial Study Tour</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`px-3 py-2 rounded-lg text-sm transition-colors ${isActive(link.to) ? 'bg-forest-600 text-white' : 'text-forest-200 hover:bg-forest-700'}`}>
                {link.label}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center gap-2 ml-3">
                {isAdmin && (
                  <Link to="/admin" className="bg-amber-500 hover:bg-amber-600 px-3 py-2 rounded-lg text-sm font-semibold transition-colors">
                    ⚙️ Admin
                  </Link>
                )}
                <div className="text-sm text-forest-300 px-2">{user.name}</div>
                <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded-lg text-sm transition-colors">
                  লগআউট
                </button>
              </div>
            ) : (
              <div className="flex gap-2 ml-3">
                <Link to="/login" className="bg-forest-600 hover:bg-forest-500 px-4 py-2 rounded-lg text-sm transition-colors">লগইন</Link>
                <Link to="/register" className="bg-white text-forest-800 hover:bg-forest-100 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">রেজিস্ট্রেশন</Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg hover:bg-forest-700">
            <span className="text-xl">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-1 border-t border-forest-700 pt-2">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                className={`block px-4 py-2 rounded-lg text-sm ${isActive(link.to) ? 'bg-forest-600' : 'hover:bg-forest-700'}`}>
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-2 bg-amber-500 rounded-lg text-sm">⚙️ Admin Panel</Link>}
                <div className="px-4 py-2 text-forest-300 text-sm">{user.name}</div>
                <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="block w-full text-left px-4 py-2 bg-red-600 rounded-lg text-sm">লগআউট</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-4 py-2 bg-forest-600 rounded-lg text-sm">লগইন</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="block px-4 py-2 bg-white text-forest-800 rounded-lg text-sm font-semibold">রেজিস্ট্রেশন</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
