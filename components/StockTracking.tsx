
import React, { useState } from 'react';
import { Material, MaterialCategory, UserRole, PlateMaterial, PipeMaterial, StandardItemMaterial, ProductionMaterial } from '../types';

interface StockTrackingProps {
  role: UserRole;
  materials: Material[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  activeFilter: 'all' | 'raw' | 'products' | 'standard';
}

const StockTracking: React.FC<StockTrackingProps> = ({ role, materials, setMaterials, activeFilter }) => {
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  const [editingMat, setEditingMat] = useState<Partial<Material>>({
    category: 'Plate',
    minStock: 10
  });

  // Access Control: Strict requirement - Only Stock Manager can edit/add
  const isStockManager = role === UserRole.STOCK_MANAGER;
  const canModify = isStockManager; 

  const isLowStock = (m: Material) => {
    if (m.category === 'Standard Item') return m.quantity < m.minStock;
    return m.raw < m.minStock || m.process < m.minStock;
  };

  const getMaterialShape = (category: MaterialCategory) => {
    switch (category) {
      case 'Plate': return 'Flat / Rectangular';
      case 'Pipe': return 'Tubular / Cylindrical';
      case 'Standard Item': return 'Mechanical Component';
      default: return 'Standard';
    }
  };

  const handleOpenAdd = () => {
    setModalMode('add');
    setEditingMat({ 
      category: 'Plate',
      id: '',
      name: '',
      raw: 0,
      process: 0,
      minStock: 10
    });
    setShowModal(true);
  };

  const handleOpenEdit = (material: Material) => {
    setModalMode('edit');
    setEditingMat({ ...material });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!editingMat.id || !editingMat.name) return alert('Please fill basic info (ID and Name)');
    
    const timestamp = new Date().toISOString().split('T')[0];
    
    if (modalMode === 'add') {
      const finalMat = { 
        ...editingMat, 
        lastModified: timestamp 
      } as Material;
      setMaterials(prev => [...prev, finalMat]);
    } else {
      setMaterials(prev => prev.map(m => m.id === editingMat.id ? { ...editingMat, lastModified: timestamp } as Material : m));
    }
    
    setShowModal(false);
  };

  const toggleDelete = () => {
    if (isDeleteMode) {
      setMaterials(prev => prev.filter(m => !selectedIds.has(m.id)));
      setSelectedIds(new Set());
    }
    setIsDeleteMode(!isDeleteMode);
  };

  const filteredMaterials = materials.filter(m => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'raw') return m.category !== 'Standard Item' && (m as ProductionMaterial).raw > 0;
    if (activeFilter === 'products') return m.category !== 'Standard Item' && (m as ProductionMaterial).process > 0;
    if (activeFilter === 'standard') return m.category === 'Standard Item';
    return true;
  });

  const isStandardView = activeFilter === 'standard';
  const isRawView = activeFilter === 'raw';
  const isProductsView = activeFilter === 'products';
  
  // Requirement: Display Material Type and Shape when Raw or Products is active
  const showExtendedDetails = isRawView || isProductsView;

  return (
    <div>
      {/* Global Alert Banner triggered by Stock shortages */}
      {materials.some(isLowStock) && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-red-100 p-2 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-red-800">Inventory Depletion Alert</p>
              <p className="text-xs text-red-600">Certain stock levels (Raw or Products) have fallen below their minimum thresholds.</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-red-400 uppercase tracking-tighter">System Alert: {role}</span>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-slate-800">
            {activeFilter === 'all' ? 'Inventory Catalog' : 
             activeFilter === 'standard' ? 'Standard Item List' :
             `${activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)} Inventory`}
          </h2>
        </div>
        <div className="flex gap-2">
          {canModify && (
            <button 
              onClick={handleOpenAdd}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Entry
            </button>
          )}
          {isStockManager && (
            <button 
              onClick={toggleDelete}
              className={`${isDeleteMode ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'} px-4 py-2 rounded-lg text-sm font-medium transition-all`}
            >
              {isDeleteMode ? 'Confirm Delete' : 'Delete Selection'}
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/50">
              {isDeleteMode && <th className="py-4 px-2 w-10 text-center text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Sel</th>}
              {(activeFilter === 'all' || isRawView || isProductsView) && <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Alert Status</th>}
              <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">ID</th>
              <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Item Description</th>
              
              {/* Requirement: Material Type and Shape columns for Raw/Products */}
              {showExtendedDetails && (
                <>
                  <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Material Type</th>
                  <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Material Shape</th>
                </>
              )}
              
              {!showExtendedDetails && !isStandardView && <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Category</th>}
              
              {!isStandardView && (activeFilter === 'all' || activeFilter === 'raw') && <th className="py-4 px-2 text-blue-600 font-bold uppercase text-[10px] tracking-wider bg-blue-50/30 text-center">Raw</th>}
              {!isStandardView && (activeFilter === 'all' || activeFilter === 'products') && <th className="py-4 px-2 text-amber-600 font-bold uppercase text-[10px] tracking-wider bg-amber-50/30 text-center">Products</th>}
              
              {isStandardView && <th className="py-4 px-2 text-indigo-600 font-bold uppercase text-[10px] tracking-wider bg-indigo-50/30 text-center">Stock Qty</th>}

              <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Last Sync</th>
              <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">Dimensions/Spec</th>
              {canModify && <th className="py-4 px-2 text-slate-500 font-semibold uppercase text-[10px] tracking-wider text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredMaterials.map((m) => {
              const isStd = m.category === 'Standard Item';
              const lowStock = isLowStock(m);
              return (
                <tr key={m.id} className={`group hover:bg-slate-50/80 transition-colors ${lowStock && (isRawView || isProductsView) ? 'bg-red-50/30' : ''}`}>
                  {isDeleteMode && (
                    <td className="py-4 px-2 text-center">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded text-red-600 border-slate-300"
                        onChange={(e) => {
                          const newSet = new Set(selectedIds);
                          if (e.target.checked) newSet.add(m.id);
                          else newSet.delete(m.id);
                          setSelectedIds(newSet);
                        }}
                      />
                    </td>
                  )}
                  {(activeFilter === 'all' || isRawView || isProductsView) && (
                    <td className="py-4 px-2">
                      {lowStock ? (
                        <span className="flex items-center gap-1.5 px-2 py-1 bg-red-100 text-red-700 rounded-full text-[9px] font-black uppercase ring-1 ring-red-200">
                          Critical
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase ring-1 ring-emerald-100">
                          Healthy
                        </span>
                      )}
                    </td>
                  )}
                  <td className="py-4 px-2 font-mono text-xs text-slate-500 group-hover:text-indigo-600">{m.id}</td>
                  <td className="py-4 px-2 font-medium text-slate-900">{m.name}</td>
                  
                  {/* Requirement Rendering */}
                  {showExtendedDetails && (
                    <>
                      <td className="py-4 px-2">
                         <span className="text-slate-600 font-semibold text-xs">{m.category}</span>
                      </td>
                      <td className="py-4 px-2">
                        <span className="text-slate-500 text-xs italic">{getMaterialShape(m.category)}</span>
                      </td>
                    </>
                  )}

                  {!showExtendedDetails && !isStandardView && (
                    <td className="py-4 px-2">
                      <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${
                        m.category === 'Plate' ? 'bg-blue-100 text-blue-700' : 
                        m.category === 'Pipe' ? 'bg-purple-100 text-purple-700' : 'bg-indigo-100 text-indigo-700'
                      }`}>
                        {m.category}
                      </span>
                    </td>
                  )}
                  
                  {!isStandardView && (activeFilter === 'all' || activeFilter === 'raw') && (
                    <td className={`py-4 px-2 text-center font-medium ${!isStd && (m as ProductionMaterial).raw < m.minStock ? 'text-red-600 font-bold bg-red-50/50' : 'text-slate-700'}`}>
                      {!isStd ? (m as ProductionMaterial).raw : '-'}
                    </td>
                  )}
                  {!isStandardView && (activeFilter === 'all' || activeFilter === 'products') && (
                    <td className={`py-4 px-2 text-center font-medium ${!isStd && (m as ProductionMaterial).process < m.minStock ? 'text-red-600 font-bold bg-red-50/50' : 'text-slate-700'}`}>
                      {!isStd ? (m as ProductionMaterial).process : '-'}
                    </td>
                  )}

                  {isStandardView && (
                    <td className="py-4 px-2 text-center text-indigo-700 font-bold bg-indigo-50/10">
                      {isStd ? (m as StandardItemMaterial).quantity : '-'}
                    </td>
                  )}

                  <td className="py-4 px-2 text-[11px] text-slate-400 font-mono">{m.lastModified}</td>
                  <td className="py-4 px-2 text-slate-500 text-[11px]">
                    {m.category === 'Plate' && (<span>{m.length}x{m.width}x{m.height} mm</span>)}
                    {m.category === 'Pipe' && (<span>Ø{m.diameter} x {m.length} mm</span>)}
                    {m.category === 'Standard Item' && (<span>ID:{m.innerDiameter} OD:{m.outerDiameter} W:{m.width} mm</span>)}
                  </td>
                  {canModify && (
                    <td className="py-4 px-2 text-right">
                      <button 
                        onClick={() => handleOpenEdit(m)}
                        className="p-2 text-slate-400 hover:text-indigo-600 transition-colors rounded-lg hover:bg-indigo-50"
                        title="Edit counts and details"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-slate-50 p-6 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">
                {modalMode === 'add' ? 'Add New Stock Entry' : `Edit: ${editingMat.id}`}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-8 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Stock ID</label>
                  <input 
                    className={`w-full border rounded-lg p-2 outline-none transition-all ${modalMode === 'edit' ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'focus:ring-2 focus:ring-indigo-500'}`} 
                    value={editingMat.id || ''}
                    disabled={modalMode === 'edit'}
                    onChange={(e) => setEditingMat({...editingMat, id: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Lowest Count (Alert)</label>
                  <input 
                    type="number"
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                    value={editingMat.minStock || 0}
                    onChange={(e) => setEditingMat({...editingMat, minStock: +e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select 
                    className={`w-full border rounded-lg p-2 bg-white outline-none ${modalMode === 'edit' ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'focus:ring-2 focus:ring-indigo-500'}`}
                    value={editingMat.category}
                    disabled={modalMode === 'edit'}
                    onChange={(e) => setEditingMat({...editingMat, category: e.target.value as MaterialCategory})}
                  >
                    <option value="Plate">Plate</option>
                    <option value="Pipe">Pipe</option>
                    <option value="Standard Item">Standard Item</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Item Description</label>
                  <input 
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                    value={editingMat.name || ''}
                    onChange={(e) => setEditingMat({...editingMat, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Technical Dimensions</h4>
                {editingMat.category === 'Plate' && (
                  <div className="grid grid-cols-3 gap-3">
                    <div><label className="text-[10px] font-bold text-slate-500">Length</label><input type="number" className="w-full border rounded-lg p-2" value={(editingMat as PlateMaterial).length || 0} onChange={(e) => setEditingMat({...editingMat, length: +e.target.value} as any)} /></div>
                    <div><label className="text-[10px] font-bold text-slate-500">Width</label><input type="number" className="w-full border rounded-lg p-2" value={(editingMat as PlateMaterial).width || 0} onChange={(e) => setEditingMat({...editingMat, width: +e.target.value} as any)} /></div>
                    <div><label className="text-[10px] font-bold text-slate-500">Height</label><input type="number" className="w-full border rounded-lg p-2" value={(editingMat as PlateMaterial).height || 0} onChange={(e) => setEditingMat({...editingMat, height: +e.target.value} as any)} /></div>
                  </div>
                )}
                {editingMat.category === 'Pipe' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-[10px] font-bold text-slate-500">Ø Outer</label><input type="number" className="w-full border rounded-lg p-2" value={(editingMat as PipeMaterial).diameter || 0} onChange={(e) => setEditingMat({...editingMat, diameter: +e.target.value} as any)} /></div>
                    <div><label className="text-[10px] font-bold text-slate-500">Length</label><input type="number" className="w-full border rounded-lg p-2" value={(editingMat as PipeMaterial).length || 0} onChange={(e) => setEditingMat({...editingMat, length: +e.target.value} as any)} /></div>
                  </div>
                )}
                {editingMat.category === 'Standard Item' && (
                  <div className="grid grid-cols-3 gap-3">
                    <div><label className="text-[10px] font-bold text-slate-500">Inner Ø</label><input type="number" className="w-full border rounded-lg p-2" value={(editingMat as StandardItemMaterial).innerDiameter || 0} onChange={(e) => setEditingMat({...editingMat, innerDiameter: +e.target.value} as any)} /></div>
                    <div><label className="text-[10px] font-bold text-slate-500">Outer Ø</label><input type="number" className="w-full border rounded-lg p-2" value={(editingMat as StandardItemMaterial).outerDiameter || 0} onChange={(e) => setEditingMat({...editingMat, outerDiameter: +e.target.value} as any)} /></div>
                    <div><label className="text-[10px] font-bold text-slate-500">Width</label><input type="number" className="w-full border rounded-lg p-2" value={(editingMat as StandardItemMaterial).width || 0} onChange={(e) => setEditingMat({...editingMat, width: +e.target.value} as any)} /></div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2 mb-3">Inventory Counts</h4>
                {editingMat.category !== 'Standard Item' ? (
                  <div className={`grid ${activeFilter === 'all' ? 'grid-cols-2' : 'grid-cols-1'} gap-3`}>
                    {(activeFilter === 'all' || activeFilter === 'raw') && (
                      <div>
                        <label className="text-[10px] font-bold text-slate-500">Raw Stock</label>
                        <input type="number" className={`w-full border rounded-lg p-2 font-bold focus:ring-2 focus:ring-blue-500 outline-none ${((editingMat as ProductionMaterial).raw || 0) < (editingMat.minStock || 0) ? 'bg-red-50 text-red-600' : 'text-blue-600'}`} value={(editingMat as ProductionMaterial).raw || 0} onChange={(e) => setEditingMat({...editingMat, raw: +e.target.value} as any)} />
                      </div>
                    )}
                    {(activeFilter === 'all' || activeFilter === 'products') && (
                      <div>
                        <label className="text-[10px] font-bold text-slate-500">Production Units</label>
                        <input type="number" className="w-full border rounded-lg p-2 text-amber-600 font-bold outline-none" value={(editingMat as ProductionMaterial).process || 0} onChange={(e) => setEditingMat({...editingMat, process: +e.target.value} as any)} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className="text-[10px] font-bold text-slate-500">Standard Item Stock Count</label>
                    <input type="number" className={`w-full border rounded-lg p-2 font-bold outline-none ${((editingMat as StandardItemMaterial).quantity || 0) < (editingMat.minStock || 0) ? 'bg-red-50 text-red-600' : 'text-indigo-600'}`} value={(editingMat as StandardItemMaterial).quantity || 0} onChange={(e) => setEditingMat({...editingMat, quantity: +e.target.value} as any)} />
                  </div>
                )}
              </div>

              <div className="flex gap-4 mt-6">
                <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-3 border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 font-semibold transition-colors">Discard</button>
                <button onClick={handleSubmit} className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-semibold shadow-lg transition-all active:scale-95">
                  {modalMode === 'add' ? 'Add Stock' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockTracking;
