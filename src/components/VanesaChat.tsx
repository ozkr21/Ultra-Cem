import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, AlertCircle, Clock, Trash2, HelpCircle } from "lucide-react";
import { ChatMessage } from "../types";

interface VanesaChatProps {
  onSuggestCalculation?: (type: 'placa' | 'columna' | 'revoque' | 'muro') => void;
}

export default function VanesaChat({ onSuggestCalculation }: VanesaChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("vanesa_chats");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "welcome",
        role: "model",
        content: "¡Hola! Soy **Vanesa Sostenible**, tu asesora técnica experta de **UltraCem** para construcción limpia. \n\nTe ayudo a calcular cantidades exactas de cemento y agregados en Colombia, estimar la huella de carbono de tus obras y evitar el desperdicio prespuestal y ambiental en sitio.\n\n¿Qué proyecto tienes planeado construir hoy?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });
  
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("vanesa_chats", JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const quickPrompts = [
    { label: "Dosificación concreto 3000 PSI", text: "¿Cuáles son las proporciones exactas para concreto de 3000 PSI?" },
    { label: "Evitar desperdicio en obra", text: "¿Qué consejos me das para reducir el desperdicio de cemento y arena en mi obra?" },
    { label: "¿Qué es la huella de carbono?", text: "¿Cómo se mide la huella de CO2 en el cemento y cómo UltraCem ayuda?" }
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          // Limit chat history to last 5 messages for payload light-weightiness
          history: messages.slice(-5).map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact chat model endpoint");
      }

      const data = await response.json();
      
      const botMsg: ChatMessage = {
        id: `bot_${Date.now()}`,
        role: "model",
        content: data.response || "No logré procesar tu mensaje. Por favor intenta de nuevo.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      console.error("Chat error:", err);
      // Fallback message
      const botMsg: ChatMessage = {
        id: `bot_err_${Date.now()}`,
        role: "model",
        content: "⚠️ **Error de Conexión:** Vanesa está temporalmente en mantenimiento preventivo. Te sugiero usar los controles de la calculadora en la pestaña lateral para simular tus mezclas y ver los cálculos sustentables al instante.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm("¿Seguro que deseas borrar el historial de conversación con Vanesa?")) {
      const restart = [
        {
          id: "welcome",
          role: "model",
          content: "¡Listo! He reiniciado nuestra sesión. ¿En qué obra te puedo asistir técnicamente en este momento?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ];
      setMessages(restart);
    }
  };

  // Helper to highlight markdown-like bits in message
  const renderMessageContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, idx) => {
      // Very simple parser for **bold**
      let rendered = line;
      // Bold tags
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-bold text-orange-650">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      const segment = parts.length > 0 ? parts : rendered;
      
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <li key={idx} className="ml-5 list-disc mt-1 text-slate-700 leading-relaxed">
            {line.substring(2)}
          </li>
        );
      }
      
      return (
        <p key={idx} className="mt-1 text-slate-700 leading-relaxed min-h-[0.5rem]">
          {segment}
        </p>
      );
    });
  };

  return (
    <div id="comp-vanesa-chat" className="flex flex-col h-full bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      {/* Chat Header */}
      <div className="bg-white text-slate-800 p-3 flex items-center justify-between border-b border-slate-200 select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-orange-600 flex items-center justify-center text-white font-black text-xs relative shrink-0 shadow-sm">
            V
            <span className="absolute bottom-[-1px] right-[-1px] w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
          </div>
          <div>
            <h3 className="font-extrabold text-xs tracking-tight text-slate-900 uppercase flex items-center gap-1.5">
              Vanesa Sostenible
              <span className="text-[8px] bg-orange-50 text-orange-650 px-1.5 py-0.5 rounded font-mono border border-orange-200 font-bold uppercase tracking-wider">
                Experta AI
              </span>
            </h3>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Cálculo de mezclas & emisiones</p>
          </div>
        </div>
        <button 
          onClick={clearChat}
          title="Borrar conversación"
          className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-rose-600 transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 max-h-[550px] min-h-[350px]">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.role === 'user' ? 'ml-auto items-end animate-fadeIn' : 'mr-auto items-start animate-fadeIn'
            }`}
          >
            <div className={`p-2.5 rounded-xl text-xs shadow-xs ${
              msg.role === 'user' 
                ? 'bg-slate-900 text-slate-100 rounded-tr-none'
                : 'bg-white text-slate-800 border border-slate-200/60 rounded-tl-none'
            }`}>
              <div className="space-y-1">
                {msg.role === 'user' ? msg.content : renderMessageContent(msg.content)}
              </div>
            </div>
            <span className="text-[8px] text-slate-400 mt-0.5 px-0.5 flex items-center gap-1 font-mono">
              <Clock className="w-2.5 h-2.5" />
              {msg.timestamp}
            </span>
          </div>
        ))}
        {loading && (
          <div className="flex flex-col mr-auto max-w-[85%] items-start">
            <div className="bg-white text-slate-800 border border-slate-200/60 p-2.5 rounded-xl rounded-tl-none shadow-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full animate-bounce delay-75"></div>
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                <span className="text-[10px] text-slate-500 ml-1 font-mono">Vanesa está cubicando mezclas...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length <= 2 && !loading && (
        <div className="px-3 pb-2 pt-1.5 bg-slate-50 border-t border-slate-150">
          <p className="text-[8px] text-slate-400 uppercase tracking-wider font-extrabold mb-1 w-full pl-0.5">
            Consultas rápidas de ingeniería:
          </p>
          <div className="flex flex-col gap-1 pointer-events-auto">
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(p.text)}
                className="text-left text-[10px] bg-white border border-slate-200 hover:border-orange-500 hover:bg-orange-50/10 active:bg-orange-50 text-slate-700 py-1 px-2 rounded-lg transition shadow-2xs flex items-center gap-1.5 truncate"
              >
                <HelpCircle className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span className="truncate">{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions Section to jump to calculation tabs */}
      {onSuggestCalculation && (
        <div className="px-3 py-1.5 border-t border-slate-200 bg-slate-100/30 flex flex-wrap gap-1.5 items-center justify-between text-[10px]">
          <span className="text-slate-500 font-medium">¿Deseas simular una mezcla?</span>
          <div className="flex gap-1">
            <button 
              onClick={() => onSuggestCalculation('placa')} 
              className="text-[9px] uppercase font-bold tracking-tight bg-slate-900 border border-slate-900 text-white px-1.5 py-0.5 rounded hover:bg-slate-800 transition"
            >
              Placa
            </button>
            <button 
              onClick={() => onSuggestCalculation('columna')} 
              className="text-[9px] uppercase font-bold tracking-tight bg-slate-900 border border-slate-900 text-white px-1.5 py-0.5 rounded hover:bg-slate-800 transition"
            >
              Columna
            </button>
            <button 
              onClick={() => onSuggestCalculation('revoque')} 
              className="text-[9px] uppercase font-bold tracking-tight bg-slate-900 border border-slate-900 text-white px-1.5 py-0.5 rounded hover:bg-slate-800 transition"
            >
              Revoque
            </button>
          </div>
        </div>
      )}

      {/* Input Form */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
        className="p-2 bg-white border-t border-slate-200 flex gap-2"
      >
        <input 
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escríbele a Vanesa..."
          className="flex-1 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-orange-500 focus:bg-white text-slate-800 placeholder-slate-400"
          disabled={loading}
        />
        <button 
          type="submit"
          disabled={!input.trim() || loading}
          className="bg-orange-600 hover:bg-orange-750 text-white p-2 rounded-lg transition shrink-0 flex items-center justify-center disabled:opacity-40"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
