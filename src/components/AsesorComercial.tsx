import React, { useState } from "react";
import { 
  Users, 
  PhoneCall, 
  TrendingUp, 
  Leaf, 
  MessageCircle, 
  CheckCircle, 
  AlertTriangle,
  BookOpen,
  Send,
  MessageSquare,
  Search,
  MapPin,
  ClipboardCheck
} from "lucide-react";
import { ClientLead } from "../types";
import { MOCK_CLIENT_LEADS } from "../utils";

interface AsesorComercialProps {
  onNotifyLead?: (leadName: string, message: string) => void;
}

export default function AsesorComercial({ onNotifyLead }: AsesorComercialProps) {
  const [leads, setLeads] = useState<ClientLead[]>(() => {
    const saved = localStorage.getItem("ultracem_leads");
    if (saved) return JSON.parse(saved);
    return MOCK_CLIENT_LEADS;
  });

  const [activeLeadId, setActiveLeadId] = useState<string>(leads[0]?.id || "");
  const [whatsappModalLead, setWhatsappModalLead] = useState<ClientLead | null>(null);
  const [customMsg, setCustomMsg] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const selectedLead = leads.find(l => l.id === activeLeadId);

  const saveLeadsToStorage = (updated: ClientLead[]) => {
    setLeads(updated);
    localStorage.setItem("ultracem_leads", JSON.stringify(updated));
  };

  const handleUpdateStatus = (leadId: string, newStatus: 'pending_contact' | 'contacted' | 'order_placed') => {
    const updated = leads.map(l => l.id === leadId ? { ...l, status: newStatus } : l);
    saveLeadsToStorage(updated);
    
    let msg = "";
    if (newStatus === "contacted") msg = "Lead marcado como Contactado.";
    if (newStatus === "order_placed") msg = "¡Venta cerrada! Pedido ultra-eficiente ingresado al sistema.";
    
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3000);
  };

  const openWhatsappModal = (lead: ClientLead) => {
    setWhatsappModalLead(lead);
    // Build premium customized commercial pitch representation representing Vanesa and advisor
    const pitch = `¡Hola ${lead.name}! Te escribe la asesoría de UltraCem. Analizando tu obra '${lead.currentProject}', queremos proponerte un cambio eco-eficiente: usar '${lead.suggestedProduct}'. \n\nCon esto reduces el desperdicio del 15% al 2%. Ahorras aprox ${lead.ecoSavingsProposal.split('ahorra')[1] || '$210,000 COP y evitas emisiones masivas de carbono.'} ¿Me confirmas si te agendamos un despacho preferencial?`;
    setCustomMsg(pitch);
  };

  const triggerWhatsappSendSimulated = () => {
    if (!whatsappModalLead) return;
    
    // Auto change lead to contacted
    handleUpdateStatus(whatsappModalLead.id, "contacted");
    setWhatsappModalLead(null);
    
    setToastMessage(`Mensaje de asesoría técnica enviado con éxito a ${whatsappModalLead.name}.`);
    setTimeout(() => {
      setToastMessage("");
    }, 4000);
  };

  // Stats for advisor
  const pendingCount = leads.filter(l => l.status === 'pending_contact').length;
  const contactedCount = leads.filter(l => l.status === 'contacted').length;
  const closedCount = leads.filter(l => l.status === 'order_placed').length;

  return (
    <div id="comp-advisor-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 border border-slate-850 text-white px-5 py-3 rounded-xl shadow-lg animate-slideUp flex items-center gap-3">
          <ClipboardCheck className="w-5 h-5 text-emerald-400" />
          <span className="text-xs md:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* LEFT SIDEBAR: CRM Lead List */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs">
        
        <div className="border-b border-slate-100 pb-3 space-y-1">
          <h3 className="font-semibold text-xs md:text-sm text-slate-900 uppercase">Panel Comercial & CRM</h3>
          <p className="text-[11px] text-slate-500">Mapea oportunidades en Barranquilla e impulsa ventas verdes consultivas.</p>
        </div>

        {/* Mini scorecard for advisor progress */}
        <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
          <div className="bg-amber-50 text-amber-800 p-2 rounded-xl border border-amber-100">
            <span className="font-bold font-mono text-xs dblock">{pendingCount}</span>
            <p className="leading-tight text-[9px] text-slate-500">Sin contactar</p>
          </div>
          <div className="bg-sky-50 text-sky-850 p-2 rounded-xl border border-sky-100">
            <span className="font-bold font-mono text-xs dblock">{contactedCount}</span>
            <p className="leading-tight text-[9px] text-slate-500">En gestión</p>
          </div>
          <div className="bg-emerald-50 text-emerald-800 p-2 rounded-xl border border-emerald-100">
            <span className="font-bold font-mono text-xs dblock">{closedCount}</span>
            <p className="leading-tight text-[9px] text-slate-500">Vendido Eco</p>
          </div>
        </div>

        {/* Lead card list */}
        <div className="space-y-2.5">
          {leads.map((l) => {
            const isSelected = l.id === activeLeadId;
            return (
              <div 
                key={l.id}
                onClick={() => setActiveLeadId(l.id)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition relative ${
                  isSelected 
                    ? "border-slate-800 bg-slate-950 text-white shadow-xs" 
                    : "border-slate-150 bg-slate-50/50 hover:bg-slate-50 text-slate-800"
                }`}
              >
                <div className="flex justify-between items-start">
                  <p className="font-bold text-xs md:text-sm tracking-tight">{l.name}</p>
                  
                  {/* Status pills */}
                  {l.status === 'order_placed' ? (
                    <span className="text-[8px] bg-emerald-950/60 text-emerald-400 border border-emerald-900 px-1.5 py-0.5 rounded-full uppercase font-mono font-bold">Cerrado Eco</span>
                  ) : l.status === 'contacted' ? (
                    <span className="text-[8px] bg-sky-950 text-sky-400 border border-sky-900 px-1.5 py-0.5 rounded-full uppercase font-mono">Contactado</span>
                  ) : (
                    <span className="text-[8px] bg-amber-950 text-amber-500 border border-amber-900 px-1.5 py-0.5 rounded-full font-mono uppercase animate-pulse">Pendiente</span>
                  )}
                </div>

                <p className={`text-[11px] font-sans truncate mt-1 ${isSelected ? 'text-slate-400' : 'text-slate-600'}`}>{l.currentProject}</p>
                
                <div className="flex justify-between items-center mt-3 text-[10px] font-sans">
                  <span className="flex items-center gap-1 text-slate-500">
                    <MapPin className="w-3 h-3" /> {l.location}
                  </span>
                  <span className="text-emerald-500 font-bold font-mono">Propuesta verde lista</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* RIGHT WORKSPACE: Consultative Sales Tools */}
      <div className="lg:col-span-7 space-y-6">
        {selectedLead ? (
          <div className="space-y-6">
            
            {/* Header detail */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                <div className="space-y-0.5">
                  <h3 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">{selectedLead.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-2">
                    <span>Contacto: <strong>{selectedLead.phone}</strong></span>
                    <span>•</span>
                    <span>Actividad: <strong>{selectedLead.lastActivityDate}</strong></span>
                  </p>
                </div>

                {/* Mark as closed */}
                {selectedLead.status !== "order_placed" && (
                  <button
                    onClick={() => handleUpdateStatus(selectedLead.id, "order_placed")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-semibold tracking-tight transition flex items-center gap-1.5 shadow-xs"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Cerrar Venta Eco
                  </button>
                )}
              </div>

              {/* Technical pain points detected */}
              <div className="p-3.5 bg-rose-50/50 border border-rose-100 rounded-xl space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Pérdida Crítica Detectada (Venta a Ojo)
                </h4>
                <p className="text-xs text-slate-700 leading-normal">{selectedLead.detectedOpportunity}</p>
              </div>

              {/* Recommended switch solution */}
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 border-b border-emerald-100 pb-2">
                  <Leaf className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-xs font-semibold text-emerald-800 uppercase tracking-tight">Estrategia de Ventas Consultiva Sostenible</h4>
                </div>
                
                <div className="space-y-2">
                  <p className="text-xs text-slate-700 leading-normal font-medium">
                    {selectedLead.ecoSavingsProposal}
                  </p>
                  
                  <div className="p-2.5 bg-white/70 border border-emerald-100/60 rounded-xl text-[11px] text-slate-800 flex justify-between items-center">
                    <span>Producto a Ofrecer: <strong>{selectedLead.suggestedProduct}</strong></span>
                    <span className="text-[10px] text-emerald-700 font-mono font-bold bg-emerald-100 shrink-0 px-2 rounded-full">Eco-Ahorro</span>
                  </div>
                </div>
              </div>

              {/* Trigger notification */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => openWhatsappModal(selectedLead)}
                  className="flex-1 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Simular WhatsApp (Asesor Técnico Vanesa)
                </button>

                {selectedLead.status === 'pending_contact' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedLead.id, "contacted")}
                    className="py-2.5 px-4 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="w-4 h-4 text-slate-500 shrink-0" />
                    Llamar e Iniciar Gestión
                  </button>
                )}
              </div>

            </div>

            {/* Guía argumentativa comercial (Venta de Sostenibilidad) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3.5">
              <h4 className="font-semibold text-xs md:text-sm text-slate-900 flex items-center gap-1.5 uppercase">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Guía Argumentativa: Por qué lo verde sí vende
              </h4>
              <p className="text-[11px] text-slate-500">Utiliza e imprime estas 3 claves para contestar inquietudes típicas de maestros de obra colombianos:</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-normal">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 space-y-1">
                  <p className="font-bold text-slate-800">Objección: "Es más caro lo ecológico"</p>
                  <p className="text-slate-600 text-[11px]">Respuesta: "Al contrario. Al usar morteros listos o mezclas exactas con nuestros cementos adicionados mitigamos el 12% promedio de merma tradicional. Pagas solo lo necesario y ahorras en transporte y limpieza de vía."</p>
                </div>
                
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 space-y-1">
                  <p className="font-bold text-slate-800">Objección: "El cemento verde no pega fuerte"</p>
                  <p className="text-slate-600 text-[11px]">Respuesta: "Falso. Los cementos tipo pozzolánicos e hidráulicos UltraCem tienen adiciones de alto rendimiento que incrementan adherencia y evitan agrietamiento por calor de hidratación."</p>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center font-sans shadow-xs">
            <Users className="w-10 h-10 text-slate-350 mx-auto mb-2" />
            <p className="text-slate-800 font-semibold text-xs">Ningún cliente seleccionado.</p>
            <p className="text-[11px] text-slate-400">Por favor Elige un lead en la barra izquierda para revisar dolores técnicos y propuestas consultivas de UltraCem.</p>
          </div>
        )}
      </div>

      {/* WHATSAPP PITCH MODAL */}
      {whatsappModalLead && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#E5DDD5] rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden font-sans animate-zoomIn">
            
            {/* WhatsApp stylized header */}
            <div className="bg-[#075E54] text-white p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-[#075E54] flex items-center justify-center font-bold font-mono text-sm shrink-0">
                  {whatsappModalLead.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-xs md:text-sm">{whatsappModalLead.name}</h3>
                  <p className="text-[10px] text-emerald-100 opacity-90">Vanesa Sostenible WhatsApp Engine • Conectado</p>
                </div>
              </div>
              <button 
                onClick={() => setWhatsappModalLead(null)} 
                className="text-white hover:text-slate-200 text-xs font-semibold p-1"
              >
                Cerrar
              </button>
            </div>

            {/* WA Chat body */}
            <div className="p-4 space-y-4 max-h-[350px] overflow-y-auto">
              {/* Auto text message */}
              <div className="bg-[#DCF8C6] p-3 rounded-xl rounded-tr-none text-xs md:text-sm text-slate-850 shadow-xs max-w-[90%] ml-auto space-y-2">
                <div className="space-y-1 select-all whitespace-pre-wrap">
                  {customMsg}
                </div>
                <div className="text-right text-[8px] text-slate-500 font-mono">
                  {new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})} ✓✓
                </div>
              </div>
            </div>

            {/* Text input footer resembling Whatsapp */}
            <div className="bg-[#F0F0F0] p-2.5 border-t border-slate-250 flex gap-2 items-center">
              <textarea
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 resize-none h-14"
              />
              <button
                onClick={triggerWhatsappSendSimulated}
                className="bg-[#128C7E] hover:bg-[#075E54] text-white p-2.5 rounded-full transition shrink-0 flex items-center justify-center shadow-xs"
              >
                <Send className="w-4 h-4 transform rotate-45" />
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
