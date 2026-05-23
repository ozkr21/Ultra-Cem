export type ProjectType = 'placa' | 'columna' | 'revoque' | 'muro';

export interface ProjectDimensions {
  length: number; // in meters
  width: number; // in meters
  thickness: number; // in meters (height or thickness)
  diameter?: number; // conditional for circular structures
  quantity?: number; // count of items (columns, etc)
}

export interface MaterialResult {
  volumeM3: number;
  cementBags: number; // 50kg bags
  cementKg: number;
  sandM3: number;
  gravelM3: number;
  waterLiters: number;
  recommendedProduct: string;
  recommendedProductDesc: string;
  
  // Sustainability Metrics
  co2EmittedKg: number;
  co2SavedKg: number;
  wasteAvoidedKg: number;
  moneySavedCop: number;
  
  // Comparison (standard informal 12% waste vs sustainable 2% waste)
  standardWasteKg: number;
  customWasteKg: number;
  standardCostCop: number;
  customCostCop: number;
}

export interface ProjectLog {
  id: string;
  date: string;
  title: string;
  description: string;
  volumeAddedM3: number;
  co2SavedKg: number;
}

export interface ConstructionProject {
  id: string;
  name: string;
  location: string;
  type: ProjectType;
  status: 'planning' | 'in_progress' | 'completed';
  dimensions: ProjectDimensions;
  results: MaterialResult;
  logs: ProjectLog[];
  createdAt: string;
  notes?: string;
  clientName?: string;
  clientPhone?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  isCalculating?: boolean;
}

export interface CommunityImpact {
  totalCo2SavedKg: number;
  totalWastePreventedKg: number;
  totalSavedCop: number;
  totalProjects: number;
  totalActiveMasters: number;
}

export interface ClientLead {
  id: string;
  name: string;
  phone: string;
  location: string;
  currentProject: string;
  status: 'pending_contact' | 'contacted' | 'order_placed';
  lastActivityDate: string;
  detectedOpportunity: string;
  ecoSavingsProposal: string;
  ecoSavingsProposalShort?: string;
  suggestedProduct: string;
}
