
import React, { useState } from 'react';
import { VendorAccount } from '../types';

interface CreateVendorProps {
  vendors: VendorAccount[];
  setVendors: React.Dispatch<React.SetStateAction<VendorAccount[]>>;
}

const CreateVendor: React.FC<CreateVendorProps> = ({ vendors, setVendors }) => {
  const [form, setForm] = useState<Partial<VendorAccount>>({});

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName || !form.vendorName || !form.email) return alert('Fill required fields');
    setVendors([...vendors, form as VendorAccount]);
    setForm({});
    alert('Vendor created');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <form onSubmit={handleCreate} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
            <input 
              className="w-full border p-2 rounded-lg"
              value={form.companyName || ''}
              onChange={e => setForm({...form, companyName: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Primary Contact Name</label>
            <input 
              className="w-full border p-2 rounded-lg"
              value={form.vendorName || ''}
              onChange={e => setForm({...form, vendorName: e.target.value})}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
            <input 
              type="email"
              className="w-full border p-2 rounded-lg"
              value={form.email || ''}
              onChange={e => setForm({...form, email: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mobile</label>
            <input 
              className="w-full border p-2 rounded-lg"
              value={form.mobile || ''}
              onChange={e => setForm({...form, mobile: e.target.value})}
            />
          </div>
        </div>
        <button 
          type="submit"
          className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold shadow-lg hover:bg-emerald-700 transition-all"
        >
          Add Vendor Partner
        </button>
      </form>

      <div className="mt-8 grid grid-cols-1 gap-4">
        {vendors.map((v, i) => (
          <div key={i} className="p-4 bg-emerald-50 border border-emerald-100 rounded-lg flex justify-between items-center">
            <div>
              <p className="font-bold text-emerald-900">{v.companyName}</p>
              <p className="text-sm text-emerald-700">{v.vendorName} • {v.email}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CreateVendor;
