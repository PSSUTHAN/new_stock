
import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface CreateEmployeeProps {
  employees: User[];
  setEmployees: React.Dispatch<React.SetStateAction<User[]>>;
}

const CreateEmployee: React.FC<CreateEmployeeProps> = ({ employees, setEmployees }) => {
  const [form, setForm] = useState<Partial<User>>({ role: UserRole.STOCK_MANAGER });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) return alert('Fill all fields');
    setEmployees([...employees, form as User]);
    setForm({ role: UserRole.STOCK_MANAGER });
    alert('Employee created successfully');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <form onSubmit={handleCreate} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <input 
              className="w-full border p-2 rounded-lg"
              value={form.username || ''}
              onChange={e => setForm({...form, username: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
            <select 
              className="w-full border p-2 rounded-lg"
              value={form.role}
              onChange={e => setForm({...form, role: e.target.value as UserRole})}
            >
              <option value={UserRole.STOCK_MANAGER}>Stock Manager</option>
              <option value={UserRole.MANAGER}>Manager</option>
              <option value={UserRole.DESIGNER}>Designer</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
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
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Initial Password</label>
          <input 
            type="password"
            className="w-full border p-2 rounded-lg"
            value={form.password || ''}
            onChange={e => setForm({...form, password: e.target.value})}
          />
        </div>
        <button 
          type="submit"
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold shadow-lg hover:bg-indigo-700 transition-all"
        >
          Register Employee
        </button>
      </form>

      {employees.length > 0 && (
        <div className="mt-12">
          <h3 className="font-bold text-slate-800 mb-4">Existing Personnel</h3>
          <div className="bg-slate-50 rounded-lg overflow-hidden border">
            {employees.map((emp, i) => (
              <div key={i} className="flex justify-between items-center p-4 border-b last:border-0">
                <div>
                  <p className="font-semibold text-slate-900">{emp.username}</p>
                  <p className="text-xs text-slate-500">{emp.email}</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 bg-slate-200 rounded-full text-slate-600">
                  {emp.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateEmployee;
