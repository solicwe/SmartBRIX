// Centralized mock data for consistent app state across components

import type { Pot, PotGroup, Alert, Recipe, LinkedDevice } from '@/types';

// Available IoT Devices - ตรงกับ Hardware จริง (ปั๊ม/วาล์ว เปิด-ปิดเท่านั้น ไม่มีระบบผสมปุ๋ย/pH)
export const availableDevices: LinkedDevice[] = [
  { id: 'dev-1', name: 'Moisture Sensor A', type: 'Moisture' },
  { id: 'dev-2', name: 'Moisture Sensor B', type: 'Moisture' },
  { id: 'dev-3', name: 'Temp/Humidity #01', type: 'Temp/Humidity' },
  { id: 'dev-4', name: 'Light Sensor C', type: 'Light' },
  { id: 'dev-5', name: 'Water Pump #01', type: 'Pump' },
  { id: 'dev-6', name: 'Water Valve #01', type: 'Valve' },
  { id: 'dev-7', name: 'Misting System #01', type: 'Misting' },
  { id: 'dev-8', name: 'Fan #01', type: 'Fan' },
];

// Pot Groups (Zones)
export const initialGroups: PotGroup[] = [
  { id: 'melon-farm', name: 'Melon Farm', icon: 'melon' },
  { id: 'tomato-greenhouse', name: 'Tomato Greenhouse', icon: 'tomato' },
  { id: 'berry-garden', name: 'Berry Garden', icon: 'strawberry' },
];

// Initial Pots
export const initialPots: Pot[] = [
  {
    id: 'melon-1',
    name: 'Melon #01',
    type: 'Honeydew Melon',
    status: 'healthy',
    moisture: 65,
    moistureHistory: [60, 62, 58, 65, 63, 65],
    icon: 'melon',
    group: 'Melon Farm',
    linkedDevices: [
      { id: 'dev-1', name: 'Moisture Sensor A', type: 'Moisture' },
      { id: 'dev-3', name: 'Temp/Humidity #01', type: 'Temp/Humidity' }
    ]
  },
  {
    id: 'melon-a',
    name: 'Melon Pot A',
    type: 'Cantaloupe',
    status: 'stressed',
    moisture: 28,
    moistureHistory: [45, 40, 35, 30, 28, 28],
    icon: 'melon',
    group: 'Melon Farm',
    linkedDevices: [{ id: 'dev-2', name: 'Moisture Sensor B', type: 'Moisture' }]
  },
  {
    id: 'melon-3',
    name: 'Melon #03',
    type: 'Watermelon',
    status: 'harvest',
    moisture: 45,
    moistureHistory: [50, 48, 46, 45, 45, 45],
    icon: 'watermelon',
    group: 'Melon Farm'
  },
  {
    id: 'tomato-1',
    name: 'Tomato #01',
    type: 'Cherry Tomato',
    status: 'healthy',
    moisture: 58,
    moistureHistory: [55, 56, 58, 57, 58, 58],
    icon: 'tomato',
    group: 'Tomato Greenhouse',
    linkedDevices: [{ id: 'dev-4', name: 'Light Sensor C', type: 'Light' }]
  },
  {
    id: 'tomato-b',
    name: 'Tomato Pot B',
    type: 'Beefsteak',
    status: 'stressed',
    moisture: 32,
    moistureHistory: [50, 45, 40, 35, 32, 32],
    icon: 'tomato',
    group: 'Tomato Greenhouse'
  },
  {
    id: 'strawberry-3',
    name: 'Strawberry #03',
    type: 'Sweet Charlie',
    status: 'harvest',
    moisture: 52,
    moistureHistory: [48, 50, 51, 52, 52, 52],
    icon: 'strawberry',
    group: 'Berry Garden'
  },
  {
    id: 'grape-1',
    name: 'Grape Vine',
    type: 'Wine Grape',
    status: 'stressed',
    moisture: 35,
    moistureHistory: [45, 42, 38, 36, 35, 35],
    icon: 'grape',
    group: 'Berry Garden'
  },
];

// Alerts
export const systemAlerts: Alert[] = [
  { id: '1', type: 'critical', title: 'Water Stress Critical', potName: 'Melon Pot A', potId: 'melon-a', icon: 'water', time: '2 minutes ago' },
  { id: '2', type: 'warning', title: 'Nutrient Low', potName: 'Tomato Pot B', potId: 'tomato-b', icon: 'nutrient', time: '15 minutes ago' },
  { id: '3', type: 'success', title: 'Harvest Ready!', potName: 'Strawberry #03', potId: 'strawberry-3', icon: 'harvest', time: '1 hour ago' },
  { id: '4', type: 'warning', title: 'High Temperature', potName: 'Grape Vine', potId: 'grape-1', icon: 'temperature', time: '2 hours ago' },
];

// Recipes for Market
export const marketRecipes: Recipe[] = [
  {
    id: '1',
    name: 'Sweet Melon Master',
    author: 'Dr. Brix',
    rating: 4.9,
    reviews: 234,
    price: 'free',
    tags: ['Melon', 'High Brix'],
    icon: 'melon',
    description: 'Maximizes sweetness through controlled stress',
    targetBrix: 18,
    stressLevel: 75,
    moistureTarget: 25
  },
  {
    id: '2',
    name: 'Tomato Stress Protocol',
    author: 'FarmTech Pro',
    rating: 4.7,
    reviews: 156,
    price: 299,
    tags: ['Tomato', 'Stress Mode'],
    icon: 'tomato',
    description: 'Perfect for cherry tomatoes',
    targetBrix: 12,
    stressLevel: 60,
    moistureTarget: 35
  },
  {
    id: '3',
    name: 'Berry Sweetness+',
    author: 'OrchardLab',
    rating: 4.8,
    reviews: 89,
    price: 199,
    tags: ['Strawberry', 'High Brix'],
    icon: 'strawberry',
    description: 'Tuned for sweeter, firmer berries',
    targetBrix: 14,
    stressLevel: 50,
    moistureTarget: 45
  },
];

// Plant Types for Selection
export const plantTypes = [
  { icon: 'melon', name: 'Melon', types: ['Honeydew Melon', 'Cantaloupe', 'Watermelon'] },
  { icon: 'tomato', name: 'Tomato', types: ['Cherry Tomato', 'Beefsteak', 'Roma'] },
  { icon: 'strawberry', name: 'Strawberry', types: ['Sweet Charlie', 'Albion', 'Chandler'] },
  { icon: 'grape', name: 'Grape', types: ['Wine Grape', 'Table Grape', 'Concord'] },
  { icon: 'pepper', name: 'Pepper', types: ['Bell Pepper', 'Chili', 'Jalapeño'] },
  { icon: 'cucumber', name: 'Cucumber', types: ['English', 'Pickling', 'Japanese'] },
];

// Group Icons
export const groupIcons = ['melon', 'tomato', 'strawberry', 'grape', 'watermelon', 'pepper', 'cucumber', 'other'];

// Dashboard Stats (Summary)
//
// Counted from initialPots rather than typed in by hand. The dashboard used to
// claim 24 pots while the list only ever held 7, which meant the home screen
// and the pot list disagreed with each other on every load.
const countByStatus = (status: Pot['status']) =>
  initialPots.filter((p) => p.status === status).length;

export const dashboardStats = {
  totalPots: initialPots.length,
  activePots: initialPots.length,
  stressedPots: countByStatus('stressed'),
  harvestReady: countByStatus('harvest'),
  growthMode: countByStatus('healthy'),
  autoAdjustments: 5,
  waterSavedLiters: 12.5,
  avgGrade: 'A',
  avgBrixGain: 0.5,
  targetHitRate: 87,
};

// The donut on the home screen reads from the same counts.
export const potStatusBreakdown = [
  { name: 'โหมดเติบโต', value: dashboardStats.growthMode, color: 'hsl(152 58% 26%)' },
  { name: 'โหมดเครียด', value: dashboardStats.stressedPots, color: 'hsl(18 74% 44%)' },
  { name: 'พร้อมเก็บเกี่ยว', value: dashboardStats.harvestReady, color: 'hsl(36 82% 42%)' },
];

// Chart Data
export const moistureTrendData = [
  { time: '00:00', value: 45 },
  { time: '04:00', value: 42 },
  { time: '08:00', value: 38 },
  { time: '12:00', value: 52 },
  { time: '16:00', value: 48 },
  { time: '20:00', value: 44 },
  { time: '24:00', value: 40 },
];

export const brixTrendData = [
  { day: 'Mon', brix: 10.5 },
  { day: 'Tue', brix: 11.2 },
  { day: 'Wed', brix: 11.8 },
  { day: 'Thu', brix: 12.5 },
  { day: 'Fri', brix: 13.2 },
  { day: 'Sat', brix: 13.8 },
  { day: 'Sun', brix: 14.2 },
];

export const weeklyHarvestData = [
  { week: 'W1', harvested: 3, predicted: 5 },
  { week: 'W2', harvested: 5, predicted: 4 },
  { week: 'W3', harvested: 4, predicted: 6 },
  { week: 'W4', harvested: 7, predicted: 8 },
];

export const sensorHealthData = [
  { name: 'Online', value: 18, color: 'hsl(var(--primary))' },
  { name: 'Low Battery', value: 4, color: 'hsl(var(--alert))' },
  { name: 'Offline', value: 2, color: 'hsl(var(--muted))' },
];
