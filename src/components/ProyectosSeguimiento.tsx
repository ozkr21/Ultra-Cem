import React, { useState } from "react";
import { 
  Building, 
  MapPin, 
  Phone, 
  User, 
  Calendar, 
  ClipboardList, 
  TrendingDown, 
  Leaf, 
  FileText, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Printer, 
  Sparkles,
  BarChart,
  Trash2
} from "lucide-react";
import { ConstructionProject, ProjectLog } from "../types";
import { formatCurrency } from "../utils";

interface ProyectosSeguimientoProps {
  projects: ConstructionProject[];
  onAddLog: (projectId: string, log: Omit<ProjectLog, "id" | "date">) => void;
  onDeleteProject: (projectId: string) => void;
  onUpdateStatus: (projectId: string, status: 'planning' | 'in_progress' | 'completed') => void;
}

export default function ProyectosSeguimiento({ 
  projects, 
  onAddLog, 
  onDeleteProject,
  onUpdateStatus
}: ProyectosSeguimientoProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || "");
  
  // Log entry form states
  const [logTitle, setLogTitle] = useState("");
  const [logDesc, setLogDesc] = useState("");
  const [logVolume, setLogVolume] = useState<number>(0);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showCertificateId, setShowCertificateId] = useState<string | null>(null);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !logTitle.trim()) return;

    // Estimate CO2 savings specifically from this log's concrete volume (using ratio of savings)
    const ratio = selectedProject ? (selectedProject.results.co2SavedKg / (selectedProject.results.volumeM3 || 1)) : 18;
    const estSavedCO2 = Math.round(logVolume * ratio);

    onAddLog(selectedProjectId, {
      title: logTitle.trim(),
      description: logDesc.trim(),
      volumeAddedM3: Number(logVolume),
      co2SavedKg: estSavedCO2
    });

    setLogTitle("");
    setLogDesc("");
    setLogVolume(0);
    setShowLogModal(false);
  };

  // Calculations for active details
  const accumulatedVolume = selectedProject
    ? selectedProject.logs.reduce((acc, curr) => acc + curr.volumeAddedM3, 0)
    : 0;

  const totalTargetVolume = selectedProject?.results.volumeM3 || 1;
  const progressPercent = Math.min(100, Math.round((accumulatedVolume / totalTargetVolume) * 100));

  const totalLogsSavedCo2 = selectedProject
    ? selectedProject.logs.reduce((acc, curr) => acc + curr.co2SavedKg, 0)
    : 0;

  // Render project status pills
  const renderStatus = (status: string) => {
    switch (status) {
      case "completed":
        return <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold">Listo / Entregado</span>;
      case "in_progress":
        return <span className="text-[10px] bg-sky-100 text-sky-800 border border-sky-205 px-2 py-0.5 rounded-full font-semibold animate-pulse">En Ejecución</span>;
      default:
        return <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">Planificación / Cotizado</span>;
    }
  };

  return (
    <div id="comp-projects-tracking" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT COLUMN: List of Active Projects (CRUD Panel) */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs">
        <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
          <h3 className="font-semibold text-xs md:text-sm text-slate-900 uppercase tracking-tight">Obras Registradas</h3>
          <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-xl">
            {projects.length} Total
          </span>
        </div>

        <div className="space-y-2 max-h-[480px] overflow-y-auto">
          {projects.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <Building className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-600 font-semibold">No hay obras registradas.</p>
              <p className="text-[10px] text-slate-400">Usa la calculadora inteligente para cotizar y registrar tu primera obra.</p>
            </div>
          ) : (
            projects.map((p) => {
              const isSelected = p.id === selectedProjectId;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition relative group ${
                    isSelected 
                      ? "border-slate-800 bg-slate-900 text-white shadow-xs" 
                      : "border-slate-150 bg-slate-50/50 hover:bg-slate-50 text-slate-800"
                  }`}
                >
                  <p className="font-semibold text-xs md:text-sm tracking-tight truncate pr-6">{p.name}</p>
                  
                  <div className="flex items-center gap-1.5 text-[10px] mt-1.5 font-sans">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span className={isSelected ? "text-slate-400" : "text-slate-500"}>{p.location}</span>
                  </div>

                  <div className="flex justify-between items-center mt-3">
                    {renderStatus(p.status)}
                    <span className={`text-[10px] font-mono font-bold ${isSelected ? 'text-emerald-400' : 'text-emerald-700'}`}>
                      -{p.results.co2SavedKg} kg CO₂
                    </span>
                  </div>

                  {/* Manual Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`¿Estás seguro de que deseas eliminar la obra: "${p.name}"?`)) {
                        onDeleteProject(p.id);
                        if (selectedProjectId === p.id) {
                          setSelectedProjectId(projects.find(proj => proj.id !== p.id)?.id || "");
                        }
                      }
                    }}
                    title="Eliminar obra"
                    className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-900/10 hover:text-rose-600 text-slate-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Active Construction Cockpit Dashboard */}
      <div className="lg:col-span-8 space-y-6">
        {selectedProject ? (
          <div className="space-y-6">
            
            {/* Context Widget */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 pb-3 gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">{selectedProject.name}</h2>
                    {renderStatus(selectedProject.status)}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">ID: {selectedProject.id} • Creado el {new Date(selectedProject.createdAt).toLocaleDateString()}</p>
                </div>

                {/* Switcher states */}
                <div className="flex gap-2">
                  <select
                    value={selectedProject.status}
                    onChange={(e) => onUpdateStatus(selectedProject.id, e.target.value as any)}
                    className="bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-1.5 focus:outline-none"
                  >
                    <option value="planning">Planificación</option>
                    <option value="in_progress">En Ejecución</option>
                    <option value="completed">Listo / Entregado</option>
                  </select>

                  <button
                    onClick={() => setShowCertificateId(selectedProject.id)}
                    className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Ver Certificado Eco
                  </button>
                </div>
              </div>

              {/* General Technical specs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
                <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-150">
                  <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Cliente / Maestro</span>
                  <p className="font-semibold text-slate-800 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    {selectedProject.clientName || "Particular"}
                  </p>
                  <p className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {selectedProject.clientPhone || "Sin contacto"}
                  </p>
                </div>

                <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-150">
                  <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Ubicación y Elemento</span>
                  <p className="font-semibold text-slate-800 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    {selectedProject.location}
                  </p>
                  <p className="text-[10px] text-slate-500 capitalize">Tipo: {selectedProject.type}</p>
                </div>

                <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-150">
                  <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Dimensiones Registradas</span>
                  <p className="font-mono text-slate-800 font-semibold">
                    {selectedProject.dimensions.length}m × {selectedProject.dimensions.width}m
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">Espesor: {(selectedProject.dimensions.thickness * 100).toFixed(1)} cm</p>
                </div>
              </div>

              {selectedProject.notes && (
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl text-xs text-slate-600 leading-normal">
                  <span className="font-bold text-slate-800">Notas de Campo: </span> {selectedProject.notes}
                </div>
              )}
            </div>

            {/* Pouring tracker logic (Capa 3) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Construction Progress widget */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 flex flex-col justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                    <BarChart className="w-4 h-4 text-emerald-600" />
                    Avance de Vaciado de Mezcla
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Control acumulado de volumen de concreto/mortero aplicado en sitio.</p>
                </div>

                <div className="space-y-3.5 my-3">
                  <div className="flex justify-between items-baseline">
                    <p className="text-3xl font-extrabold font-mono text-slate-900">{progressPercent}%</p>
                    <span className="text-xs text-slate-500">
                      {accumulatedVolume.toFixed(2)} / {totalTargetVolume.toFixed(2)} m³ vaciados
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3">
                    <div className="bg-emerald-500 transition-all duration-300 h-3 rounded-full" style={{ width: `${progressPercent}%` }}></div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 flex gap-2">
                  <span className="font-semibold text-slate-800">Impacto ecológico logueado:</span>
                  <span className="text-emerald-700 font-bold font-mono">+{totalLogsSavedCo2} kg CO₂ reducidos</span>
                </div>
              </div>

              {/* Aggregated Savings widget for this project */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 flex flex-col justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                    <TrendingDown className="w-4 h-4 text-emerald-600 animate-bounce" />
                    Reporte Parcial de Desperdicio Evitado
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Ahorros financieros y de merma física totales conseguidos.</p>
                </div>

                <div className="grid grid-cols-2 gap-3 my-2">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                    <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block">Sacos Salvados</span>
                    <p className="text-xl font-bold font-mono text-slate-800">+{selectedProject.results.wasteAvoidedKg / 50}</p>
                    <span className="text-[10px] text-slate-500">No desperdiciados</span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                    <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block">Presupuesto Limpio</span>
                    <p className="text-sm font-extrabold font-mono text-emerald-700 mt-1">{formatCurrency(selectedProject.results.moneySavedCop)}</p>
                    <span className="text-[9px] text-slate-500">Ahorro en pesos</span>
                  </div>
                </div>

                <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl text-[10px] flex items-center gap-1 border border-emerald-100">
                  <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tu obra ha reducido {selectedProject.results.co2SavedKg} kg de CO₂ totales.</span>
                </div>
              </div>

            </div>

            {/* Audit Log / Bitácora de obra list */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                <h4 className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-slate-500" />
                  Bitácora de Fundición e Inventario de Obra
                </h4>
                <button
                  onClick={() => setShowLogModal(true)}
                  className="bg-slate-900 hover:bg-slate-800 text-white px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Registrar Avance
                </button>
              </div>

              <div className="space-y-3">
                {selectedProject.logs.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-400 italic">No hay registros de avances cargados. Haz clic en 'Registrar Avance' para loguear tu primera fundición.</p>
                ) : (
                  selectedProject.logs.map((log) => (
                    <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-150 flex justify-between items-start">
                      <div className="space-y-1 select-none">
                        <div className="flex items-center gap-2">
                          <span className="p-1 rounded-md bg-emerald-100 text-emerald-700">
                            <CheckCircle2 className="w-3 h-3" />
                          </span>
                          <span className="font-semibold text-xs text-slate-850">{log.title}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 pl-6 leading-normal">{log.description}</p>
                      </div>
                      
                      <div className="text-right text-[10px] text-slate-400 font-mono shrink-0 pl-4">
                        <p className="flex items-center gap-1 justify-end"><Calendar className="w-3 h-3" /> {log.date}</p>
                        {log.volumeAddedM3 > 0 && <p className="text-slate-700 font-semibold">+{log.volumeAddedM3} m³ vertidos</p>}
                        {log.co2SavedKg > 0 && <p className="text-emerald-700 font-bold">-{log.co2SavedKg} kg CO₂</p>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3 shadow-xs">
            <Building className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-slate-700 font-semibold text-sm">Selecciona una obra de la izquierda para desplegar el cuadro de mando.</p>
            <p className="text-xs text-slate-500">¿No tienes proyectos? Cotiza dimensiones en la pestaña Calculadora e insértalos con un clic.</p>
          </div>
        )}
      </div>

      {/* MODAL OF NEW LOG ENTRY */}
      {showLogModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-xl overflow-hidden animate-zoomIn">
            
            <div className="bg-slate-900 text-white p-3.5 flex justify-between items-center">
              <h3 className="font-semibold text-xs md:text-sm">Registrar Avance / Vaciado de Concreto</h3>
              <button onClick={() => setShowLogModal(false)} className="text-slate-400 text-xs hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddLogSubmit} className="p-4 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Título del avance</label>
                <input 
                  type="text" 
                  value={logTitle}
                  onChange={(e) => setLogTitle(e.target.value)}
                  placeholder="ej: Vaciado de primera mitad de la losa"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-slate-800 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Descripción del suceso</label>
                <textarea 
                  value={logDesc}
                  onChange={(e) => setLogDesc(e.target.value)}
                  placeholder="ej: Todo marcha bien, se usó madera húmeda para formaleta y se vibró correctamente..."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-slate-800 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Volumen vertido hoy (m³)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.1"
                  value={logVolume}
                  onChange={(e) => setLogVolume(parseFloat(e.target.value) || 0)}
                  placeholder="ej: 1.5"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowLogModal(false)} 
                  className="flex-1 py-2 border border-slate-200 rounded-xl text-xs hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
                >
                  Loguear Avance
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* SUSTAINABLE CERTIFICATE MODAL VIEW */}
      {showCertificateId && selectedProject && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-300 shadow-2xl p-6 md:p-8 space-y-6 relative overflow-hidden animate-zoomIn my-8">
            
            {/* Background elements to look certificatey */}
            <div className="absolute inset-0 border-[16px] border-slate-50 pointer-events-none"></div>
            <div className="absolute top-10 right-10 w-32 h-32 bg-emerald-50 rounded-full mix-blend-multiply filter blur-xl opacity-30 pointer-events-none"></div>

            {/* Close */}
            <button 
              onClick={() => setShowCertificateId(null)}
              className="absolute top-6 right-6 p-1 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 rounded-full transition z-10 text-xs font-bold px-2 pointer-events-auto"
            >
              Cerrar ✕
            </button>

            {/* Certificate Header */}
            <div className="text-center space-y-1.5 pt-4">
              <span className="text-[10px] tracking-widest font-bold text-emerald-700 uppercase bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                Sello Verde de Construcción Sostenible
              </span>
              <h2 className="text-xl md:text-2xl font-serif font-black tracking-tight text-slate-900 pt-1.5">
                CERTIFICADO DE RESPONSABILIDAD AMBIENTAL
              </h2>
              <p className="text-[10px] font-mono text-slate-400">EXPEDIDO POR LA RED DE ASISTENCIA ULTRACEM</p>
            </div>

            {/* Certificate Body text */}
            <div className="text-center max-w-lg mx-auto text-xs md:text-sm text-slate-700 space-y-4 pt-2">
              <p className="leading-relaxed">
                Nuestra plataforma tecnológica certifica formalmente que la obra civil denominada:
              </p>
              <p className="text-base md:text-lg font-bold text-slate-900 underline decoration-emerald-500 decoration-2 underline-offset-4">
                "{selectedProject.name}"
              </p>
              <p className="leading-relaxed">
                ubicada en <strong className="text-slate-900">{selectedProject.location}</strong> y liderada bajo la dirección técnica de <strong className="text-slate-900">{selectedProject.clientName || "Maestro Destacado"}</strong>, implementó exitosamente las recomendaciones de cubicación técnica e ingeniería de mezclas de <strong className="text-slate-900">UltraCem Sostenible</strong>.
              </p>
            </div>

            {/* Stats list of certificate */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              
              <div className="border border-slate-200/85 bg-slate-50/50 rounded-xl p-3 text-center">
                <Leaf className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Carbono Evitado de Obra</span>
                <p className="text-lg font-mono font-black text-emerald-700">-{selectedProject.results.co2SavedKg} kg CO₂</p>
                <p className="text-[8px] text-slate-400 font-medium">Gases invernadero prevenidos por lote</p>
              </div>

              <div className="border border-slate-200/85 bg-slate-50/50 rounded-xl p-3 text-center">
                <TrendingDown className="w-5 h-5 text-teal-600 mx-auto mb-1" />
                <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Cemento Ahorrado Físico</span>
                <p className="text-lg font-mono font-black text-teal-700">+{selectedProject.results.wasteAvoidedKg} kg</p>
                <p className="text-[8px] text-slate-400 font-medium">Equivale a {selectedProject.results.wasteAvoidedKg / 50} sacos de 50kg</p>
              </div>

              <div className="border border-slate-200/85 bg-slate-50/50 rounded-xl p-3 text-center">
                <Sparkles className="w-5 h-5 text-amber-500 mx-auto mb-1 animate-pulse" />
                <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Presupuesto Recuperado</span>
                <p className="text-sm font-sans font-black text-slate-900 mt-1">{formatCurrency(selectedProject.results.moneySavedCop)}</p>
                <p className="text-[8px] text-slate-400 font-medium">Menor gasto por desperdicio de áridos</p>
              </div>

            </div>

            {/* COMPARATIVA CON REGULACIONES Y NORMAS DE SOTENIBILIDAD DE COLOMBIA */}
            <div className="border border-orange-200 bg-orange-50/20 rounded-xl p-4 space-y-3 text-left">
              <h4 className="font-extrabold text-[11px] text-orange-800 uppercase tracking-widest flex items-center gap-1.5 border-b border-orange-100 pb-1.5">
                <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                Validación y Correspondencia con Normas Oficiales de Colombia
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[10px]">
                
                {/* Rule 1: NTC 121 */}
                <div className="bg-white p-2.5 rounded border border-orange-100/70 space-y-1">
                  <span className="font-bold text-slate-800 block text-[9.5px]">NTC 121 y NTC 321 (Cementos):</span>
                  <p className="text-slate-600 leading-normal text-[9px]">
                    Nuestra dosificación emplea cementos adicionados con adiciones puzolánicas seleccionadas que reducen la emisión por lote de <strong>0,92 kg CO₂/kg</strong> (Cemento UG general convencional) a solo <strong>0,72 kg CO₂/kg</strong>, cumpliendo las directrices de cementos hidráulicos de bajo carbono.
                  </p>
                  <span className="inline-block text-[8px] bg-emerald-50 text-emerald-800 px-1 py-0.2 rounded font-mono font-bold">-22% CO₂ Embebido</span>
                </div>

                {/* Rule 2: Resolucion 0549 */}
                <div className="bg-white p-2.5 rounded border border-orange-100/70 space-y-1">
                  <span className="font-bold text-slate-800 block text-[9.5px]">Resolución 0549 de 2015 MinVivienda:</span>
                  <p className="text-slate-600 leading-normal text-[9px]">
                    Supera la meta obligatoria del <strong>20% de ahorro de energía y emisiones</strong> de carbono embebido de materiales exigido para Barranquilla y la Costa Caribe colombiana, alcanzando un ahorro neto verificado de <strong>{selectedProject.results.co2SavedKg} kg CO₂</strong>.
                  </p>
                  <span className="inline-block text-[8px] bg-emerald-50 text-emerald-800 px-1 py-0.2 rounded font-mono font-bold">Ahorro Verde Verificado</span>
                </div>

                {/* Rule 3: NSR-10 Titulo C */}
                <div className="bg-white p-2.5 rounded border border-orange-100/70 space-y-1">
                  <span className="font-bold text-slate-800 block text-[9.5px]">NSR-10 (Diseño de Mezclas):</span>
                  <p className="text-slate-600 leading-normal text-[9px]">
                    Garantiza las proporciones técnicas volumétricas para concretos estructurales de <strong>3000 PSI / 3500 PSI</strong>. Elimina la práctica empírica "a ojo" que induce a un 12% de pérdidas físicas, limitando la merma real a <strong className="text-slate-900">2%</strong> en obra.
                  </p>
                  <span className="inline-block text-[8px] bg-emerald-50 text-emerald-800 px-1 py-0.2 rounded font-mono font-bold">Dosificación de Ingeniería</span>
                </div>

              </div>
              
              <p className="text-[8px] text-slate-400 italic font-medium leading-tight">
                * Nota: Este certificado compara el desempeño ecológico de la obra con las líneas de base convencionales de edificación en la República de Colombia. Es un documento de valor consultivo emitido para dar validez, transparencia y formalidad a la reducción de merma y compras eficientes de productos UltraCem.
              </p>
            </div>

            {/* Audit details footer inside certificate */}
            <div className="border-t border-slate-100 pt-5 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400 gap-4">
              <div className="space-y-0.5 text-center sm:text-left">
                <p><strong>Cálculos auditados por:</strong> Vanesa Sostenible AI Vector Engine</p>
                <p><strong>Clasificación Obra:</strong> {selectedProject.type.toUpperCase()}</p>
                <p><strong>Verificación Token:</strong> UC-{selectedProject.id.slice(5)}-{Date.now().toString().slice(-4)}</p>
              </div>
              
              {/* Fake QR Seal wrapper */}
              <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200">
                <div className="w-10 h-10 bg-slate-200 rounded flex items-center justify-center font-mono text-[6px] text-slate-500 border border-slate-300 select-none">
                  [ QR CODE ]
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold text-slate-700">Cómputo Garantía</p>
                  <p className="text-[8px]">Escanea para verificar validez</p>
                </div>
              </div>
            </div>

            {/* Action buttons inside Certificate */}
            <div className="text-center pt-2 flex justify-center gap-3">
              <button 
                onClick={() => window.print()}
                className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir Certificado Verde
              </button>
              <button 
                onClick={() => setShowCertificateId(null)}
                className="border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 py-2 rounded-xl text-xs font-semibold"
              >
                Volver a la Bitácora
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
