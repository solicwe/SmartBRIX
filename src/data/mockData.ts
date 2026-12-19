// Fixed lists the pickers offer. The farm itself (pots, readings, devices)
// lives in src/lib/backend/farm.ts.

import type { LinkedDevice } from '@/types';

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
