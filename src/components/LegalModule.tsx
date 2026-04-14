import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, ShieldAlert, Gavel, Info, ChevronDown } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const LEYES = [
  {
    titulo: "Maltrato Físico",
    ley: "Artículo 469 del Código Penal de Tamaulipas",
    detalle: "Se imponen penas de prisión de 2 meses a 2 años y multas de 200 a 500 días a quien cause lesiones, dolor o sufrimiento innecesario a un animal doméstico.",
    sancion: "Prisión y Multa Económica",
    icon: <ShieldAlert className="text-red-500" />
  },
  {
    titulo: "Abandono de Animales",
    ley: "Reglamento Municipal de Protección Animal",
    detalle: "El abandono de animales en la vía pública o en inmuebles deshabitados se considera una falta grave. El infractor pierde el derecho a la tenencia futura.",
    sancion: "Multa Administrativa Grave",
    icon: <Gavel className="text-orange-500" />
  },
  {
    titulo: "Negligencia y Omisión",
    ley: "Artículo 12 de la Ley de Protección a los Animales",
    detalle: "No proporcionar alimento, agua, refugio o atención médica veterinaria es sancionable. La autoridad puede asegurar al animal de inmediato.",
    sancion: "Multa de 10 a 100 SUMAS",
    icon: <Info className="text-blue-500" />
  }
];

export default function LegalModule() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-red-100 p-3 rounded-2xl">
          <Scale className="text-red-600" size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Marco Legal Tamaulipas</h2>
          <p className="text-gray-500 text-sm">Conoce tus derechos y los de los animales.</p>
        </div>
      </div>

      <div className="space-y-3">
        {LEYES.map((item, i) => (
          <div key={i} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full p-5 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-gray-50 rounded-xl">
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{item.titulo}</h3>
                  <p className="text-xs text-red-600 font-medium uppercase tracking-wider">{item.ley}</p>
                </div>
              </div>
              <motion.div
                animate={{ rotate: openIndex === i ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown size={20} className="text-gray-400" />
              </motion.div>
            </button>

            <AnimatePresence>
              {openIndex === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  <div className="px-5 pb-5 pt-0 border-t border-gray-50 mt-2">
                    <div className="bg-gray-50 p-4 rounded-xl mt-4">
                      <p className="text-gray-700 text-sm leading-relaxed mb-4">
                        {item.detalle}
                      </p>
                      <div className="flex items-center gap-2 text-xs font-bold text-red-700 bg-red-50 p-2 rounded-lg inline-flex">
                        <ShieldAlert size={14} />
                        Sanción: {item.sancion}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
