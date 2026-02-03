
export interface CustomField {
  key: string;
  label: string;
}

export interface CustomZone {
  id: string;
  label: string;
  prompt: string;
  fields: CustomField[];
}

export interface MachineConfig {
  id: string;
  name: string;
  zones: CustomZone[];
}

export interface ProcessingState {
  isAnalyzing: boolean;
  error: string | null;
  imageUrl: string | null;
}

export interface StandardDataMap {
  [key: string]: number | undefined;
}

export interface ProductPreset {
  id: string;
  productName: string;
  structure: string;
  machineId?: string; // Gán sản phẩm vào một máy cụ thể
  data: StandardDataMap;
}

export interface ApiKeyConfig {
  id: string;
  name: string;
  key: string;
}

export interface ModelConfig {
  id: string;
  name: string;
}

export interface LogEntry {
  timestamp: string;
  machineName: string;
  productName: string;
  structure: string;
  data: Record<string, { act: number; std: number; diff: number }>;
}
