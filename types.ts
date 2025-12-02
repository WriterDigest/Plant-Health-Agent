export enum HealthStatus {
  HEALTHY = 'Healthy',
  DISEASED = 'Diseased',
  UNKNOWN = 'Unknown'
}

export interface DiagnosisResponse {
  isPlant: boolean;
  healthStatus: HealthStatus;
  diseaseName: string;
  confidence: number;
  description: string;
  chemicalTreatments: string[];
  organicTreatments: string[];
  preventionMeasures: string[];
  fertilizerRecommendation: string;
  irrigationAdvice: string;
}

export interface DiagnosisRecord extends DiagnosisResponse {
  id: string;
  timestamp: number;
  imageUrl: string;
}

export type ViewState = 'HOME' | 'CAMERA' | 'ANALYZING' | 'RESULT' | 'HISTORY';
