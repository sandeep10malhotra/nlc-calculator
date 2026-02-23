export type Country = 'India' | 'China';

export interface RouteAssumption {
  id: string;
  route: string;
  cost: number;
  share: number; // Percentage as decimal (0-1)
  isFixed: boolean; // Factory to Warehouse is fixed cost (100% share essentially)
}

export interface CalculatorState {
  rmc: number;
  targetCM2: number;
  length: number;
  breadth: number;
  height: number;
  country: Country;
  ftlCbm: number;
  warehouseHoldingCost: number;
  taxRate: number;
  routes: RouteAssumption[];
}
