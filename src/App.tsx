import React, { useState, useEffect } from "react";
import { 
  Leaf, 
  Sparkles, 
  Cpu, 
  ClipboardList, 
  Users, 
  Award,
  Globe,
  TrendingDown,
  ChevronRight,
  MessageSquare,
  X
} from "lucide-react";

import VanesaChat from "./components/VanesaChat";
import CalculadoraMateriales from "./components/CalculadoraMateriales";
import ProyectosSeguimiento from "./components/ProyectosSeguimiento";
import AsesorComercial from "./components/AsesorComercial";
import CommunityImpactHub from "./components/CommunityImpactHub";

import { ConstructionProject, ProjectLog, CommunityImpact, ProjectType } from "./types";
import { MOCK_PROJECTS, calculateMaterials } from "./utils";

export default function App() {
  // Navigation tabs state
  const [activeTab, setActiveTab] = useState<"calc" | "seguimiento" | "comercial" | "comunidad">("calc");
  
  // Independent User Role state to separate Maestro/Client screen from Advisor screen
  const [userRole, setUserRole] = useState<"client" | "advisor">("client");
  
  // Suggested calculation link from Chat to Calculator tab
  const [forcedType, setForcedType] = useState<ProjectType | undefined>(undefined);

  // Global Projects state (persistent)
  const [projects, setProjects] = useState<ConstructionProject[]>(() => {
    const saved = localStorage.getItem("ultracem_projects");
    if (saved) return JSON.parse(saved);
    return MOCK_PROJECTS();
  });

  // Mobile drawer state for Vanesa Chat
  const [showVanesaMobile, setShowVanesaMobile] = useState(false);

  // Sync projects state with localStorage
  useEffect(() => {
    localStorage.setItem("ultracem_projects", JSON.stringify(projects));
  }, [projects]);

  // Aggregate stats dynamically to update Capa 5 scoreboard
  const [communityImpact, setCommunityImpact] = useState<CommunityImpact>({
    totalCo2SavedKg: 14520, // base baseline
    totalWastePreventedKg: 5420 * 50,
    totalSavedCop: 14520 * 590, // approx
    totalProjects: 124,
    totalActiveMasters: 45
  });

  useEffect(() => {
    // Dynamically calculate cumulative impact from active user-modified projects
    const userCo2Saved = projects.reduce((acc, curr) => acc + curr.results.co2SavedKg, 0);
    const userBagsSaved = projects.reduce((acc, curr) => acc + (curr.results.wasteAvoidedKg), 0);
    const userCopSaved = projects.reduce((acc, curr) => acc + curr.results.moneySavedCop, 0);
    
    setCommunityImpact({
      totalCo2SavedKg: 14520 + userCo2Saved,
      totalWastePreventedKg: (5420 * 50) + userBagsSaved,
      totalSavedCop: 78560000 + userCopSaved,
      totalProjects: 124 + projects.length - 3, // Subtract mock initial count
      totalActiveMasters: 45 + Math.min(3, projects.length)
    });
  }, [projects]);

  // Handler: Add project from Calculator simulation (Capa 3)
  const handleAddProject = (p: Omit<ConstructionProject, "id" | "createdAt" | "logs">) => {
    const newProject: ConstructionProject = {
      ...p,
      id: `proj_${Date.now()}`,
      createdAt: new Date().toISOString(),
      logs: [
        {
          id: `log_${Date.now()}_init`,
          date: new Date().toISOString().split('T')[0],
          title: `Inicio de planificación de Obra: ${p.name}`,
          description: `Se calculó receta técnica óptima: ${p.results.cementBags} sacos de cemento UltraCem recomendados. Alergias a desperdicio mitigadas.`,
          volumeAddedM3: 0,
          co2SavedKg: 0
        }
      ]
    };

    setProjects(prev => [newProject, ...prev]);
    setActiveTab("seguimiento"); // jump right to tracker to view active progress
  };

  // Handler: Delete project (Capa 3 CRUD)
  const handleDeleteProject = (projectId: string) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
  };

  // Handler: Update Project Status (Capa 3 CRUD)
  const handleUpdateStatus = (projectId: string, status: 'planning' | 'in_progress' | 'completed') => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        // Automatically append completion log entry if finished
        const logs = [...p.logs];
        if (status === 'completed' && p.status !== 'completed') {
          logs.push({
            id: `log_${Date.now()}_complete`,
            date: new Date().toISOString().split('T')[0],
            title: "🎉 Obra Completada de Forma Sostenible",
            description: `Se finalizó exitosamente la fundición del elemento. El uso de UltraCem garantizó merma menor al 2% y una excelente resistencia.`,
            volumeAddedM3: p.results.volumeM3,
            co2SavedKg: p.results.co2SavedKg
          });
        }
        return { ...p, status, logs };
      }
      return p;
    }));
  };

  // Handler: Add Progress Log to specific project (Capa 3 Bitácora)
  const handleAddLog = (projectId: string, log: Omit<ProjectLog, "id" | "date">) => {
    const newEntry: ProjectLog = {
      ...log,
      id: `log_${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };

    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          logs: [newEntry, ...p.logs]
        };
      }
      return p;
    }));
  };

  // Helper from conversational bot suggestion to auto navigate & set calculator tab
  const handleSuggestCalculation = (type: ProjectType) => {
    setForcedType(type);
    setActiveTab("calc");
    setShowVanesaMobile(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col justify-between">
      
      {/* HEADER BAR FOR PLATFORM */}
      <header className="bg-white border-b border-slate-200 text-slate-800 select-none">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
          
          {/* Logo & title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-600 rounded flex items-center justify-center text-white font-black shrink-0 shadow-sm text-sm">
              U
            </div>
            <div>
              <h1 className="font-sans font-extrabold tracking-tight text-sm md:text-base text-slate-805 uppercase flex items-center gap-2">
                UltraCem <span className="font-light text-slate-500">| Obra Sostenible</span>
                <span className="text-[9px] bg-orange-50 text-orange-650 font-mono px-2 py-0.5 rounded-sm border border-orange-200 hidden sm:inline-block font-bold">
                  HACKATHON PRO
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-tight uppercase">Plataforma de Obra Sostenible & Cubicador Inteligente</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[9px] uppercase text-slate-400 font-extrabold tracking-widest leading-none">Impacto Acumulado</span>
              <div className="flex items-center gap-4 mt-1">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold text-emerald-600">-{Math.round(communityImpact.totalCo2SavedKg).toLocaleString()} kg CO₂</span>
                </div>
                <div className="h-6 w-[1px] bg-slate-200"></div>
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold text-orange-600">{(Math.round(communityImpact.totalWastePreventedKg / 50)).toLocaleString()} sacos</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => { setActiveTab("calc"); setForcedType(undefined); }}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold uppercase transition duration-150"
            >
              Nueva Obra
            </button>
          </div>

        </div>
      </header>

      {/* PORTAL ROLE SWITCHER BAR (SEPARATING CLIENT AND ADVISOR VIEWS) */}
      <div className="bg-slate-50 border-b border-slate-200 py-3 px-4 md:px-6 shadow-[inset_0_1px_3px_rgba(0,0,0,0.02)] select-none">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Perfil Activo:
            </span>
            <div className="inline-flex bg-slate-200/60 p-1 rounded-xl border border-slate-250">
              <button
                id="btn-role-client"
                onClick={() => {
                  setUserRole("client");
                  setActiveTab("calc");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-tight transition-all duration-150 flex items-center gap-1.5 ${
                  userRole === "client"
                    ? "bg-orange-600 text-white shadow-xs"
                    : "text-slate-650 hover:text-slate-900 hover:bg-white/30"
                }`}
              >
                <span>🛠️ Maestro & Cliente</span>
              </button>
              
              <button
                id="btn-role-advisor"
                onClick={() => {
                  setUserRole("advisor");
                  setActiveTab("comercial");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-tight transition-all duration-150 flex items-center gap-1.5 ${
                  userRole === "advisor"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-650 hover:text-slate-900 hover:bg-white/30"
                }`}
              >
                <span>👔 Asesor Comercial</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-[10px] font-mono text-slate-500 bg-white border border-slate-250 px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-2xs">
              <span className={`w-1.5 h-1.5 rounded-full ${userRole === "client" ? "bg-orange-500 animate-pulse" : "bg-blue-500"}`}></span>
              <span>
                {userRole === "client" 
                  ? "Cubicación Inteligente y Dosificación Real NSR-10 de Colombia" 
                  : "Módulo CRM y Tácticas de Venta Basadas en Mermas Reales"}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* MAIN TWO-COLUMN SPLIT CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: ACTIVE INTERACTIVE VIEWS (TAB CONFIGURATION) */}
        <section className="lg:col-span-8 space-y-6">
          
          {/* Custom functional tabs layout */}
          <nav className="flex flex-wrap gap-1.5 bg-slate-200/50 rounded-2xl p-1.5 border border-slate-200">
            
            {userRole === "client" ? (
              <>
                <button
                  onClick={() => { setActiveTab("calc"); setForcedType(undefined); }}
                  className={`flex-1 py-2 text-center rounded-xl text-xs font-semibold tracking-tight transition duration-150 flex items-center justify-center gap-2 ${
                    activeTab === "calc"
                      ? "bg-white text-slate-900 shadow-xs border border-slate-200/40"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/30"
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5 text-slate-500" />
                  Calculadora CO₂
                </button>

                <button
                  onClick={() => setActiveTab("seguimiento")}
                  className={`flex-1 py-2 text-center rounded-xl text-xs font-semibold tracking-tight transition duration-150 flex items-center justify-center gap-2 ${
                    activeTab === "seguimiento"
                      ? "bg-white text-slate-900 shadow-xs border border-slate-200/40"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/30"
                  }`}
                >
                  <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
                  Seguimiento Obra
                </button>

                <button
                  onClick={() => setActiveTab("comunidad")}
                  className={`flex-1 py-2 text-center rounded-xl text-xs font-semibold tracking-tight transition duration-150 flex items-center justify-center gap-2 ${
                    activeTab === "comunidad"
                      ? "bg-white text-slate-900 shadow-xs border border-slate-200/40"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/30"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-slate-500" />
                  Impacto General
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setActiveTab("comercial")}
                  className={`flex-1 py-2 text-center rounded-xl text-xs font-semibold tracking-tight transition duration-150 flex items-center justify-center gap-2 ${
                    activeTab === "comercial"
                      ? "bg-white text-slate-900 shadow-xs border border-slate-200/40"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/30"
                  }`}
                >
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  Panel Comercial & CRM Asesor
                </button>

                <button
                  onClick={() => setActiveTab("comunidad")}
                  className={`flex-1 py-2 text-center rounded-xl text-xs font-semibold tracking-tight transition duration-150 flex items-center justify-center gap-2 ${
                    activeTab === "comunidad"
                      ? "bg-white text-slate-900 shadow-xs border border-slate-200/40"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/30"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-slate-500" />
                  Impacto General Obras
                </button>
              </>
            )}

          </nav>

          {/* ACTIVE VIEW RENDERING WRAPPER */}
          <div className="focus-mode-view transition-all duration-300">
            {activeTab === "calc" && (
              <CalculadoraMateriales 
                onAddProject={handleAddProject} 
                initialType={forcedType}
              />
            )}

            {activeTab === "seguimiento" && (
              <ProyectosSeguimiento 
                projects={projects}
                onAddLog={handleAddLog}
                onDeleteProject={handleDeleteProject}
                onUpdateStatus={handleUpdateStatus}
              />
            )}

            {activeTab === "comercial" && (
              <AsesorComercial />
            )}

            {activeTab === "comunidad" && (
              <CommunityImpactHub stats={communityImpact} />
            )}
          </div>

        </section>

        {/* RIGHT COLUMN: PERSISTENT VANESA CONVERSATIONAL PANEL (DESKTOP) */}
        <section className="hidden lg:block lg:col-span-4 h-full">
          <div className="sticky top-6">
            <VanesaChat onSuggestCalculation={handleSuggestCalculation} />
          </div>
        </section>

      </main>

      {/* CONVERSATIONAL CHAT DRAWER FOR MOBILE DEVICES */}
      {showVanesaMobile && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs lg:hidden flex justify-end">
          <div className="bg-white w-full max-w-sm h-full flex flex-col shadow-2xl relative animate-slideLeft">
            
            {/* Close Mobile Drawer header trigger */}
            <div className="absolute top-4 right-4 z-40 bg-slate-900 text-white rounded-full p-2 hover:bg-rose-600 transition cursor-pointer flex items-center justify-center shadow">
              <X className="w-4 h-4" onClick={() => setShowVanesaMobile(false)} />
            </div>

            <div className="flex-1 h-full overflow-hidden">
              <VanesaChat onSuggestCalculation={handleSuggestCalculation} />
            </div>

          </div>
        </div>
      )}

      {/* FOOTER BAR */}
      <footer className="bg-slate-900 border-t border-slate-850 text-slate-400 py-3.5 px-6 flex flex-col sm:flex-row items-center justify-between gap-3 select-none text-[10px]">
        <div className="flex gap-5 font-mono uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${activeTab === 'calc' || activeTab === 'seguimiento' ? 'bg-orange-500' : 'bg-slate-600 opacity-40'}`}></div>
            <span className={activeTab === 'calc' || activeTab === 'seguimiento' ? 'text-slate-200 font-bold' : 'text-slate-500 font-medium'}>Voz del Maestro</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${activeTab === 'comunidad' ? 'bg-emerald-500' : 'bg-slate-600 opacity-40'}`}></div>
            <span className={activeTab === 'comunidad' ? 'text-slate-200 font-bold' : 'text-slate-500 font-medium'}>Vista Regional</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${activeTab === 'comercial' ? 'bg-blue-500' : 'bg-slate-600 opacity-40'}`}></div>
            <span className={activeTab === 'comercial' ? 'text-slate-200 font-bold' : 'text-slate-500 font-medium'}>Asesor Comercial</span>
          </div>
        </div>
        <div className="text-[10px] text-slate-500 font-mono tracking-tight">
          ID: UC-772-MIRAMAR-02 | v1.0.5-high-density-build
        </div>
      </footer>

    </div>
  );
}
