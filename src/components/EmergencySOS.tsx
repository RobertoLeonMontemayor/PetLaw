import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Phone, HeartPulse, ShieldAlert, Info, ChevronRight } from 'lucide-react';

export default function EmergencySOS() {
  const [isOpen, setIsOpen] = useState(false);

  const guides = [
    {
      title: "Atropellamiento",
      steps: [
        "Mantén la calma y asegura el área.",
        "No muevas al animal bruscamente (posible lesión espinal).",
        "Usa una tabla o manta como camilla improvisada.",
        "Cúbrelo para evitar shock térmico.",
        "Traslada de inmediato a una clínica 24h."
      ],
      icon: <HeartPulse className="text-red-500" />
    },
    {
      title: "Envenenamiento",
      steps: [
        "Identifica la sustancia si es posible.",
        "NO induzcas el vómito sin consejo médico.",
        "Lleva al animal y la muestra del tóxico al veterinario.",
        "Mantén las vías respiratorias despejadas."
      ],
      icon: <ShieldAlert className="text-orange-500" />
    },
    {
      title: "Golpe de Calor",
      steps: [
        "Mueve al animal a un lugar fresco y sombreado.",
        "Moja su cuerpo con agua templada (NO helada).",
        "Ofrece agua fresca pero no lo obligues a beber.",
        "Usa un ventilador si es posible."
      ],
      icon: <AlertTriangle className="text-yellow-500" />
    }
  ];

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-8 z-[1000] bg-red-600 text-white p-4 rounded-full shadow-2xl shadow-red-500/50 flex items-center gap-2 group"
      >
        <AlertTriangle size={24} className="animate-pulse" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 font-bold whitespace-nowrap">
          EMERGENCIA SOS
        </span>
      </motion.button>

      {/* Modal Guide */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[7000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="relative bg-white dark:bg-gray-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="bg-red-600 p-8 text-white">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-3xl font-black tracking-tight">Guía de Emergencia SOS</h2>
                  <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <p className="text-red-100 font-medium">Primeros auxilios básicos mientras llegas al veterinario.</p>
              </div>

              <div className="p-8 space-y-8">
                {/* Emergency Numbers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <a href="tel:911" className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-100 dark:border-red-800 hover:scale-105 transition-all">
                    <div className="flex items-center gap-3">
                      <Phone className="text-red-600" />
                      <span className="font-black text-xl text-red-600">911</span>
                    </div>
                    <span className="text-xs font-bold text-red-400 uppercase">Emergencias</span>
                  </a>
                  <a href="tel:8677123030" className="flex items-center justify-between p-4 bg-gray-900 rounded-2xl hover:scale-105 transition-all">
                    <div className="flex items-center gap-3">
                      <Phone className="text-white" />
                      <span className="font-black text-sm text-white">867 712 3030</span>
                    </div>
                    <span className="text-xs font-bold text-gray-400 uppercase">Protección Civil</span>
                  </a>
                </div>

                {/* Guides */}
                <div className="space-y-6">
                  {guides.map((guide, i) => (
                    <div key={i} className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-xl">
                          {guide.icon}
                        </div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">{guide.title}</h3>
                      </div>
                      <ul className="space-y-2">
                        {guide.steps.map((step, j) => (
                          <li key={j} className="flex items-start gap-3 text-gray-600 dark:text-gray-400 text-sm">
                            <ChevronRight size={16} className="text-red-500 mt-0.5 shrink-0" />
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800 flex items-start gap-4">
                  <Info className="text-blue-600 shrink-0" />
                  <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
                    <strong>Nota Importante:</strong> Esta guía es informativa. En cualquier caso de emergencia, la prioridad absoluta es contactar a un médico veterinario profesional de inmediato.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
