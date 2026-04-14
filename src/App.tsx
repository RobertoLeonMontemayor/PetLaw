import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import ReportForm from './components/ReportForm';
import ReportesFeed from './components/ReportesFeed';
import InteractiveMap from './components/InteractiveMap';
import LegalModule from './components/LegalModule';
import Refugios from './components/Refugios';
import Perdidos from './components/Perdidos';
import EmergencySOS from './components/EmergencySOS';
import Campanas from './components/Campanas';
import Blog from './components/Blog';
import { Toaster, toast } from 'sonner';
import { motion } from 'framer-motion';
import { AlertCircle, Map as MapIcon, BookOpen, Heart, Info, PawPrint, Shield as ShieldIcon, Calendar, Plus } from 'lucide-react';
import { cn } from './lib/utils';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';

import { seedData } from './lib/seedData';

import AdminDashboard from './components/AdminDashboard';
import Adopciones from './components/Adopciones';
import UserProfile from './components/UserProfile';

import SettingsModal from './components/SettingsModal';

export default function App() {
  const [user] = useAuthState(auth);
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [activeTab, setActiveTab] = useState<'mapa' | 'reportar' | 'reportes_feed' | 'legal' | 'refugios' | 'perfil' | 'adopciones' | 'admin' | 'perdidos' | 'campanas' | 'blog'>('mapa');
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  useEffect(() => {
    seedData();
    
    const handleTabChange = (e: any) => setActiveTab(e.detail);
    const handleLangChange = (e: any) => setLang(e.detail);
    const handleToggleSettings = () => setIsSettingsOpen(prev => !prev);
    
    const handleSetAdmin = async () => {
      if (!user) {
        toast.error("Debes iniciar sesión para ser admin");
        return;
      }
      try {
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
          // Create basic profile if it doesn't exist yet
          await setDoc(userRef, {
            nombre: user.displayName || 'Usuario',
            email: user.email || '',
            role: 'admin',
            created_at: serverTimestamp()
          });
        } else {
          await updateDoc(userRef, { role: 'admin' });
        }
        
        setRole('admin');
        toast.success("¡Ahora eres Administrador!");
      } catch (error) {
        console.error("Error setting admin role:", error);
        toast.error("Error al asignar rol. Verifica tu conexión.");
      }
    };

    window.addEventListener('changeTab', handleTabChange);
    window.addEventListener('changeLang', handleLangChange);
    window.addEventListener('toggleSettings', handleToggleSettings);
    window.addEventListener('setAdminRole', handleSetAdmin);
    
    return () => {
      window.removeEventListener('changeTab', handleTabChange);
      window.removeEventListener('changeLang', handleLangChange);
      window.removeEventListener('toggleSettings', handleToggleSettings);
      window.removeEventListener('setAdminRole', handleSetAdmin);
    };
  }, [user]);

  useEffect(() => {
    let unsub: (() => void) | undefined;

    if (user) {
      unsub = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
        if (docSnap.exists()) {
          setRole(docSnap.data().role || 'user');
        } else {
          setRole('user');
        }
      });
    } else {
      setRole('user');
    }

    return () => {
      if (unsub) unsub();
    };
  }, [user]);

  const translations = {
    es: {
      mapa: 'Mapa Interactivo',
      reportar: 'Nuevo Reporte',
      reportes_feed: 'Reportes',
      adopciones: 'Adopciones',
      perdidos: 'SOS Mascotas',
      campanas: 'Campañas',
      blog: 'Educación',
      legal: 'Módulo Legal',
      refugios: 'Refugios',
      admin: 'Admin',
      heroTitle: 'PROTEGIENDO A QUIENES',
      heroTitleSpan: 'NO TIENEN VOZ.',
      heroDesc: 'PetLaw es la plataforma ciudadana de Nuevo Laredo para reportar maltrato, conocer las leyes y apoyar a los refugios locales.',
      sabias: '¿Sabías que el maltrato animal es un delito penal?',
      sabiasDesc: 'En Tamaulipas, el Artículo 469 castiga con cárcel a quienes dañen a los animales. No seas cómplice, tu denuncia es anónima y fundamental para la justicia.',
      emergencias: 'Emergencias: 911',
      proteccion: 'Protección Civil: (867) 712-3030',
      footer: '© 2026 PetLaw Nuevo Laredo • Por un trato digno para todos'
    },
    en: {
      mapa: 'Interactive Map',
      reportar: 'New Report',
      reportes_feed: 'Reports',
      adopciones: 'Adoptions',
      perdidos: 'SOS Pets',
      campanas: 'Campaigns',
      blog: 'Education',
      legal: 'Legal Module',
      refugios: 'Shelters',
      admin: 'Admin',
      heroTitle: 'PROTECTING THOSE',
      heroTitleSpan: 'WITHOUT A VOICE.',
      heroDesc: 'PetLaw is the citizen platform of Nuevo Laredo to report abuse, know the laws and support local shelters.',
      sabias: 'Did you know that animal abuse is a criminal offense?',
      sabiasDesc: 'In Tamaulipas, Article 469 punishes with prison those who harm animals. Do not be an accomplice, your report is anonymous and fundamental for justice.',
      emergencias: 'Emergencies: 911',
      proteccion: 'Civil Protection: (867) 712-3030',
      footer: '© 2026 PetLaw Nuevo Laredo • For a dignified treatment for all'
    }
  };

  const t = translations[lang];

  const tabs = [
    { id: 'mapa', label: t.mapa, icon: <MapIcon size={20} /> },
    { id: 'reportes_feed', label: t.reportes_feed, icon: <AlertCircle size={20} /> },
    { id: 'reportar', label: t.reportar, icon: <Plus size={20} /> },
    { id: 'perdidos', label: t.perdidos, icon: <AlertCircle size={20} className="text-red-500" /> },
    { id: 'campanas', label: t.campanas, icon: <Calendar size={20} /> },
    { id: 'adopciones', label: t.adopciones, icon: <PawPrint size={20} /> },
    { id: 'blog', label: t.blog, icon: <BookOpen size={20} /> },
    { id: 'legal', label: t.legal, icon: <BookOpen size={20} /> },
    { id: 'refugios', label: t.refugios, icon: <Heart size={20} /> },
    ...(role === 'admin' ? [{ id: 'admin', label: t.admin, icon: <ShieldIcon size={20} /> }] : []),
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFD] dark:bg-gray-950 text-gray-900 dark:text-white font-sans selection:bg-red-100 selection:text-red-900 transition-colors">
      <Navbar />
      <Toaster position="top-center" richColors />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <section className="mb-16 text-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl sm:text-7xl font-black tracking-tighter mb-6 leading-[0.9]"
          >
            {t.heroTitle} <br />
            <span className="text-red-600">{t.heroTitleSpan}</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto"
          >
            {t.heroDesc}
          </motion.p>
        </section>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all active:scale-95",
                activeTab === tab.id 
                  ? "bg-red-600 text-white shadow-lg shadow-red-200 dark:shadow-none" 
                  : "bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-100 dark:border-gray-800 shadow-sm"
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="min-h-[600px]">
          {activeTab === 'mapa' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <InteractiveMap />
            </motion.div>
          )}
          {activeTab === 'reportar' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ReportForm />
            </motion.div>
          )}
          {activeTab === 'reportes_feed' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ReportesFeed />
            </motion.div>
          )}
          {activeTab === 'legal' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto">
              <LegalModule />
            </motion.div>
          )}
          {activeTab === 'refugios' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Refugios isAdmin={role === 'admin'} />
            </motion.div>
          )}
          {activeTab === 'perfil' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <UserProfile />
            </motion.div>
          )}
          {activeTab === 'adopciones' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Adopciones />
            </motion.div>
          )}
          {activeTab === 'perdidos' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Perdidos />
            </motion.div>
          )}
          {activeTab === 'campanas' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Campanas />
            </motion.div>
          )}
          {activeTab === 'blog' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Blog />
            </motion.div>
          )}
          {activeTab === 'admin' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AdminDashboard />
            </motion.div>
          )}
        </div>

        {/* Info Banner */}
        <section className="mt-20 bg-gray-900 dark:bg-red-900 rounded-[2.5rem] p-8 sm:p-16 text-white relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-4xl font-bold mb-6 leading-tight">{t.sabias}</h2>
            <p className="text-gray-400 dark:text-red-100 text-lg mb-8">
              {t.sabiasDesc}
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-sm">
                <Info size={18} className="text-red-500 dark:text-white" />
                <span className="text-sm font-medium">{t.emergencias}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-sm">
                <ShieldIcon size={18} className="text-red-500 dark:text-white" />
                <span className="text-sm font-medium">{t.proteccion}</span>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-red-600/20 to-transparent hidden lg:block" />
        </section>
      </main>

      <Chatbot isOpen={isChatbotOpen} setIsOpen={setIsChatbotOpen} />
      {!isChatbotOpen && <EmergencySOS />}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      <footer className="border-t border-gray-100 dark:border-gray-800 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-400 dark:text-gray-500 font-medium tracking-widest uppercase">
            {t.footer}
          </p>
        </div>
      </footer>
    </div>
  );
}

function Shield({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  );
}
