import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Moon, Sun, Languages, HelpCircle, X, ChevronRight, Globe, RefreshCw } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { seedData } from '../lib/seedData';
import { toast } from 'sonner';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [activeSection, setActiveSection] = useState<'main' | 'faq'>('main');

  const faqs = [
    { q: "¿Cómo realizo una denuncia?", a: "Ve a la pestaña 'Reportar', llena el formulario y envíalo. Tu ubicación se capturará automáticamente." },
    { q: "¿Es anónima mi denuncia?", a: "Sí, aunque inicias sesión para evitar spam, los datos personales no se muestran públicamente en el mapa." },
    { q: "¿Cómo puedo adoptar?", a: "En la sección 'Adopciones' puedes ver las mascotas disponibles y contactar al refugio responsable." },
    { q: "¿Qué hago en una emergencia?", a: "Si la vida del animal corre peligro inmediato, llama al 911 o a Protección Civil (867 712 3030)." }
  ];

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const translations = {
    es: {
      config: "Configuración",
      help: "Ayuda y FAQ",
      darkMode: "Modo Oscuro",
      language: "Idioma",
      adminAccess: "Acceso Administrador",
      adminPassPlaceholder: "Contraseña Admin...",
      placeholder: "Escribe tu mensaje...",
    },
    en: {
      config: "Settings",
      help: "Help & FAQ",
      darkMode: "Dark Mode",
      language: "Language",
      adminAccess: "Admin Access",
      adminPassPlaceholder: "Admin Password...",
      placeholder: "Type your message...",
    }
  };

  const t = translations[lang];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[-1]"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white dark:bg-gray-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden my-auto"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 dark:text-white">
                  {activeSection === 'faq' && (
                    <button onClick={() => setActiveSection('main')} className="mr-2 hover:text-red-600 transition-colors">
                      <ChevronRight className="rotate-180" />
                    </button>
                  )}
                  {activeSection === 'main' ? t.config : t.help}
                </h2>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors dark:text-gray-400">
                  <X size={20} />
                </button>
              </div>

              {activeSection === 'main' ? (
                <div className="space-y-4">
                  {/* Dark Mode */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white dark:bg-gray-700 rounded-xl shadow-sm">
                        {darkMode ? <Moon size={20} className="text-blue-400" /> : <Sun size={20} className="text-orange-400" />}
                      </div>
                      <span className="font-bold text-gray-700 dark:text-gray-200">{t.darkMode}</span>
                    </div>
                    <button 
                      onClick={toggleDarkMode}
                      className={cn(
                        "w-12 h-6 rounded-full transition-colors relative",
                        darkMode ? "bg-red-600" : "bg-gray-300"
                      )}
                    >
                      <motion.div 
                        animate={{ x: darkMode ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>

                  {/* Language */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white dark:bg-gray-700 rounded-xl shadow-sm">
                        <Globe size={20} className="text-green-500" />
                      </div>
                      <span className="font-bold text-gray-700 dark:text-gray-200">{t.language}</span>
                    </div>
                    <select 
                      value={lang}
                      onChange={(e) => {
                        const newLang = e.target.value as 'es' | 'en';
                        setLang(newLang);
                        window.dispatchEvent(new CustomEvent('changeLang', { detail: newLang }));
                      }}
                      className="bg-transparent font-bold text-red-600 outline-none cursor-pointer dark:bg-gray-800"
                    >
                      <option value="es">Español</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  {/* FAQ Link */}
                  <button 
                    onClick={() => setActiveSection('faq')}
                    className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white dark:bg-gray-700 rounded-xl shadow-sm">
                        <HelpCircle size={20} className="text-purple-500" />
                      </div>
                      <span className="font-bold text-gray-700 dark:text-gray-200">{t.help}</span>
                    </div>
                    <ChevronRight size={20} className="text-gray-400" />
                  </button>

                  {/* Debug Seed Data */}
                  <button 
                    onClick={async () => {
                      try {
                        await seedData(true);
                        toast.success("Datos de prueba recargados. Revisa el mapa.");
                      } catch (e) {
                        toast.error("Error al recargar datos");
                      }
                    }}
                    className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white dark:bg-gray-700 rounded-xl shadow-sm">
                        <RefreshCw size={20} className="text-blue-500" />
                      </div>
                      <span className="font-bold text-gray-700 dark:text-gray-200">Recargar Puntos del Mapa</span>
                    </div>
                    <ChevronRight size={20} className="text-gray-400" />
                  </button>

                  {/* Admin Access */}
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white dark:bg-gray-700 rounded-xl shadow-sm">
                        <Settings size={20} className="text-red-500" />
                      </div>
                      <span className="font-bold text-gray-700 dark:text-gray-200">{t.adminAccess}</span>
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="password"
                        placeholder={t.adminPassPlaceholder}
                        className="flex-1 bg-white dark:bg-gray-700 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none dark:text-white"
                        onKeyPress={async (e) => {
                          if (e.key === 'Enter') {
                            const input = e.currentTarget.value;
                            if (input === 'PETLAW3660') {
                              window.dispatchEvent(new CustomEvent('setAdminRole'));
                              e.currentTarget.value = '';
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {faqs.map((faq, i) => (
                    <div key={i} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                      <h4 className="font-bold text-gray-900 dark:text-white mb-2">{faq.q}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
