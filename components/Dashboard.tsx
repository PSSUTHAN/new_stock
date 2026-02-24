
import React from 'react';
import { Material, ProductionMaterial, StandardItemMaterial, VendorOrder, UserRole } from '../types';

interface DashboardProps {
  materials: Material[];
  activeFilter: 'all' | 'raw' | 'products' | 'standard';
  onFilterChange: (filter: 'all' | 'raw' | 'products' | 'standard') => void;
  orders: VendorOrder[];
  role: UserRole;
  username: string;
  onTabChange: (tab: any) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  materials, 
  activeFilter, 
  onFilterChange, 
}) => {
  const productionMaterials = materials.filter(m => m.category !== 'Standard Item') as ProductionMaterial[];
  
  const totalRaw = productionMaterials.reduce((acc, m) => acc + m.raw, 0);
  const totalProcess = productionMaterials.reduce((acc, m) => acc + m.process, 0);
  
  const totalStandardItems = materials
    .filter(m => m.category === 'Standard Item')
    .reduce((acc, m) => acc + (m as StandardItemMaterial).quantity, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Inventory Status Overview</h3>
          <button 
            onClick={() => onFilterChange('all')}
            className={`text-xs font-bold px-3 py-1 rounded-full transition-colors ${activeFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-200'}`}
          >
            View All Materials
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button 
            onClick={() => onFilterChange('raw')}
            className={`text-left transition-all transform hover:scale-[1.02] border-2 rounded-2xl p-6 ${activeFilter === 'raw' ? 'bg-blue-600 border-blue-400 shadow-blue-200 text-white' : 'bg-blue-50 border-blue-100 shadow-sm'}`}
          >
            <h3 className={`font-semibold mb-1 uppercase tracking-wider text-[10px] ${activeFilter === 'raw' ? 'text-blue-100' : 'text-blue-600'}`}>Raw Materials</h3>
            <p className="text-4xl font-black">{totalRaw}</p>
            <p className={`text-[10px] mt-2 font-bold ${activeFilter === 'raw' ? 'text-blue-200' : 'text-blue-400'}`}>UNITS IN STOCK</p>
          </button>

          <button 
            onClick={() => onFilterChange('products')}
            className={`text-left transition-all transform hover:scale-[1.02] border-2 rounded-2xl p-6 ${activeFilter === 'products' ? 'bg-amber-600 border-amber-400 shadow-amber-200 text-white' : 'bg-amber-50 border-amber-100 shadow-sm'}`}
          >
            <h3 className={`font-semibold mb-1 uppercase tracking-wider text-[10px] ${activeFilter === 'products' ? 'text-amber-100' : 'text-amber-600'}`}>Products</h3>
            <p className="text-4xl font-black">{totalProcess}</p>
            <p className={`text-[10px] mt-2 font-bold ${activeFilter === 'products' ? 'text-amber-200' : 'text-amber-400'}`}>IN PRODUCTION</p>
          </button>

          <button 
            onClick={() => onFilterChange('standard')}
            className={`text-left transition-all transform hover:scale-[1.02] border-2 rounded-2xl p-6 ${activeFilter === 'standard' ? 'bg-indigo-600 border-indigo-400 shadow-indigo-200 text-white' : 'bg-indigo-50 border-indigo-100 shadow-sm'}`}
          >
            <h3 className={`font-semibold mb-1 uppercase tracking-wider text-[10px] ${activeFilter === 'standard' ? 'text-indigo-100' : 'text-indigo-600'}`}>Standard Items</h3>
            <p className="text-4xl font-black">{totalStandardItems}</p>
            <p className={`text-[10px] mt-2 font-bold ${activeFilter === 'standard' ? 'text-indigo-200' : 'text-indigo-400'}`}>TOTAL COMPONENTS</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
