import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, X, MessageCircle } from "lucide-react";
import { cn } from "@/src/lib/utils";
import ReactMarkdown from 'react-markdown';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  role: 'user' | 'bot';
  text: string;
}

interface ChatbotProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Chatbot({ isOpen, setIsOpen }: ChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: '¡Hola! Soy el asistente de PetLaw. ¿En qué puedo ayudarte hoy? Puedes preguntarme sobre leyes de protección animal en Tamaulipas, cómo hacer un reporte o dónde encontrar refugios.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMessage,
        config: {
          systemInstruction: `Eres un asistente experto de PetLaw, una plataforma de protección animal en Nuevo Laredo, Tamaulipas. 
          
          Tus respuestas deben ser:
          1. ESTRUCTURADAS: Usa Markdown (negritas, listas, títulos) para organizar la información.
          2. ESPACIADAS: Deja siempre un doble salto de línea entre párrafos y secciones para que el texto no se vea amontonado.
          3. PROFESIONALES Y AMABLES.
          4. BASADAS EN DOCUMENTOS OFICIALES:
             - Si te piden información del CÓDIGO PENAL, recurre a: https://sinmaltrato.org/files/atlas/tam/codigo-penal-tam.pdf y brinda la información solicitada.
             - Si te piden el REGLAMENTO (de Protección a los Animales Domésticos de Nuevo Laredo), recurre a: https://po.tamaulipas.gob.mx/wp-content/uploads/2024/03/017_Laredo_Animales_Domesticos.pdf y da información resumida.
             - Si te piden la LEY DE PROTECCIÓN A LOS ANIMALES (del Estado de Tamaulipas), recurre a: https://www.congresotamaulipas.gob.mx/Parlamentario/Archivos/Leyes/ley_proteccion_animales_edo_tamaulipas%20f.pdf y da información resumida.
          
          Instrucciones adicionales:
          - Si el usuario quiere reportar, guíalo a la sección 'Reportar'.
          - Si no conoces la respuesta exacta, invita al usuario a consultar los enlaces proporcionados.`,
        },
      });

      const botText = response.text || "Lo siento, tuve un problema al procesar tu solicitud. Intenta de nuevo.";
      setMessages(prev => [...prev, { role: 'bot', text: botText }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { role: 'bot', text: "Hubo un error al conectar con el servidor de IA." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="bg-white border border-gray-200 rounded-2xl shadow-2xl w-80 sm:w-96 mb-4 flex flex-col overflow-hidden h-[500px]"
          >
            {/* Header */}
            <div className="bg-red-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Bot size={20} />
                <span className="font-semibold">Asistente PetLaw</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:bg-red-700 p-1 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50">
              {messages.map((msg, i) => (
                <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[85%] p-4 rounded-2xl text-sm shadow-sm leading-loose text-left",
                    msg.role === 'user' ? "bg-red-600 text-white rounded-tr-none whitespace-pre-wrap" : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                  )}>
                    {msg.role === 'bot' ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-3 prose-headings:mb-4 prose-headings:mt-6 prose-ul:my-3 prose-li:my-1">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none shadow-sm">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-100 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Escribe tu mensaje..."
                className="flex-1 bg-gray-100 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              />
              <button
                onClick={handleSend}
                disabled={isLoading}
                className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-red-600 text-white p-4 rounded-full shadow-lg hover:bg-red-700 transition-all hover:scale-110 active:scale-95"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}
