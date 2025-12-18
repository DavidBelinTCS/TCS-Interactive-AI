
export enum ParticleTemplate {
  SANTA = 'Santa',
  TCS = 'TCS',
  SATURN = 'Saturn',
  VIKING = 'Viking',
  ASHISH = 'Ashish'
}

export enum InteractionMode {
  CLASSIC = 'Classic',
  VORTEX = 'Vortex'
}

export interface HandData {
  distance: number; 
  centerX: number; 
  centerY: number; 
  isActive: boolean;
  isThumbsUp: boolean; 
  isHeartGesture: boolean; // New flag for the heart outline gesture
}

export interface AppSettings {
  template: ParticleTemplate;
  mode: InteractionMode;
  color: string;
  particleCount: number;
  size: number;
}
