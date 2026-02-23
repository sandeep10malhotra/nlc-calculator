/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Truck, 
  Warehouse, 
  Package, 
  Globe, 
  Percent, 
  IndianRupee, 
  ChevronRight,
  Info,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DEFAULT_STATE } from './constants';
import { CalculatorState, Country, RouteAssumption } from './types';

export default function App() {
  const [state, setState] = useState<CalculatorState>(DEFAULT_STATE);

  const handleInputChange = (field: keyof CalculatorState, value: any) => {
    setState(prev => ({ ...prev, [field]: value }));
  };

  const handleRouteUpdate = (id: string, field: 'cost' | 'share', value: number) => {
    setState(prev => ({
      ...prev,
      routes: prev.routes.map(r => r.id === id ? { ...r, [field]: value } : r)
    }));
  };

  // Logic 2: Country Logic - Days of Cover
  const daysOfCover = useMemo(() => {
    return state.country === 'India' ? 30 : 60;
  }, [state.country]);

  // Logic 4: CBM per Unit Calculation
  const cbmPerUnit = useMemo(() => {
    return (state.length / 100) * (state.breadth / 100) * (state.height / 100);
  }, [state.length, state.breadth, state.height]);

  // Logic 3: Freight Assumptions
  const routeTotals = useMemo(() => {
    return state.routes.map(r => ({
      ...r,
      total: r.isFixed ? r.cost : r.cost * r.share
    }));
  }, [state.routes]);

  const totalTruckCost = useMemo(() => {
    return routeTotals.reduce((sum, r) => sum + r.total, 0);
  }, [routeTotals]);

  const costPerCbm = useMemo(() => {
    return state.ftlCbm > 0 ? totalTruckCost / state.ftlCbm : 0;
  }, [totalTruckCost, state.ftlCbm]);

  // Logic 5: Freight per SKU
  const freightPerSku = useMemo(() => {
    return cbmPerUnit * costPerCbm;
  }, [cbmPerUnit, costPerCbm]);

  // Logic 6: Warehouse Cost per SKU
  const warehouseCostPerSku = useMemo(() => {
    return cbmPerUnit * state.warehouseHoldingCost * (daysOfCover / 30);
  }, [cbmPerUnit, state.warehouseHoldingCost, daysOfCover]);

  // Logic 7: Total Cost Calculation
  const totalCost = useMemo(() => {
    return state.rmc + freightPerSku + warehouseCostPerSku;
  }, [state.rmc, freightPerSku, warehouseCostPerSku]);

  // Logic 8: NLC Calculation (CM2 Logic)
  const nlc = useMemo(() => {
    const cm2Factor = 1 - (state.targetCM2 / 100);
    return cm2Factor > 0 ? totalCost / cm2Factor : 0;
  }, [totalCost, state.targetCM2]);

  // Logic 9: Tax
  const finalNlc = useMemo(() => {
    return nlc * (1 + (state.taxRate / 100));
  }, [nlc, state.taxRate]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(val);

  const formatNumber = (val: number, decimals = 4) => 
    val.toLocaleString('en-IN', { maximumFractionDigits: decimals });

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1C1E] font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/5 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Calculator className="w-8 h-8 text-indigo-600" />
              NLC Dynamic Calculator
            </h1>
            <p className="text-sm text-slate-500 mt-1">Net Landed Cost with Freight & Warehouse Logic</p>
          </div>
          <button 
            onClick={() => setState(DEFAULT_STATE)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Reset Defaults
          </button>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* 1. Category Manager Inputs */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-6">
                <Package className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-semibold">Category Inputs</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InputGroup 
                  label="RMC (Raw Material Cost)" 
                  icon={<IndianRupee className="w-4 h-4" />}
                  value={state.rmc}
                  onChange={(v) => handleInputChange('rmc', v)}
                />
                <InputGroup 
                  label="Target CM2 %" 
                  icon={<Percent className="w-4 h-4" />}
                  value={state.targetCM2}
                  onChange={(v) => handleInputChange('targetCM2', v)}
                />
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <Globe className="w-3 h-3" /> Country
                  </label>
                  <select 
                    value={state.country}
                    onChange={(e) => handleInputChange('country', e.target.value as Country)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  >
                    <option value="India">India</option>
                    <option value="China">China</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8 pt-6 border-t border-slate-100">
                <InputGroup label="Length (cm)" value={state.length} onChange={(v) => handleInputChange('length', v)} />
                <InputGroup label="Breadth (cm)" value={state.breadth} onChange={(v) => handleInputChange('breadth', v)} />
                <InputGroup label="Height (cm)" value={state.height} onChange={(v) => handleInputChange('height', v)} />
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Days of Cover</label>
                  <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 font-medium">
                    {daysOfCover} Days
                  </div>
                </div>
              </div>
            </section>

            {/* 3. Freight Assumptions */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold">Freight Assumptions</h2>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-500">FTL CBM:</label>
                    <input 
                      type="number"
                      value={state.ftlCbm}
                      onChange={(e) => handleInputChange('ftlCbm', Number(e.target.value))}
                      className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Route</th>
                      <th className="py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Cost (₹)</th>
                      <th className="py-3 text-xs font-bold uppercase tracking-wider text-slate-400">% Share</th>
                      <th className="py-3 text-xs font-bold uppercase tracking-wider text-slate-400 text-right">Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {routeTotals.map((route) => (
                      <tr key={route.id} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 text-sm font-medium text-slate-700">{route.route}</td>
                        <td className="py-4">
                          <input 
                            type="number"
                            value={route.cost}
                            onChange={(e) => handleRouteUpdate(route.id, 'cost', Number(e.target.value))}
                            className="w-24 px-2 py-1 bg-transparent border border-transparent group-hover:border-slate-200 rounded text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                          />
                        </td>
                        <td className="py-4">
                          {!route.isFixed ? (
                            <div className="flex items-center gap-2">
                              <input 
                                type="number"
                                value={route.share * 100}
                                onChange={(e) => handleRouteUpdate(route.id, 'share', Number(e.target.value) / 100)}
                                className="w-16 px-2 py-1 bg-transparent border border-transparent group-hover:border-slate-200 rounded text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                              />
                              <span className="text-xs text-slate-400">%</span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-300 italic">Fixed (100%)</span>
                          )}
                        </td>
                        <td className="py-4 text-sm font-semibold text-right text-slate-900">
                          {formatNumber(route.total, 2)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50/80">
                      <td colSpan={3} className="py-4 px-4 text-sm font-bold text-slate-600">Total Truck Cost</td>
                      <td className="py-4 px-4 text-sm font-bold text-right text-indigo-600">{formatCurrency(totalTruckCost)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* 6. Warehouse Assumptions */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-6">
                <Warehouse className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-semibold">Warehouse Assumptions</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InputGroup 
                  label="WH Holding Cost per CBM" 
                  icon={<IndianRupee className="w-4 h-4" />}
                  value={state.warehouseHoldingCost}
                  onChange={(v) => handleInputChange('warehouseHoldingCost', v)}
                />
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Tax Rate (%)</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number"
                      value={state.taxRate}
                      onChange={(e) => handleInputChange('taxRate', Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <Percent className="w-5 h-5 text-slate-400" />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Outputs */}
          <div className="lg:col-span-4 space-y-6">
            <div className="sticky top-8">
              <section className="bg-[#1A1C1E] text-white rounded-3xl p-8 shadow-2xl overflow-hidden relative">
                {/* Background Decoration */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/10 rounded-full -ml-16 -mb-16 blur-3xl" />

                <h2 className="text-xl font-bold mb-8 flex items-center gap-2 border-b border-white/10 pb-4">
                  Calculation Summary
                </h2>

                <div className="space-y-6">
                  <OutputRow label="CBM per Unit" value={formatNumber(cbmPerUnit, 4)} unit="m³" />
                  <OutputRow label="Cost per CBM" value={formatCurrency(costPerCbm)} />
                  <OutputRow label="Freight per SKU" value={formatCurrency(freightPerSku)} />
                  <OutputRow label="Warehouse Cost per SKU" value={formatCurrency(warehouseCostPerSku)} />
                  
                  <div className="pt-6 border-t border-white/10 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 text-sm">Total Cost</span>
                      <span className="text-xl font-semibold">{formatCurrency(totalCost)}</span>
                    </div>
                    
                    <div className="bg-indigo-500/10 rounded-2xl p-6 border border-indigo-500/20">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-indigo-300 text-xs font-bold uppercase tracking-widest">NLC to Blinkit</span>
                        <Info className="w-3 h-3 text-indigo-400 cursor-help" />
                      </div>
                      <div className="text-3xl font-bold text-white">
                        {formatCurrency(nlc)}
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-400 text-sm">Final NLC (incl. Tax)</span>
                      <span className="text-2xl font-bold text-emerald-400">{formatCurrency(finalNlc)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10">
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live Calculation Engine
                  </div>
                </div>
              </section>

              {/* Quick Info Card */}
              <div className="mt-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Info className="w-4 h-4 text-indigo-500" />
                  Logic Breakdown
                </h3>
                <ul className="space-y-3">
                  <LogicStep step="1" text="Dimensions → CBM" />
                  <LogicStep step="2" text="Freight Table → Cost/CBM" />
                  <LogicStep step="3" text="CBM × Cost/CBM → Freight/SKU" />
                  <LogicStep step="4" text="RMC + Freight + WH → Total" />
                  <LogicStep step="5" text="Total / (1 - CM2%) → NLC" />
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function InputGroup({ label, value, onChange, icon }: { label: string, value: number, onChange: (v: number) => void, icon?: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
        {label}
      </label>
      <div className="relative group">
        <input 
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all group-hover:bg-white"
        />
        {icon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

function OutputRow({ label, value, unit }: { label: string, value: string, unit?: string }) {
  return (
    <div className="flex justify-between items-center group">
      <span className="text-slate-400 text-sm group-hover:text-slate-300 transition-colors">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-medium text-white">{value}</span>
        {unit && <span className="text-[10px] text-slate-500 font-bold uppercase">{unit}</span>}
      </div>
    </div>
  );
}

function LogicStep({ step, text }: { step: string, text: string }) {
  return (
    <li className="flex items-center gap-3 text-xs text-slate-600">
      <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[10px] text-slate-400 shrink-0">
        {step}
      </span>
      {text}
    </li>
  );
}
