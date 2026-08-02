// Centralized type definitions to reduce duplication across the app

// Device & IoT Types
export interface LinkedDevice {
  id: string;
  name: string;
  type: 'Moisture' | 'Temp/Humidity' | 'Light' | 'Pump' | 'Valve' | 'Misting' | 'Fan';
}

// Pot Types
export type PotStatus = 'healthy' | 'stressed' | 'harvest';

export interface Pot {
  id: string;
  name: string;
  type: string;
  status: PotStatus;
  moisture: number;
  moistureHistory: number[];
  icon: string;
  group: string;
  linkedDevices?: LinkedDevice[];
}

export interface PotGroup {
  id: string;
  name: string;
  icon: string;
}

// Alert Types
export type AlertType = 'critical' | 'warning' | 'success' | 'info';
export type AlertIcon = 'water' | 'nutrient' | 'harvest' | 'temperature' | 'light';

export interface Alert {
  id: string;
  type: AlertType;
  title: string;
  potName: string;
  potId: string;
  icon: AlertIcon;
  time: string;
}

// Recipe Types
export interface Recipe {
  id: string;
  name: string;
  author: string;
  rating: number;
  reviews: number;
  price: number | 'free';
  tags: string[];
  icon: string;
  description?: string;
  targetBrix?: number;
  stressLevel?: number;
  moistureTarget?: number;
}

// Sensor & Metrics Types
export interface SensorMetrics {
  moisture: number;
  light: number;
  temperature: number;
  humidity: number;
}

export interface BrixData {
  current: number;
  target: number;
  harvestDays: number;
  grade: string;
  analysis?: string;
}

// Chart Data Types
export interface TimeSeriesDataPoint {
  time: string;
  value: number;
}

export interface DailyDataPoint {
  day: string;
  value: number;
}

export interface BrixTrendPoint {
  day: string;
  brix: number;
}

// Status Badge Helper
export const getStatusConfig = (status: PotStatus) => {
  switch (status) {
    case 'healthy':
      return { label: 'Healthy', className: 'healthy' };
    case 'stressed':
      return { label: 'Stressed', className: 'stressed' };
    case 'harvest':
      return { label: 'Harvest Ready', className: 'harvest' };
    default:
      return { label: status, className: '' };
  }
};

export const getStatusColor = (status: PotStatus): string => {
  switch (status) {
    case 'healthy':
      return 'hsl(var(--primary))';
    case 'stressed':
      return 'hsl(var(--alert))';
    case 'harvest':
      return 'hsl(var(--harvest))';
    default:
      return 'hsl(var(--primary))';
  }
};
