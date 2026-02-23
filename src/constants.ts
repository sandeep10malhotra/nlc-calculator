import { CalculatorState } from './types';

export const DEFAULT_STATE: CalculatorState = {
  rmc: 1000,
  targetCM2: 20,
  length: 40,
  breadth: 45,
  height: 22,
  country: 'India',
  ftlCbm: 40,
  warehouseHoldingCost: 1000,
  taxRate: 18,
  routes: [
    { id: '1', route: 'Factory to Warehouse', cost: 5000, share: 1, isFixed: true },
    { id: '2', route: 'Gurgaon – Gurgaon', cost: 2000, share: 0.25, isFixed: false },
    { id: '3', route: 'Gurgaon – Kolkata', cost: 8000, share: 0.25, isFixed: false },
    { id: '4', route: 'Gurgaon – Mumbai', cost: 7000, share: 0.25, isFixed: false },
    { id: '5', route: 'Gurgaon – Bengaluru', cost: 9000, share: 0.25, isFixed: false },
  ],
};
