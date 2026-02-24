
import React, { useState } from 'react';
import { User, UserRole, Material, VendorOrder, VendorAccount } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import StockTracking from './components/StockTracking';
import CreateEmployee from './components/CreateEmployee';
import CreateVendor from './components/CreateVendor';
import VendorOrders from './components/VendorOrders';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'inventory' | 'employees' | 'vendorAccounts' | 'vendorOrders'>('inventory');
  const [stockFilter, setStockFilter] = useState<'all' | 'raw' | 'products' | 'standard'>('all');
  
  // Mock Data Initialization
  const [materials, setMaterials] = useState<Material[]>([
    { id: 'M-101', name: 'Stainless Plate X', category: 'Plate', raw: 150, process: 20, length: 2400, height: 10, width: 1200, lastModified: '2023-10-25', minStock: 10 },
    { id: 'M-102', name: 'Galvanized Pipe A', category: 'Pipe', raw: 45, process: 30, diameter: 50, length: 6000, lastModified: '2023-11-02', minStock: 10 },
    { id: 'S-301', name: 'SKF Ball Bearing', category: 'Standard Item', quantity: 750, innerDiameter: 25, outerDiameter: 52, width: 15, lastModified: '2023-11-15', minStock: 50 },
  ]);
  
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [vendors, setVendors] = useState<VendorAccount[]>([
    { companyName: 'Global Steel Co.', vendorName: 'John Smith', email: 'john@globalsteel.com', mobile: '1234567890' },
    { companyName: 'Alloy World', vendorName: 'Jane Doe', email: 'jane@alloyworld.com', mobile: '0987654321' }
  ]);
  const [employees, setEmployees] = useState<User[]>([]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === UserRole.ADMIN) {
      setActiveTab('employees');
    } else {
      setActiveTab('inventory');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('inventory');
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        role={currentUser.role} 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        onLogout={handleLogout} 
        username={currentUser.username}
        materials={materials}
      />
      
      <main className="flex-1 p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 capitalize">
            {activeTab === 'inventory' ? 'Inventory Control' : activeTab.replace(/([A-Z])/g, ' $1').trim()}
          </h1>
          <p className="text-slate-500">Authorized Access: {currentUser.role}</p>
        </header>

        <div className="space-y-6">
          {activeTab === 'inventory' && (
            <>
              <Dashboard 
                materials={materials} 
                activeFilter={stockFilter} 
                onFilterChange={setStockFilter} 
                orders={orders}
                role={currentUser.role}
                username={currentUser.username}
                onTabChange={setActiveTab}
              />
              
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <StockTracking 
                  role={currentUser.role} 
                  materials={materials} 
                  setMaterials={setMaterials}
                  activeFilter={stockFilter}
                />
              </div>
            </>
          )}
          
          {activeTab === 'employees' && currentUser.role === UserRole.ADMIN && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <CreateEmployee employees={employees} setEmployees={setEmployees} />
            </div>
          )}
          
          {activeTab === 'vendorAccounts' && currentUser.role === UserRole.ADMIN && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <CreateVendor vendors={vendors} setVendors={setVendors} />
            </div>
          )}
          
          {activeTab === 'vendorOrders' && (currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.MANAGER) && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <VendorOrders 
                vendors={vendors} 
                orders={orders} 
                setOrders={setOrders} 
                role={currentUser.role} 
                username={currentUser.username} 
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
