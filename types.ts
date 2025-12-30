
export enum SignalState {
  RED = 'RED',
  YELLOW = 'YELLOW',
  GREEN = 'GREEN'
}

export interface Junction {
  id: string;
  name: string;
  vehicleCount: number;
  signalState: SignalState;
  timer: number;
  isEmergency: boolean;
  congestionLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  lat: number;
  lng: number;
}

export interface TrafficAlert {
  id: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'EMERGENCY';
  timestamp: string;
}

export type ViewType = 'TACTICAL_MAP' | 'GEOGRAPHIC_MAP' | 'POLICE_TERMINAL' | 'CITIZEN_APP' | 'SIMULATOR';

export interface IntersectionData extends Junction {
  avgWaitTime: number;
  emergencyVehiclePresent: boolean;
  isManualOverride: boolean;
  throughput: number;
}

export interface AIInsight {
  title: string;
  impact: 'low' | 'medium' | 'high';
  description: string;
  actionTaken: string;
}

export interface PublicAlert {
  id: string;
  type: string;
  severity: 'low' | 'high';
  timestamp: string;
  message: string;
}
