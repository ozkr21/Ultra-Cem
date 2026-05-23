import React, { useState, useEffect } from "react";
import { 
  Layers, 
  Columns, 
  Brush, 
  Grid, 
  Cpu, 
  Leaf, 
  TrendingUp, 
  PlusCircle, 
  FileSpreadsheet, 
  ShieldAlert,
  Car,
  Trees,
  CheckCircle2,
  DollarSign
} from "lucide-react";
import { ProjectType, ProjectDimensions, MaterialResult, ConstructionProject } from "../types";
import { calculateMaterials, formatCurrency } from "../utils";

interface CalculadoraMaterialesProps {
  onAddProject: (project: Omit<ConstructionProject, "id" | "createdAt" | "logs">) => void;
  initialType?: ProjectType;
}

export default function CalculadoraMateriales({ onAddProject, initialType }: CalculadoraMaterialesProps) {
  const [activeType, setActiveType] = useState<ProjectType>("placa");
  
  // Interactive dimensions state
  const [length, setLength] = useState<number>(6.0);
  const [width, setWidth] = useState<number>(4.0);
  const [thickness, setThickness] = useState<number>(0.12);
  const [quantity, setQuantity] = useState<number>(4); // count of columns
  
  // Naming the simulation to save it
  const [projectName, setProjectName] = useState("");
  const [location, setLocation] = useState("Barranquilla, Atlántico");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [successToast, setSuccessToast] = useState(false);

  // Sync type if requested from outside (e.g. Chat suggestions)
  useEffect(() => {
    if (initialType) {
      setActiveType(initialType);
    }
  }, [initialType]);

  // Handle defaults when changing project type
  const handleTypeChange = (type: ProjectType) => {
    setActiveType(type);
    setProjectName("");
    if (type === "placa") {
      setLength(6.0);
      setWidth(4.0);
      setThickness(0.12);
    } else if (type === "columna") {
      setLength(0.3); // column width (acting as side length)
      setWidth(0.3);  // column depth
      setThickness(2.8); // height of column
      setQuantity(6);
    } else if (type === "revoque") {
      setLength(12.0);
      setWidth(2.5); // height of the wall
      setThickness(0.02); // 2 cm revoque
    } else if (type === "muro") {
      setLength(15.0); // wall length
      setWidth(2.8);   // wall height
      setThickness(0.12); // block thickness
    }
  };

  // Perform material estimation
  const dims: ProjectDimensions = {
    length,
    width,
    thickness,
    quantity
  };
  
  const results: MaterialResult = calculateMaterials(activeType, dims);

  const triggerSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = projectName.trim() || `Proyecto ${activeType.toUpperCase()} - ${length}x${width}m`;
    
    onAddProject({
      name: finalName,
      location: location,
      type: activeType,
      status: "planning",
      dimensions: dims,
      results: results,
      notes: `Simulación calculada. Cemento optimizado: ${results.cementBags} sacos. CO2 salvado: ${results.co2SavedKg} kg.`,
      clientName: clientName || "Maestro Particular",
      clientPhone: clientPhone || "+57"
    });

    setSuccessToast(true);
    setShowSaveModal(false);
    // Reset fields
    setProjectName("");
    setClientName("");
    setClientPhone("");

    setTimeout(() => {
      setSuccessToast(false);
    }, 4000);
  };

  // Human equivalents formulas
  const equivalentTrees = (results.co2SavedKg / 22).toFixed(1);
  const equivalentKm = (results.co2SavedKg / 0.15).toFixed(0);

  return (
    <div id="comp-materials-calc" className="space-y-6">
      {successToast && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg border border-emerald-500 animate-slideUp flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-white animate-bounce" />
          <div>
            <p className="font-semibold text-xs md:text-sm">¡Proyecto registrado con éxito!</p>
            <p className="text-[10px] text-emerald-100">Puedes monitorear el desperdicio y descargar el reporte en 'Seguimiento de Obra'.</p>
          </div>
        </div>
      )}

      {/* Selector of Type */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { id: "placa", label: "Placa / Contrapiso", icon: Layers, desc: "Losas de concreto" },
          { id: "columna", label: "Columna / Viga", icon: Columns, desc: "Estructura portante" },
          { id: "revoque", label: "Revoque / Pañete", icon: Brush, desc: "Revestimiento 1:4" },
          { id: "muro", label: "Muro de Bloques", icon: Grid, desc: "Pegado de ladrillos" },
        ].map((item) => {
          const Icon = item.icon;
          const isSelected = activeType === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTypeChange(item.id as ProjectType)}
              className={`p-3 rounded-xl text-left border transition relative overflow-hidden flex flex-col justify-between h-24 ${
                isSelected 
                  ? "border-orange-500 bg-white text-slate-900 shadow-xs ring-1 ring-orange-500" 
                  : "border-slate-200 bg-white hover:bg-slate-50 text-slate-800"
              }`}
            >
              <div className="flex justify-between items-start w-full">
                <span className={`p-1 w-7 h-7 rounded flex items-center justify-center ${isSelected ? "bg-orange-50 text-orange-600 font-bold" : "bg-slate-100 text-slate-500"}`}>
                  <Icon className="w-4 h-4" />
                </span>
                {isSelected && (
                  <span className="text-[8px] bg-orange-600 text-white font-mono font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                    Activo
                  </span>
                )}
              </div>
              <div>
                <p className="font-bold text-xs md:text-sm tracking-tight">{item.label}</p>
                <p className={`text-[9px] ${isSelected ? "text-slate-500" : "text-slate-400"}`}>{item.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Panel grid: Controls left, Results right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Controls & Inputs */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-4 shadow-sm">
          <div className="border-b border-slate-100 pb-2.5">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-orange-600 animate-pulse" />
              Dimensiones de Diseño
            </h3>
            <p className="text-[11px] text-slate-400">Desliza los selectores o ajusta las medidas en metros.</p>
          </div>

          <div className="space-y-3.5">
            {/* Control 1 */}
            {activeType === "columna" ? (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Largo Sección (Lado A)</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{length} m</span>
                </div>
                <input 
                  type="range" min="0.15" max="1.0" step="0.05"
                  value={length} onChange={(e) => setLength(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            ) : (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">{activeType === "revoque" ? "Largo de Pared" : "Largo Horizontal"}</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{length} m</span>
                </div>
                <input 
                  type="range" min="1.0" max="30.0" step="0.5"
                  value={length} onChange={(e) => setLength(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            )}

            {/* Control 2 */}
            {activeType === "columna" ? (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Ancho Sección (Lado B)</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{width} m</span>
                </div>
                <input 
                  type="range" min="0.15" max="1.0" step="0.05"
                  value={width} onChange={(e) => setWidth(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            ) : (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">{activeType === "revoque" ? "Alto de Pared" : "Ancho Horizontal"}</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{width} m</span>
                </div>
                <input 
                  type="range" min="1.0" max="25.0" step="0.5"
                  value={width} onChange={(e) => setWidth(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            )}

            {/* Control 3 */}
            {activeType === "columna" ? (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Altura de Columnas</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{thickness} m</span>
                </div>
                <input 
                  type="range" min="1.0" max="6.0" step="0.1"
                  value={thickness} onChange={(e) => setThickness(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            ) : activeType === "revoque" ? (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Espesor del Pañete</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{(thickness * 100).toFixed(1)} cm</span>
                </div>
                <input 
                  type="range" min="0.01" max="0.05" step="0.005"
                  value={thickness} onChange={(e) => setThickness(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            ) : activeType === "muro" ? (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Espesor del Bloque</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{(thickness * 100).toFixed(0)} cm</span>
                </div>
                <select 
                  value={thickness}
                  onChange={(e) => setThickness(parseFloat(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500 font-bold"
                >
                  <option value={0.10}>10 cm (Bloque liviano interior)</option>
                  <option value={0.12}>12 cm (Bloque estándar divisor)</option>
                  <option value={0.15}>15 cm (Bloque estructural exterior)</option>
                </select>
              </div>
            ) : (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Espesor de Placa</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{(thickness * 100).toFixed(0)} cm</span>
                </div>
                <input 
                  type="range" min="0.05" max="0.30" step="0.01"
                  value={thickness} onChange={(e) => setThickness(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            )}

            {/* Quantity for Columns */}
            {activeType === "columna" && (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Número de Columnas</span>
                  <span className="text-slate-950 font-mono font-bold text-orange-600">{quantity} unidades</span>
                </div>
                <input 
                  type="range" min="1" max="30" step="1"
                  value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 text-[11px] text-slate-650 font-mono space-y-1">
            <div className="flex justify-between">
              <span>Volumen calculado:</span>
              <strong className="text-slate-900">{results.volumeM3} m³</strong>
            </div>
            {activeType === "muro" && (
              <div className="flex justify-between text-orange-700 font-bold">
                <span>Bloques / Ladrillos aproximados:</span>
                <strong>{results.cementKg > 0 ? Math.ceil((length * width) * 28) : 0} unidades</strong>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200/50 pt-1 mt-1 font-bold text-slate-800">
              <span>Fórmula técnica aplicada:</span>
              <span className="text-[10px] text-slate-500">
                {activeType === "placa" && "Concreto 3000 PSI (1:2:3)"}
                {activeType === "columna" && "Concreto 3500 PSI (Alta Resistencia)"}
                {activeType === "revoque" && "Mortero de Pega/Revoque 1:4"}
                {activeType === "muro" && "Bloquería 30x12x12 + Mezcla de Pega"}
              </span>
            </div>
          </div>

          {/* Quick recommendations */}
          <div className="p-3 bg-orange-50 border border-orange-100 rounded-xl space-y-1">
            <p className="text-[10px] uppercase font-bold tracking-wider text-orange-700 flex items-center gap-1.5">
              <Leaf className="w-3 h-3 text-orange-600" /> Recomienda Vanesa:
            </p>
            <p className="font-extrabold text-xs text-slate-900">{results.recommendedProduct}</p>
            <p className="text-[10px] text-slate-600 leading-normal font-medium">{results.recommendedProductDesc}</p>
          </div>

          <button
            onClick={() => {
              setProjectName(`Obra Sostenible – ${activeType.split('')[0].toUpperCase() + activeType.slice(1)} ${length}m x ${width}m`);
              setShowSaveModal(true);
            }}
            className="w-full py-2.5 bg-orange-600 hover:bg-orange-750 text-white rounded-lg text-xs md:text-sm font-extrabold transition flex items-center justify-center gap-2 shadow-sm uppercase tracking-wider"
          >
            <PlusCircle className="w-4 h-4 text-white" />
            Registrar cálculo en Obra Activa
          </button>
        </div>

        {/* RIGHT COLUMN: Real-Time Results, Carbon Hub, Costs comparison */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Bento Block 1: The Standard quantities calculated */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="font-semibold text-sm text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span>Receta Sostenible Requerida</span>
              <span className="text-[10px] bg-slate-100 text-slate-600 font-mono py-0.5 px-2 rounded-full">Proporción exacta</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              
              {/* Cement bags */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Cemento UltraCem</span>
                <p className="text-xl md:text-2xl font-bold font-mono text-slate-900">{results.cementBags}</p>
                <span className="text-[10px] text-slate-500">Sacos de 50 kg ({results.cementKg} kg)</span>
              </div>

              {/* Sand M3 */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Arena Limpia</span>
                <p className="text-xl md:text-2xl font-bold font-mono text-slate-900">{results.sandM3}</p>
                <span className="text-[10px] text-slate-500">Metros cúbicos (m³)</span>
              </div>

              {/* Gravel M3 */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Grava (Triturado)</span>
                <p className="text-xl md:text-2xl font-bold font-mono text-slate-900">{results.gravelM3}</p>
                <span className="text-[10px] text-slate-500">Metros cúbicos (m³)</span>
              </div>

              {/* Water Liters */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Agua Óptima</span>
                <p className="text-xl md:text-2xl font-bold font-mono text-slate-900">{results.waterLiters}</p>
                <span className="text-[10px] text-slate-500">Litros sugeridos</span>
              </div>

            </div>
          </div>

          {/* PLANILLA DE DOSIFICACIÓN PRÁCTICA (NOTAS DE CAMPO) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="border-b border-orange-100 pb-2 flex justify-between items-center">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-orange-600 animate-pulse" />
                Planilla de Dosificación Práctica (Notas de Campo)
              </h4>
              <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded uppercase">Unidades de Obra</span>
            </div>

            <p className="text-[11px] text-slate-500 leading-normal">
              Para facilitar la preparación física en la obra, traducimos los metros cúbicos calculados a <strong>Baldes de 5 Galones (~20 Litros)</strong>, que es la medida y contenedor universal utilizado por los maestros de construcción en Colombia:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1.5">
              
              {/* Receta por bulto */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-tight text-slate-600">Proporción por Saco (50kg)</span>
                  <span className="text-[9px] bg-orange-100 text-orange-700 font-mono font-bold px-1.5 rounded">Fórmula NSR-10</span>
                </div>
                
                <ul className="text-xs space-y-1.5 text-slate-700 font-medium">
                  <li className="flex justify-between">
                    <span>Cemento UltraCem:</span>
                    <strong className="text-slate-900">1 Saco (50 kg)</strong>
                  </li>
                  <li className="flex justify-between">
                    <span>Arena Limpia:</span>
                    <strong className="text-slate-900">
                      {activeType === "placa" && "4.5 Baldes"}
                      {activeType === "columna" && "3.5 Baldes"}
                      {activeType === "revoque" && "6.0 Baldes"}
                      {activeType === "muro" && "7.5 Baldes"}
                    </strong>
                  </li>
                  {(activeType === "placa" || activeType === "columna") && (
                    <li className="flex justify-between">
                      <span>Grava (Triturado):</span>
                      <strong className="text-slate-900">
                        {activeType === "placa" && "5.5 Baldes"}
                        {activeType === "columna" && "4.5 Baldes"}
                      </strong>
                    </li>
                  )}
                  <li className="flex justify-between">
                    <span>Agua Limpia:</span>
                    <strong className="text-slate-900">
                      {activeType === "placa" && "1.5 Baldes (~30 L)"}
                      {activeType === "columna" && "1.2 Baldes (~24 L)"}
                      {activeType === "revoque" && "1.8 Baldes (~36 L)"}
                      {activeType === "muro" && "2.0 Baldes (~40 L)"}
                    </strong>
                  </li>
                </ul>
              </div>

              {/* Totales estimados para pedidos */}
              <div className="bg-orange-50/30 border border-orange-100 rounded-xl p-3.5 space-y-2.5">
                <div className="flex justify-between items-center border-b border-orange-200/50 pb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-tight text-orange-800">Totales Requeridos en Obra</span>
                  <span className="text-[9px] bg-orange-100 text-orange-850 font-mono font-bold px-1.5 rounded">Para esta obra</span>
                </div>

                <ul className="text-xs space-y-1.5 text-slate-700">
                  <li className="flex justify-between">
                    <span className="font-semibold text-slate-600">Sacos de Cemento:</span>
                    <strong className="text-slate-900 font-mono text-xs">{results.cementBags} bultos ({results.cementKg} kg)</strong>
                  </li>
                  <li className="flex justify-between">
                    <span className="font-semibold text-slate-600">Total Arena:</span>
                    <strong className="text-slate-900 font-mono text-xs">
                      {Math.round(results.cementBags * (activeType === "placa" ? 4.5 : activeType === "columna" ? 3.5 : activeType === "revoque" ? 6 : 7.5))} baldes <span className="text-[10px] font-normal text-slate-400">({results.sandM3} m³)</span>
                    </strong>
                  </li>
                  {(activeType === "placa" || activeType === "columna") && (
                    <li className="flex justify-between">
                      <span className="font-semibold text-slate-600">Total Grava:</span>
                      <strong className="text-slate-900 font-mono text-xs">
                        {Math.round(results.cementBags * (activeType === "placa" ? 5.5 : 4.5))} baldes <span className="text-[10px] font-normal text-slate-400">({results.gravelM3} m³)</span>
                      </strong>
                    </li>
                  )}
                  <li className="flex justify-between font-semibold text-slate-800 border-t border-dashed border-slate-200/60 pt-1">
                    <span>Agua Sugerida:</span>
                    <strong className="text-slate-900 font-mono text-xs">
                      {Math.round(results.cementBags * (activeType === "placa" ? 1.5 : activeType === "columna" ? 1.2 : activeType === "revoque" ? 1.8 : 2))} baldes (~{results.waterLiters} Litros)
                    </strong>
                  </li>
                </ul>
              </div>

            </div>

            <div className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-[10px] text-slate-500 leading-relaxed font-sans select-none">
              ⚠️ <strong>Nota de Calidad NSR-10:</strong> Evita adicionar agua en exceso. Cada balde adicional de agua reduce drásticamente la resistencia mecánica final del concreto. Humedece bien la formaleta o ladrillo antes del vaciado para evitar la absorción de humedad de la mezcla.
            </div>
          </div>

          {/* Bento Block 2: Motor de Huella de Carbono (Capa 2) */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white border border-slate-800 rounded-2xl p-5 shadow-md space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Leaf className="w-5 h-5 text-emerald-400 animate-pulse" />
                <div>
                  <h4 className="font-semibold text-sm tracking-tight text-white">Análisis de Huella de Carbono CO₂</h4>
                  <p className="text-[11px] text-slate-400">Cuantificación del impacto de gases de efecto invernadero para este pedido</p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-950/80 text-emerald-400 border border-emerald-900/60 px-2 py-0.5 rounded-full font-mono">
                -18% Factor Emisión
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              
              {/* Emitted vs Saved graphs */}
              <div className="md:col-span-5 space-y-3 border-r border-slate-800/80 pr-2">
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>CO₂ Emitido Estimado:</span>
                    <span className="font-semibold text-slate-200 font-mono">{results.co2EmittedKg} kg</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div className="bg-teal-500 h-2 rounded-full" style={{ width: "65%" }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-emerald-400 mb-1">
                    <span className="flex items-center gap-1">🌱 CO₂ Salvado / Evitado:</span>
                    <span className="font-bold font-mono text-emerald-400">+{results.co2SavedKg} kg</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div className="bg-emerald-400 h-2 rounded-full" style={{ width: "35%" }}></div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 leading-normal">
                  * El ahorro se logra sustituyendo cemento tradicional por fórmulas adicionadas UltraCem y mitigando el 10% de desperdicio masivo convencional.
                </div>
              </div>

              {/* Carbon equivalencies icons */}
              <div className="md:col-span-7 grid grid-cols-2 gap-3">
                
                {/* Equivalent 1 */}
                <div className="bg-slate-900/70 border border-slate-800/80 p-3 rounded-xl flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-900/30 text-emerald-400 flex items-center justify-center shrink-0">
                    <Trees className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-lg font-bold font-mono text-emerald-300">~{equivalentTrees}</p>
                    <p className="text-[9px] uppercase tracking-wider text-slate-400 leading-tight">Árboles absorbiendo CO₂ por un año</p>
                  </div>
                </div>

                {/* Equivalent 2 */}
                <div className="bg-slate-900/70 border border-slate-800/80 p-3 rounded-xl flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-teal-900/30 text-teal-400 flex items-center justify-center shrink-0">
                    <Car className="w-5 h-5 text-teal-400" />
                  </div>
                  <div>
                    <p className="text-lg font-bold font-mono text-teal-300">~{equivalentKm}</p>
                    <p className="text-[9px] uppercase tracking-wider text-slate-400 leading-tight">Kilómetros de auto no conducidos</p>
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* SUSTENTO TÉCNICO Y FUNDAMENTACIÓN LEGAL (COLOMBIA) */}
          <div className="bg-amber-50/20 border border-orange-200/80 rounded-2xl p-5 shadow-2xs space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-orange-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-orange-600 shrink-0" />
              Sustento Técnico & Normativo Colombiano
            </h4>
            
            <p className="text-[11px] text-slate-600 leading-normal">
              Para garantizar la validez científica y comercial de esta plataforma, los coeficientes de cálculo de CO₂ evitado, dinero salvado y cemento salvado han sido parametrizados con base en reglamentos y estudios reales de la construcción colombiana:
            </p>

            <div className="space-y-2.5 text-[10px] text-slate-700 leading-normal">
              
              {/* Point 1: CO2 Emissions */}
              <div className="bg-white p-2.5 rounded-lg border border-orange-100">
                <span className="font-bold text-slate-900 block mb-0.5">1. Huella de Carbono del Cemento (NTC 121 / NTC 321):</span>
                <span>
                  El cemento gris común (Tipo UG convencional en Colombia) emite un promedio de <strong>0.92 kg de CO₂ por cada kg</strong> producido debido a su alto contenido de clínker en hornos de cocción tradicionales. Los cementos ecológicos adicionados de <strong>UltraCem</strong> incorporan puzolanas activas seleccionadas que reducen la necesidad de clínker, disminuyendo la huella a <strong>0.72 kg de CO₂ por kg</strong> (un <strong>22% de reducción directa</strong> en la huella embebida de los materiales).
                </span>
              </div>

              {/* Point 2: Waste Prevention */}
              <div className="bg-white p-2.5 rounded-lg border border-orange-100">
                <span className="font-bold text-slate-900 block mb-0.5">2. Mitigación de Pérdida en Obra Autoconstruida (NSR-10 Código de Mezclas):</span>
                <span>
                  Según estudios de la Cámara Colombiana de la Infraestructura (CCI) y Camacol, la dosificación "a ojo" en obras tradicionales caribeñas sufre pérdidas de hasta un <strong>12% por desperdicio físico</strong> (arena humedecida, tamizado deficiente, mezclas endurecidas) y usualmente se sobredosifica un <strong>10% a 15% en compras innecesarias</strong> "por si acaso". La calculadora inteligente aplica recetas de volumen exacto conforme al <strong>NSR-10 (Norma Sismorresistente, Título C - Concreto Estructural)</strong> reduciendo pérdidas físicas y mermas a un <strong>2% máximo</strong>.
                </span>
              </div>

              {/* Point 3: Financial Calculations */}
              <div className="bg-white p-2.5 rounded-lg border border-orange-100">
                <span className="font-bold text-slate-900 block mb-0.5">3. Coeficiente Financiero (Precios de Retail Fijos de Ferretería):</span>
                <span>
                  El dinero salvado se liquida multiplicando las bolsas y metros cúbicos de áridos innecesarios por precios estándar vigentes en distribuidores de la Región Caribe (Valores reales aproximados: <strong>$29.500 COP</strong> por saco de Cemento, <strong>$75.000 COP</strong> por m³ de Arena y <strong>$85.000 COP</strong> por m³ de Grava).
                </span>
              </div>

            </div>
          </div>

          {/* Bento Block 3: Cost Comparison and Waste Avoidance */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
              <h4 className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                Comparativa e Impacto Financiero
              </h4>
              <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Ahorro Asegurado
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Cost comparison column chart/table */}
              <div className="space-y-3.5 border-r border-slate-100 pr-2">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Estimación Tradicional "a ojo":</span>
                    <span className="text-slate-900 font-bold font-mono line-through">{formatCurrency(results.standardCostCop)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs border-t border-slate-200/50 pt-2 font-bold text-slate-800">
                    <span className="flex items-center gap-1 text-emerald-800">
                      <Leaf className="w-3.5 h-3.5 text-emerald-500" />
                      UltraCem Sostenible:
                    </span>
                    <span className="text-emerald-700 font-mono">{formatCurrency(results.customCostCop)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-emerald-50 border-2 border-emerald-200 border-dashed rounded-xl">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-tight">Presupuesto Ahorrado:</span>
                  <span className="text-sm font-extrabold text-emerald-700 font-mono">{formatCurrency(results.moneySavedCop)}</span>
                </div>
              </div>

              {/* Physical Waste prevented */}
              <div className="flex flex-col justify-between">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-2">
                  <h5 className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Merma de material evitada</h5>
                  
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Pérdidas tradicionales (12%):</span>
                      <strong className="text-rose-600 font-mono">{results.standardWasteKg} kg cemento</strong>
                    </div>
                    <div className="flex justify-between border-t border-slate-200/40 pt-1">
                      <span className="text-slate-500">Pérdidas con UltraCem (2%):</span>
                      <strong className="text-emerald-600 font-mono">{results.customWasteKg} kg cemento</strong>
                    </div>
                  </div>
                </div>

                <div className="p-2 border border-slate-200 rounded-xl bg-slate-50/50 text-[11px] text-slate-500 flex items-center justify-between">
                  <span>Sacos salvados del basurero:</span>
                  <strong className="text-slate-800 text-xs font-mono">+{results.wasteAvoidedKg / 50} bolsas</strong>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* SAVE SIMULATION MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden animate-zoomIn">
            
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
              <h3 className="font-semibold text-sm">Registrar Proyecto de Obra Sostenible</h3>
              <button 
                onClick={() => setShowSaveModal(false)}
                className="text-slate-400 hover:text-white transition text-xs font-mono p-1"
              >
                ✕ Esc
              </button>
            </div>

            <form onSubmit={triggerSaveProject} className="p-5 space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Nombre de la Obra / Elemento <span className="text-rose-500">*</span></label>
                <input 
                  type="text" 
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="ej: Placa Sala - Casa Pedro"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs md:text-sm focus:outline-none focus:border-slate-800 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Ubicación / Municipio colombiana</label>
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="ej: Soledad, Atlántico - Barrio El Ferry"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs md:text-sm focus:outline-none focus:border-slate-800 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Nombre del Cliente</label>
                  <input 
                    type="text" 
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="ej: Pedro Nel Torres"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs md:text-sm focus:outline-none focus:border-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Contacto Celular</label>
                  <input 
                    type="text" 
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="ej: +57 301 454 8121"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs md:text-sm focus:outline-none focus:border-slate-800"
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-[11px] text-emerald-800 space-y-1">
                <p className="font-bold flex items-center gap-1">🌿 Sostenibilidad a reportar:</p>
                <p>Al guardar, el sistema generará un espacio de monitoreo. Se reportarán en la comunidad {results.co2SavedKg} kg de CO₂ reducidos y {results.cementBags} bolsas con ahorro de {formatCurrency(results.moneySavedCop)} pesos.</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
                >
                  Guardar y Monitorear
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
