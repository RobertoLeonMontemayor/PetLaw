import React, { useState, useEffect } from 'react';
import { auth } from '../firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Shield, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { cn } from '@/src/lib/utils';

import SettingsModal from './SettingsModal';
import { Settings } from 'lucide-react';

export default function Navbar() {
  const [user] = useAuthState(auth);
  const [lang, setLang] = useState<'es' | 'en'>('es');

  useEffect(() => {
    const handleLangChange = (e: any) => setLang(e.detail);
    window.addEventListener('changeLang', handleLangChange);
    return () => window.removeEventListener('changeLang', handleLangChange);
  }, []);

  const login = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider);
  };

  const logout = () => signOut(auth);

  const translations = {
    es: { login: "Iniciar Sesión", profile: "Mi Perfil", logout: "Cerrar Sesión", settings: "Configuración" },
    en: { login: "Login", profile: "My Profile", logout: "Logout", settings: "Settings" }
  };

  const t = translations[lang];

  return (
    <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 sticky top-0 z-[1001] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-2">
            <div className="bg-red-600 p-2 rounded-xl">
              <Shield className="text-white" size={24} />
            </div>
            <span className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">PET<span className="text-red-600">LAW</span></span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('toggleSettings'))}
              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
              title={t.settings}
            >
              <Settings size={20} />
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">{user.displayName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                </div>
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-red-100 dark:border-red-900" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <UserIcon size={20} className="text-gray-400" />
                  </div>
                )}
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('changeTab', { detail: 'perfil' }))}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  title={t.profile}
                >
                  <UserIcon size={20} />
                </button>
                <button
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  title={t.logout}
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={login}
                className="bg-gray-900 dark:bg-red-600 text-white px-6 py-2.5 rounded-full font-bold text-sm flex items-center gap-2 hover:bg-gray-800 dark:hover:bg-red-700 transition-all active:scale-95 shadow-lg shadow-gray-200 dark:shadow-none"
              >
                <LogIn size={18} />
                {t.login}
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
