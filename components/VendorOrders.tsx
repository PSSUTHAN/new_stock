
import React, { useState } from 'react';
import { VendorOrder, VendorAccount, UserRole } from '../types';

interface VendorOrdersProps {
  vendors: VendorAccount[];
  orders: VendorOrder[];
  setOrders: React.Dispatch<React.SetStateAction<VendorOrder[]>>;
  role: UserRole;
  username: string;
}

const VendorOrders: React.FC<VendorOrdersProps> = ({ vendors, orders, setOrders, role, username }) => {
  const [selectedVendor, setSelectedVendor] = useState<VendorAccount | null>(null);
  const [materialType, setMaterialType] = useState('');
  const [qty, setQty] = useState('');

  const isAdmin = role === UserRole.ADMIN;
  const isManager = role === UserRole.MANAGER;

  const handleOrderAction = () => {
    if (!selectedVendor || !materialType || !qty) return alert('Please fill order details');
    
    const newOrder: VendorOrder = {
      id: `ORD-${Date.now().toString().slice(-4)}`,
      materialType,
      quantity: +qty,
      status: isAdmin ? 'Booked' : 'Requested',
      vendorName: selectedVendor.companyName,
      requestedBy: username
    };

    setOrders([newOrder, ...orders]);
    setMaterialType('');
    setQty('');
    setSelectedVendor(null); 
    
    if (isManager) {
      alert('Order request sent to Admin for approval.');
    } else {
      alert('Order booked directly by Admin.');
    }
  };

  const approveOrder = (id: string) => {
    setOrders(prev => prev.map(o => o.id === id ? {...o, status: 'Approved'} : o));
  };

  const rejectOrder = (id: string) => {
    setOrders(prev => prev.map(o => o.id === id ? {...o, status: 'Rejected'} : o));
  };

  const completeBooking = (id: string) => {
    setOrders(prev => prev.map(o => o.id === id ? {...o, status: 'Booked'} : o));
    alert('Booking Confirmed! Order is now Booked.');
  };

  const markDelivered = (id: string) => {
    setOrders(prev => prev.map(o => o.id === id ? {...o, status: 'Delivered'} : o));
    alert('Items received and inventory updated.');
  };

  // Filter for the main view dashboard: Managers see their own, Admins see all
  const mainDashboardOrders = orders.filter(o => isAdmin || o.requestedBy === username);

  if (!selectedVendor) {
    return (
      <div className="space-y-12 animate-in fade-in duration-500">
        
        {/* RECENT TRANSACTION & STATUS TRACKING DASHBOARD */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                {isManager ? 'Your Request Dashboard' : 'Master Procurement Queue'}
              </h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                {isManager ? 'Track and manage your vendor interactions' : 'Review and approve global requests'}
              </p>
            </div>
            <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl flex items-center gap-3 shadow-sm">
               <div className="flex -space-x-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-500 border-2 border-white"></div>
                  <div className="w-6 h-6 rounded-full bg-emerald-500 border-2 border-white"></div>
               </div>
               <span className="text-[10px] font-black text-slate-600 uppercase">Live Updates Enabled</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-200/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tracking Ref</th>
                    <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Specification</th>
                    <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Live Status</th>
                    <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action Center</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {mainDashboardOrders.length > 0 ? mainDashboardOrders.map((o) => (
                    <tr key={o.id} className={`group transition-all ${o.status === 'Approved' ? 'bg-indigo-50/30' : 'hover:bg-slate-50/50'}`}>
                      <td className="py-6 px-8">
                        <div className="flex flex-col">
                          <span className="font-mono text-[10px] text-slate-400">BATCH#{o.id}</span>
                          <span className="text-[9px] font-black text-indigo-400 uppercase mt-1">Ref: {o.requestedBy}</span>
                        </div>
                      </td>
                      <td className="py-6 px-8">
                        <div className="font-black text-slate-900 text-sm leading-tight">{o.vendorName}</div>
                        <div className="text-[11px] text-slate-500 font-bold mt-1 flex items-center gap-2">
                          <span>{o.materialType}</span>
                          <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                          <span className="text-indigo-600 font-black">{o.quantity} Units</span>
                        </div>
                      </td>
                      <td className="py-6 px-8 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border-2 ${
                            o.status === 'Requested' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                            o.status === 'Approved' ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200 animate-pulse' :
                            o.status === 'Rejected' ? 'bg-red-50 text-red-600 border-red-200' :
                            o.status === 'Booked' ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' :
                            o.status === 'Pending' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}>
                            {o.status === 'Requested' ? 'Awaiting Admin' : 
                             o.status === 'Approved' ? 'READY TO BOOK' : 
                             o.status === 'Booked' ? 'ORDER BOOKED' : o.status}
                          </span>
                        </div>
                      </td>
                      <td className="py-6 px-8 text-right">
                        <div className="flex items-center justify-end gap-3">
                          {/* ADMIN APPROVAL CONTROLS */}
                          {isAdmin && o.status === 'Requested' && (
                            <>
                              <button onClick={() => approveOrder(o.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-black px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-100 uppercase tracking-widest">Approve</button>
                              <button onClick={() => rejectOrder(o.id)} className="bg-white hover:bg-red-50 text-red-600 border-2 border-red-100 text-[9px] font-black px-5 py-2.5 rounded-xl transition-all uppercase tracking-widest">Reject</button>
                            </>
                          )}

                          {/* MANAGER FINALIZATION CONTROLS */}
                          {isManager && o.status === 'Approved' && (
                            <button 
                              onClick={() => completeBooking(o.id)} 
                              className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black px-6 py-3 rounded-2xl shadow-xl shadow-blue-200 transition-all uppercase tracking-widest flex items-center gap-2 group/btn"
                            >
                              Confirm Booking
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                              </svg>
                            </button>
                          )}
                          
                          {isManager && o.status === 'Booked' && (
                            <button 
                              onClick={() => markDelivered(o.id)} 
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black px-6 py-3 rounded-2xl shadow-xl shadow-emerald-200 transition-all uppercase tracking-widest"
                            >
                              Confirm Delivery
                            </button>
                          )}

                          {/* STATUS LABELS FOR NON-ACTIONABLE ITEMS */}
                          {o.status === 'Requested' && !isAdmin && (
                            <div className="flex flex-col items-end">
                              <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest italic">In Admin Review</span>
                              <span className="text-[9px] text-slate-400 font-bold">Please check back shortly</span>
                            </div>
                          )}
                          {o.status === 'Delivered' && (
                            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-xl">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              Fully Received
                            </span>
                          )}
                          {o.status === 'Rejected' && (
                            <span className="text-[10px] font-black text-red-400 uppercase italic tracking-widest bg-red-50 px-4 py-2 rounded-xl">Request Rejected</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="py-32 text-center bg-slate-50/30">
                        <div className="flex flex-col items-center gap-4 opacity-50">
                          <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div className="space-y-1">
                            <p className="text-base font-black text-slate-400 uppercase tracking-[0.2em]">No Active Requests</p>
                            <p className="text-xs text-slate-400 font-bold">New orders will appear here for status tracking</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* VENDOR PARTNERS GRID */}
        <section className="space-y-8">
          <div className="flex items-center gap-4 px-2">
            <div className="w-1.5 h-8 bg-emerald-500 rounded-full"></div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Initiate New Procurement</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {vendors.map((v, i) => (
              <button
                key={i}
                onClick={() => setSelectedVendor(v)}
                className="group relative text-left p-10 bg-white border border-slate-200 rounded-[3rem] hover:border-indigo-600 hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-40 h-40 bg-slate-50 rounded-full translate-x-16 -translate-y-16 group-hover:bg-indigo-50/50 transition-colors duration-500"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-slate-900 rounded-[1.5rem] flex items-center justify-center mb-8 shadow-xl shadow-slate-200 group-hover:bg-indigo-600 group-hover:shadow-indigo-100 transition-all duration-500 group-hover:rotate-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <h4 className="font-black text-slate-900 text-xl mb-2 truncate group-hover:text-indigo-600 transition-colors">{v.companyName}</h4>
                  <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em]">{v.vendorName}</p>
                  <div className="mt-10 pt-8 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-400 group-hover:text-indigo-600 transition-colors">Open Portal</span>
                    <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-indigo-600 transition-all">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // INDIVIDUAL VENDOR ORDERING PAGE (After clicking a vendor card)
  const vendorSpecificOrders = orders.filter(o => o.vendorName === selectedVendor.companyName);

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-400">
      {/* HEADER HERO SECTION */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-16 rounded-[4rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-12">
          <div className="max-w-xl">
            <button 
              onClick={() => setSelectedVendor(null)}
              className="group text-indigo-400 text-[11px] font-black uppercase tracking-[0.3em] hover:text-white mb-10 flex items-center gap-3 transition-all"
            >
              <div className="w-8 h-8 rounded-full border-2 border-indigo-500/30 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M15 19l-7-7 7-7" />
                </svg>
              </div>
              Exit to Dashboard
            </button>
            <h3 className="text-6xl font-black tracking-tighter mb-6">{selectedVendor.companyName}</h3>
            <div className="flex flex-wrap items-center gap-8 text-slate-400 font-bold text-sm">
              <span className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/5"><div className="w-2 h-2 bg-indigo-500 rounded-full"></div> {selectedVendor.vendorName}</span>
              <span className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/5"><div className="w-2 h-2 bg-indigo-500 rounded-full"></div> {selectedVendor.email}</span>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-3xl p-10 rounded-[3rem] border border-white/10 min-w-[280px] shadow-2xl">
            <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-3">Partner Reference</p>
            <p className="text-white font-mono text-3xl font-black tracking-tight uppercase">VND-ID-{selectedVendor.companyName.slice(0,3)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* PROCUREMENT FORM */}
        <div className="lg:col-span-4">
          <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-2xl shadow-slate-200/40 sticky top-8">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 bg-indigo-50 rounded-[1.2rem] flex items-center justify-center shadow-inner">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <h4 className="font-black text-slate-900 uppercase text-[12px] tracking-widest">Entry Panel</h4>
                <p className="text-[10px] text-slate-400 font-bold">Initiate order sequence</p>
              </div>
            </div>
            
            <div className="space-y-10">
              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase mb-4 ml-1 tracking-[0.2em]">Material Class</label>
                <select 
                  className="w-full border-2 border-slate-100 rounded-[1.5rem] p-5 bg-slate-50 text-sm font-black text-slate-900 outline-none focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-600 transition-all cursor-pointer appearance-none shadow-sm"
                  value={materialType}
                  onChange={e => setMaterialType(e.target.value)}
                >
                  <option value="">-- Choose Stock Category --</option>
                  <option>Plate: Stainless Steel SUS304</option>
                  <option>Plate: Mild Steel Q235</option>
                  <option>Pipe: Galvanized Industrial Ø50</option>
                  <option>Pipe: Aluminum Extruded Ø30</option>
                  <option>Item: High Tension Bolt Set</option>
                  <option>Item: Precision Bearing Kit</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase mb-4 ml-1 tracking-[0.2em]">Quantity Units</label>
                <input 
                  type="number"
                  className="w-full border-2 border-slate-100 rounded-[1.5rem] p-5 bg-slate-50 text-sm font-black text-slate-900 outline-none focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-600 transition-all placeholder:text-slate-300 shadow-sm"
                  placeholder="000"
                  value={qty}
                  onChange={e => setQty(e.target.value)}
                />
              </div>
              <button 
                onClick={handleOrderAction}
                className={`w-full py-6 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] transition-all shadow-2xl active:scale-95 ${
                  isAdmin 
                  ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-300' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                }`}
              >
                {isAdmin ? 'Process Live Booking' : 'Submit for Review'}
              </button>
              <div className="p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 text-center">
                <p className="text-[10px] text-slate-500 font-bold leading-relaxed px-2 uppercase tracking-tight">
                  {isAdmin 
                    ? "Direct access: Request will bypass approval queue." 
                    : "Requests are held for administrator verification."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* VENDOR LOGS / REQUEST DASHBOARD */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between px-6">
            <div>
              <h4 className="font-black text-slate-800 uppercase text-[12px] tracking-[0.3em] flex items-center gap-4">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                {isManager ? 'Your Request Dashboard' : 'Transaction History Logs'}
              </h4>
              {isManager && (
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 ml-6">
                  Track and manage your vendor interactions
                </p>
              )}
            </div>
          </div>
          <div className="overflow-hidden border border-slate-200 rounded-[3.5rem] bg-white shadow-2xl shadow-slate-200/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="py-8 px-10 font-black text-slate-400 text-[10px] uppercase tracking-widest">Index</th>
                    <th className="py-8 px-10 font-black text-slate-400 text-[10px] uppercase tracking-widest text-center">Material Profile</th>
                    <th className="py-8 px-10 font-black text-slate-400 text-[10px] uppercase tracking-widest text-center">Lifecycle</th>
                    <th className="py-8 px-10 font-black text-slate-400 text-[10px] uppercase tracking-widest text-right">Operation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {vendorSpecificOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-10 px-10 font-mono text-[11px] text-slate-400">#{o.id}</td>
                      <td className="py-10 px-10 text-center">
                        <p className="font-black text-slate-900 text-base tracking-tighter">{o.materialType}</p>
                        <p className="text-[11px] text-slate-500 font-bold mt-1 uppercase tracking-tight">{o.quantity} Units Requested</p>
                      </td>
                      <td className="py-10 px-10 text-center">
                        <span className={`px-4 py-2 rounded-2xl text-[9px] font-black uppercase tracking-[0.1em] border-2 ${
                          o.status === 'Requested' ? 'bg-amber-50 text-amber-600 border-amber-200' : 
                          o.status === 'Approved' ? 'bg-blue-50 text-blue-600 border-blue-200 shadow-sm' : 
                          o.status === 'Rejected' ? 'bg-red-50 text-red-600 border-red-200' : 
                          o.status === 'Booked' ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' :
                          o.status === 'Pending' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 
                          'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}>
                          {o.status === 'Booked' ? 'ORDER BOOKED' : o.status}
                        </span>
                      </td>
                      <td className="py-10 px-10 text-right">
                        <div className="flex justify-end gap-4">
                          {isAdmin && o.status === 'Requested' && (
                            <>
                              <button onClick={() => approveOrder(o.id)} className="text-[10px] font-black text-emerald-600 hover:text-emerald-800 uppercase tracking-widest border-b-2 border-emerald-100 hover:border-emerald-600 pb-1 transition-all">Approve</button>
                              <button onClick={() => rejectOrder(o.id)} className="text-[10px] font-black text-red-600 hover:text-red-800 uppercase tracking-widest border-b-2 border-red-100 hover:border-red-600 pb-1 transition-all">Reject</button>
                            </>
                          )}
                          
                          {isManager && o.status === 'Approved' && (
                            <button onClick={() => completeBooking(o.id)} className="bg-blue-600 text-white text-[10px] font-black px-6 py-3 rounded-2xl shadow-xl hover:shadow-blue-300 transition-all uppercase tracking-widest">Book Now</button>
                          )}

                          {isManager && o.status === 'Booked' && (
                            <button onClick={() => markDelivered(o.id)} className="bg-emerald-600 text-white text-[10px] font-black px-6 py-3 rounded-2xl shadow-xl hover:shadow-emerald-300 transition-all uppercase tracking-widest">Receive</button>
                          )}
                          
                          {(o.status === 'Delivered' || o.status === 'Rejected') && (
                            <span className="text-[11px] text-slate-300 font-black italic uppercase tracking-[0.2em]">Archived</span>
                          )}
                          {o.status === 'Requested' && !isAdmin && (
                            <span className="text-[11px] text-amber-500 font-black uppercase tracking-tighter italic">Pending Admin...</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {vendorSpecificOrders.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-40 text-center">
                        <p className="text-slate-300 text-sm font-black uppercase tracking-[0.5em]">No Data Logs Available</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorOrders;
