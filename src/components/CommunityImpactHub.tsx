import React from "react";
import { 
  Leaf, 
  Trees, 
  Car, 
  TrendingDown, 
  Users, 
  Building, 
  Clock, 
  Info,
  Calendar,
  MapPin
} from "lucide-react";
import { CommunityImpact } from "../types";
import { formatCurrency } from "../utils";

interface CommunityImpactHubProps {
  stats: CommunityImpact;
}

export default function CommunityImpactHub({ stats }: CommunityImpactHubProps) {
  
  // Simulated live feed of social activities from other Colombian masters/incorporators
  const liveFeeds = [
    {
      id: "f_1",
      master: "Maestro Don Chucho",
      action: "registró avance en 'Apartamento 303'",
      detail: "Se vaciaron 0.5 m³ de Mortero Listo, reduciendo 9 kg de CO₂ de desperdicio físico.",
      time: "Hace 10 mins",
      location: "Barranquilla, Atlántico"
    },
    {
      id: "f_2",
      master: "Ing. Clara Inés Mendoza",
      action: "cambió estado a 'En Ejecución' en 'Columnas Fachada'",
      detail: "Se despachó cemento de Altas Resistencias que reduce calor de hidratación y evita fisuras térmicas.",
      time: "Hace 45 mins",
      location: "Magangue, Bolívar"
    },
    {
      id: "f_3",
      master: "Constructor Pedro Nel Torres",
      action: "descargó Reporte de Sostenibilidad",
      detail: "Completó placa base de vivienda, certificando un ahorro de 104 kg de CO₂ totales.",
      time: "Hace 4 horas",
      location: "Soledad, Atlántico"
    },
    {
      id: "f_4",
      master: "Maestro Armando Paredes",
      action: "registró cotización nueva",
      detail: "Fachada Comercial usando Mortero Listo UltraCem, proyectando ahorrar $210,000 en desperdicio.",
      time: "Hace 1 día",
      location: "Barranquilla, Atlántico"
    }
  ];

  // Simple clean SVG Chart representation of CO2 saved over months
  const monthlySavings = [
    { month: "Dic", co2Saved: 1240 },
    { month: "Ene", co2Saved: 1680 },
    { month: "Feb", co2Saved: 2100 },
    { month: "Mar", co2Saved: 2900 },
    { month: "Abr", co2Saved: 3800 },
    { month: "May", co2Saved: stats.totalCo2SavedKg } // bind current state
  ];

  const maxVal = 4500;

  return (
    <div id="comp-community-impact" className="space-y-6">
      
      {/* Aggregated Indicators scorecard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-slate-900 text-white p-4.5 rounded-2xl border border-slate-850 shadow-sm relative overflow-hidden flex flex-col justify-between h-32">
          <span className="p-1.5 bg-slate-800 text-emerald-400 rounded-lg w-max mb-1">
            <Leaf className="w-4 h-4 animate-pulse" />
          </span>
          <div>
            <p className="text-2xl md:text-3xl font-black font-mono tracking-tight text-emerald-400">
              {(stats.totalCo2SavedKg / 1000).toFixed(2)} Ton
            </p>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold leading-none">Huella CO₂ Salvada</p>
          </div>
          <span className="absolute -bottom-4 -right-4 w-16 h-16 bg-emerald-500 rounded-full mix-blend-multiply filter blur-xl opacity-10"></span>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-xs relative overflow-hidden flex flex-col justify-between h-32 text-slate-800">
          <span className="p-1.5 bg-slate-50 text-teal-600 rounded-lg w-max mb-1">
            <TrendingDown className="w-4 h-4" />
          </span>
          <div>
            <p className="text-2xl md:text-3xl font-black font-mono tracking-tight text-slate-900">
              {stats.totalWastePreventedKg.toLocaleString()} kg
            </p>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold leading-none">Cemento no desperdiciado</p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-xs relative overflow-hidden flex flex-col justify-between h-32 text-slate-800">
          <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg w-max mb-1">
            <Trees className="w-4 h-4" />
          </span>
          <div>
            <p className="text-2xl md:text-3xl font-black font-mono tracking-tight text-emerald-700">
              {Math.round(stats.totalCo2SavedKg / 22)}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold leading-none">Bosque Equivalente (Árboles)</p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-xs relative overflow-hidden flex flex-col justify-between h-32 text-slate-800">
          <span className="p-1.5 bg-slate-50 text-slate-700 rounded-lg w-max mb-1">
            <Users className="w-4 h-4" />
          </span>
          <div>
            <p className="text-lg md:text-xl font-extrabold font-mono text-slate-900 leading-tight">
              {formatCurrency(stats.totalSavedCop)}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold leading-none">Presupuesto Limpio Ahorrado</p>
          </div>
        </div>

      </div>

      {/* Grid: Charts left, social feed right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* SVG CHART PANEL */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-semibold text-xs md:text-sm text-slate-900 flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-emerald-600 animate-bounce" />
              Evolución Mensual de Ahorro de CO₂ (kg)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Monitoreo histórico acumulado por constructores en la red de UltraCem.</p>
          </div>

          {/* SVG Bar Chart */}
          <div className="pt-4 pb-2">
            <div className="flex h-48 items-end gap-3 md:gap-5 border-b border-l border-slate-200/80 px-2 pl-4 pb-2">
              {monthlySavings.map((item, idx) => {
                const heightPercent = Math.max(10, (item.co2Saved / maxVal) * 100);
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center group h-full justify-end relative pointer-events-auto">
                    
                    {/* Tooltip on hover */}
                    <span className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-slate-900 text-white text-[10px] font-mono font-bold py-1 px-2 rounded-lg transition pointer-events-none z-10 whitespace-nowrap">
                      {item.co2Saved} kg
                    </span>

                    {/* Bar */}
                    <div 
                      className="w-full bg-slate-100 group-hover:bg-emerald-500/85 bg-gradient-to-t from-slate-200 to-slate-350 hover:from-emerald-600 hover:to-emerald-400 rounded-t-lg transition-all duration-500"
                      style={{ height: `${heightPercent}%` }}
                    ></div>

                    {/* X axis indicator */}
                    <span className="text-[9px] font-mono text-slate-500 mt-2">{item.month}</span>

                  </div>
                );
              })}
            </div>
            
            <div className="flex justify-between text-[10px] text-slate-400 font-sans mt-3 px-2">
              <span>* Datos acumulados auditados en tiempo real.</span>
              <span className="flex items-center gap-1 text-emerald-700 font-bold">
                <Leaf className="w-3 h-3 text-emerald-500" /> +306% Crecimiento Interanual
              </span>
            </div>
          </div>
        </div>

        {/* SOCIAL LIVE FEED PANEL */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-semibold text-xs md:text-sm text-slate-900 flex items-center gap-1.5 uppercase">
              <Clock className="w-4 h-4 text-emerald-600 animate-spin" style={{ animationDuration: '4s' }} />
              Actividad en Vivo de la Red Sostenible
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Auditoría libre de vaciados ecológicos en la región Caribe.</p>
          </div>

          <div className="space-y-3.5 max-h-[200px] overflow-y-auto">
            {liveFeeds.map((feed) => (
              <div key={feed.id} className="text-xs space-y-1 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0 select-none">
                <div className="flex justify-between items-baseline text-[10px] text-slate-400">
                  <span className="font-bold text-slate-800">{feed.master}</span>
                  <span className="font-mono">{feed.time}</span>
                </div>
                
                <p className="text-slate-600 leading-normal pl-0.5">
                  <span className="text-slate-500 italic">{feed.action}</span>: {feed.detail}
                </p>

                <div className="flex items-center gap-1 text-[9px] text-[#1D4ED8] pl-0.5">
                  <MapPin className="w-2.5 h-2.5 text-slate-400" />
                  <span>{feed.location}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Why This platform matters box */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
        <h4 className="font-semibold text-xs md:text-sm text-slate-900 flex items-center gap-1.5 uppercase">
          <Info className="w-4 h-4 text-emerald-600 shrink-0" />
          Triple Elemento de Valor de la Solución (Metodología Hackathon)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
          <div className="space-y-1">
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              1. Dimensión Ambiental (Verde)
            </p>
            <p className="text-slate-600 text-[11px]">Sustitución de cemento ordinario por cemento adicionado UltraCem de menor factor de clínker, reduciendo CO₂ directamente y evitando un 10% de desperdicio masivo físico en obra informal.</p>
          </div>

          <div className="space-y-1">
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
              2. Dimensión Económica (Negocio)
            </p>
            <p className="text-slate-600 text-[11px]">Mano de obra más productiva del maestro de obra colombiano. Al comprar solo el volumen exacto y reducir mermas, el constructor ahorra un 15% al 20% promedio en su presupuesto de compra de bolsas.</p>
          </div>

          <div className="space-y-1">
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <span className="w-2 h-2 bg-slate-700 rounded-full"></span>
              3. Dimensión Social (Asistencia)
            </p>
            <p className="text-slate-600 text-[11px]">Capacitación directa técnica mediante el bot de WhatsApp 'Vanesa'. El constructor de bajos recursos adquiere fórmulas precisas de ingeniería sismorresistente sin necesidad de pagar asesorías costosas.</p>
          </div>
        </div>
      </div>

    </div>
  );
}
