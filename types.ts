
export enum UserRole {
  ADMIN = 'Admin',
  STOCK_MANAGER = 'Stock Manager',
  MANAGER = 'Manager',
  DESIGNER = 'Designer'
}

export interface User {
  username: string;
  email: string;
  role: UserRole;
  password?: string;
  mobile?: string;
}

export type MaterialCategory = 'Plate' | 'Pipe' | 'Standard Item';

export interface BaseMaterial {
  id: string;
  name: string;
  category: MaterialCategory;
  lastModified: string;
  minStock: number;
}

export interface ProductionMaterial extends BaseMaterial {
  category: 'Plate' | 'Pipe';
  raw: number;
  process: number;
}

export interface PlateMaterial extends ProductionMaterial {
  category: 'Plate';
  length: number;
  height: number;
  width: number;
}

export interface PipeMaterial extends ProductionMaterial {
  category: 'Pipe';
  diameter: number;
  length: number;
}

export interface StandardItemMaterial extends BaseMaterial {
  category: 'Standard Item';
  quantity: number; 
  innerDiameter: number;
  outerDiameter: number;
  width: number;
}

export type Material = PlateMaterial | PipeMaterial | StandardItemMaterial;

export interface VendorOrder {
  id: string;
  materialType: string;
  quantity: number;
  status: 'Requested' | 'Approved' | 'Rejected' | 'Pending' | 'Delivered' | 'Booked';
  vendorName: string;
  requestedBy: string;
}

export interface VendorAccount {
  companyName: string;
  vendorName: string;
  email: string;
  mobile: string;
}
