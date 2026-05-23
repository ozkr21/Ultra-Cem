import { ProjectType, ProjectDimensions, MaterialResult, ClientLead } from "./types";

// Standard unit prices in Colombian Pesos (COP)
export const PRICES = {
  cementBag: 29500,  // Price of 50kg bag of standard cement COP
  sandM3: 75000,     // Price of 1m3 of sand COP
  gravelM3: 85000,   // Price of 1m3 of gravel COP
  block: 1800,       // Price per brick/block unit COP
};

// CO2 emission factor: kg of CO2 per kg of cement
// Standard cement: ~0.92 kg CO2 / kg
// UltraCem Eco-eficiente / Adicionado: ~0.72 kg CO2 / kg (22% savings!)
export const CO2_FACTORS = {
  standard: 0.92,
  ecoUltraCem: 0.72,
};

/**
 * Perform actual engineering and environmental calculations for a project type.
 */
export function calculateMaterials(
  type: ProjectType,
  dims: ProjectDimensions
): MaterialResult {
  const { length, width, thickness, quantity = 1 } = dims;
  let volumeM3 = 0;
  let cementBags = 0;
  let sandM3 = 0;
  let gravelM3 = 0;
  let blocksCount = 0;
  
  let recommendedProduct = "";
  let recommendedProductDesc = "";

  // 1. Calculate base materials based on technical ratios in Colombia
  switch (type) {
    case "placa": {
      // Concrete Slab (Typically 3000 PSI)
      volumeM3 = length * width * thickness;
      // Proportions per m3 for active 3000 PSI mix:
      // ~7.0 bags cement (350 kg), 0.55 m3 sand, 0.85 m3 gravel, 180 L water
      cementBags = Math.ceil(volumeM3 * 7.0);
      sandM3 = Number((volumeM3 * 0.55).toFixed(2));
      gravelM3 = Number((volumeM3 * 0.85).toFixed(2));
      recommendedProduct = "UltraCem Gris Uso Estructural";
      recommendedProductDesc = "Cemento de altas resistencias iniciales y finales, optimizado para placas estructurales, vigas y columnas.";
      break;
    }
    case "columna": {
      // Columns or structural items (Typically 3500 PSI)
      // thickness acts as depth, width represents horizontal, length is height
      volumeM3 = (length * width * thickness) * quantity;
      // Proportions per m3 for 3500 PSI mix:
      // ~8.0 bags cement (400 kg), 0.52 m3 sand, 0.82 m3 gravel, 190 L water
      cementBags = Math.ceil(volumeM3 * 8.0);
      sandM3 = Number((volumeM3 * 0.52).toFixed(2));
      gravelM3 = Number((volumeM3 * 0.82).toFixed(2));
      recommendedProduct = "UltraCem Gris Estructural de Altas Resistencias";
      recommendedProductDesc = "Producto premium ideal para elementos que soportan cargas elevadas, acelerando el desencofrado seguro.";
      break;
    }
    case "revoque": {
      // Mortar revoque/pañete (thickness is thin, like 0.02m)
      volumeM3 = length * width * thickness;
      // Mortar ratio 1:4: ~7.2 bags cement, 1.1 m3 sand, 0 gravel, 220 L water
      cementBags = Math.ceil(volumeM3 * 7.2);
      sandM3 = Number((volumeM3 * 1.1).toFixed(2));
      gravelM3 = 0;
      recommendedProduct = "UltraCem Mortero Listo Revoque";
      recommendedProductDesc = "Mezcla lista de cemento adicionado y arena clasificada. Elimina pérdidas por tamizado de arena o mezclas deficientes.";
      break;
    }
    case "muro": {
      // Masonry block wall (length is width, width is height, thickness is block thickness like 0.12)
      const wallArea = length * width; // area of the wall
      volumeM3 = wallArea * thickness;
      
      // Blocks count: ~28 blocks per square meter for typical 30x12x12 cm
      blocksCount = Math.ceil(wallArea * 28);
      
      // Mortar layer required: ~0.022 m3 of mortar per m2 of wall
      const mortarVol = wallArea * 0.022;
      cementBags = Math.ceil(mortarVol * 7.2);
      sandM3 = Number((mortarVol * 1.1).toFixed(1));
      gravelM3 = 0;
      
      recommendedProduct = "UltraCem Gris Mampostería / Mortero Listo Pega";
      recommendedProductDesc = "Retención de agua controlada que evita que el bloque absorba la humedad de la mezcla, garantizando máxima adherencia.";
      break;
    }
  }

  // Water calculations (approx 25 liters per bag)
  const cementKg = cementBags * 50;
  const waterLiters = Math.round(cementBags * 25);

  // 2. Calculations of Waste & CO2 Impact (Capa 1 & Capa 2)
  // Traditional informal: estimating 'a ojo' leads to ordering +15% more safety volume
  // and suffers from 12% physical waste during transport, wind, sand sifting and manual mixing.
  const safetyAndWasteFactor = 1.25; // 25% total waste + excess in traditional practice
  
  // Traditional raw materials purchased under informal approach:
  const standardCementBags = Math.ceil(cementBags * safetyAndWasteFactor);
  const standardSandM3 = Number((sandM3 * safetyAndWasteFactor).toFixed(2));
  const standardGravelM3 = Number((gravelM3 * safetyAndWasteFactor).toFixed(2));
  
  // Costs
  const standardCementCost = standardCementBags * PRICES.cementBag;
  const standardAggregateCost = (standardSandM3 * PRICES.sandM3) + (standardGravelM3 * PRICES.gravelM3);
  const standardCostCop = standardCementCost + standardAggregateCost + (blocksCount * PRICES.block);

  // Sustainable UltraCem exact recipe + 2% minimal waste
  const optimizedCementBags = Math.ceil(cementBags * 1.02);
  const optimizedSandM3 = Number((sandM3 * 1.02).toFixed(2));
  const optimizedGravelM3 = Number((gravelM3 * 1.02).toFixed(2));
  
  const optimizedCementCost = optimizedCementBags * PRICES.cementBag;
  const optimizedAggregateCost = (optimizedSandM3 * PRICES.sandM3) + (optimizedGravelM3 * PRICES.gravelM3);
  const customCostCop = optimizedCementCost + optimizedAggregateCost + (blocksCount * PRICES.block);

  const moneySavedCop = standardCostCop - customCostCop;

  // CO2 Emissions
  // Standard cement emits standard CO2 factor
  const standardCementKg = standardCementBags * 50;
  const co2EmittedKgStandard = standardCementKg * CO2_FACTORS.standard;

  // Optimized UltraCem utilizes sustainable cement factor
  const optimizedCementKg = optimizedCementBags * 50;
  const co2EmittedKgEco = optimizedCementKg * CO2_FACTORS.ecoUltraCem;

  // Total CO2 emitted for this project is our eco path
  const co2EmittedKg = Math.round(co2EmittedKgEco);
  
  // Saved CO2 is standard minus our eco-efficient path
  const co2SavedKg = Math.max(0, Math.round(co2EmittedKgStandard - co2EmittedKgEco));

  // Physical bags/waste prevented
  const cementBagsSaved = Math.max(0, standardCementBags - optimizedCementBags);
  const wasteAvoidedKg = cementBagsSaved * 50;

  // Let's pack result
  return {
    volumeM3: Number(volumeM3.toFixed(3)),
    cementBags: optimizedCementBags,
    cementKg: optimizedCementKg,
    sandM3: optimizedSandM3,
    gravelM3: optimizedGravelM3,
    waterLiters,
    recommendedProduct,
    recommendedProductDesc,
    
    co2EmittedKg,
    co2SavedKg,
    wasteAvoidedKg,
    moneySavedCop: Math.max(0, moneySavedCop),
    
    standardWasteKg: Math.round(standardCementKg * 0.12),
    customWasteKg: Math.round(optimizedCementKg * 0.02),
    standardCostCop,
    customCostCop,
  };
}

/**
 * Format numbers as standard Colombian Pesos (COP) currency
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Initial Projects for Demo purposes (Capa 3 & Capa 4)
 * Contains loaded sustainability data to immediately populate the dashboards with highly visual metrics.
 */
export const MOCK_PROJECTS = () => [
  {
    id: "proj_1",
    name: "Vivienda Unifamiliar - Placa Base",
    location: "Soledad, Atlántico",
    type: "placa" as const,
    status: "completed" as const,
    dimensions: { length: 8, width: 6, thickness: 0.12 },
    results: calculateMaterials("placa", { length: 8, width: 6, thickness: 0.12 }),
    createdAt: "2026-05-10T10:00:00Z",
    notes: "Fundida exitosa de placa de contrapiso. Se aplicaron las pautas de humedecimiento previo de UltraCem para evitar agrietamientos bajo sol caribeño.",
    clientName: "Pedro Nel Torres",
    clientPhone: "+57 301 454 8121",
    logs: [
      {
        id: "log_1_1",
        date: "2026-05-10",
        title: "Preparación de terreno y formaleta",
        description: "Se instaló plástico de polietileno para evitar pérdida de lechada.",
        volumeAddedM3: 0,
        co2SavedKg: 0,
      },
      {
        id: "log_1_2",
        date: "2026-05-11",
        title: "Vaciado de concreto con Cemento Gris Estructural",
        description: "Fundida de 5.76 m3 con óptima relación agua/cemento. Desperdicios medidos menores al 1.5%.",
        volumeAddedM3: 5.76,
        co2SavedKg: 104,
      }
    ]
  },
  {
    id: "proj_2",
    name: "Columnas Fachada & Pórticos",
    location: "Magangue, Bolívar",
    type: "columna" as const,
    status: "in_progress" as const,
    dimensions: { length: 0.3, width: 0.3, thickness: 2.8, quantity: 6 },
    results: calculateMaterials("columna", { length: 0.3, width: 0.3, thickness: 2.8, quantity: 6 }),
    createdAt: "2026-05-18T14:30:00Z",
    notes: "Estructuras de pórticos principales. Usando UltraCem de Altas Resistencias para desencofrar vigas en 7 días en vez de 14 días convencionales.",
    clientName: "Ing. Clara Inés Mendoza",
    clientPhone: "+57 312 879 4322",
    logs: [
      {
        id: "log_2_1",
        date: "2026-05-19",
        title: "Armado de refuerzo de acero y encofrado",
        description: "Alineación de estribos según norma sismo resistente NSR-10.",
        volumeAddedM3: 0,
        co2SavedKg: 0,
      }
    ]
  },
  {
    id: "proj_3",
    name: "Apartamento 303 - Revoque de Salacomedor",
    location: "Barranquilla, Atlántico",
    type: "revoque" as const,
    status: "planning" as const,
    dimensions: { length: 12, width: 2.5, thickness: 0.02 },
    results: calculateMaterials("revoque", { length: 12, width: 2.5, thickness: 0.02 }),
    createdAt: "2026-05-22T09:00:00Z",
    notes: "Propuesto revoque interior. El cliente está interesado en usar Mortero Listo UltraCem para evitar desorden de arena en vía pública de edificio.",
    clientName: "Maestro Don Chucho",
    clientPhone: "+57 320 541 9832",
    logs: []
  }
];

// Initial mock suggestions and active CRM clients for the Sales Advisor Role (Capa 4)
export const MOCK_CLIENT_LEADS: ClientLead[] = [
  {
    id: "lead_1",
    name: "Armando Paredes",
    phone: "+57 315 765 4321",
    location: "Vía al Mar, Barranquilla",
    currentProject: "Fachada Comercial en Revoque",
    status: "pending_contact",
    lastActivityDate: "Hace 2 horas",
    detectedOpportunity: "Planeando 230 m² de revoque con arena sifeada a mano y 15% de desperdicio estimado.",
    suggestedProduct: "UltraCem Mortero Listo Revoque",
    ecoSavingsProposal: "Venta consultiva: Reemplazar arena tradicional y cemento por Mortero Listo disminuye desperdicio del 15% al 2%, reduce 420 kg de CO₂ y ahorra $210,000 COP en mano de obra técnica.",
    ecoSavingsProposalShort: "Cambio a Mortero Listo ahorra 420kg CO₂ y $210,000 COP.",
  },
  {
    id: "lead_2",
    name: "Consorcio Vial Del Norte",
    phone: "+57 300 987 6543",
    location: "Puerto Colombia, Atlántico",
    currentProject: "Canales de Drenaje Pluvial",
    status: "contacted",
    lastActivityDate: "Ayer",
    detectedOpportunity: "Fundiciones de concreto al aire libre con cemento ordinario expuesto a agrietamiento térmico.",
    suggestedProduct: "UltraCem Gris Estructural con Adiciones Sostenibles",
    ecoSavingsProposal: "Venta técnica: Ofrecer Cemento adicionado que mejora retención de humedad, reduce calor de hidratación (cero grietas), evita la merma del 10% y ahorra 1.8 Toneladas de huella de carbono.",
    ecoSavingsProposalShort: "Cemento Adicionado evita fisuras y ahorra 1.8 Ton de CO₂.",
  },
  {
    id: "lead_3",
    name: "Constructora Bolívar M3",
    phone: "+57 311 443 2211",
    location: "Galapa, Atlántico",
    currentProject: "Zapatas de Cimentación Lote 2",
    status: "order_placed",
    lastActivityDate: "Hace 3 días",
    detectedOpportunity: "Comprando 140 sacos de cemento general para cimentación masiva.",
    suggestedProduct: "UltraCem Altas Resistencias Granel",
    ecoSavingsProposal: "Transacción eco-eficiente cerrada con Cemento de Altas Resistencias. Se eliminaron empaques de papel (reducción extra de desechos sólidos) y se optimizó dosificación.",
    ecoSavingsProposalShort: "Despacho a granel cerrado: ahorra 140 bolsas de residuo y 1.2 Ton CO₂.",
  }
];
