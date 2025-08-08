export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  business?: BusinessInfo;
}

export type UserRole = 'wash_owner' | 'dealership_owner' | 'admin';

export interface BusinessInfo {
  id: string;
  businessName: string;
  cnpj: string;
  address: string;
  phone?: string;
  email?: string;
  isActive: boolean;
}

export interface WashBusiness extends BusinessInfo {
  openingTime: string;
  closingTime: string;
  workingDays: string[];
  maxSimultaneousServices: number;
  serviceBayCount: number;
  acceptsAppointments: boolean;
  autoConfirmAppointments: boolean;
  bufferTimeMinutes: number;
  bankAccount?: string;
  pixKey?: string;
}

export interface DealershipBusiness extends BusinessInfo {
  brand: string;
  authorizedDealerCode?: string;
  preferredWashBusinessId?: string;
  monthlyServiceLimit: number;
  creditLimit: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  // Dados pessoais
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  
  // Tipo de conta
  role: UserRole;
  
  // Dados do negócio
  businessName: string;
  cnpj: string;
  address: string;
  phone?: string;
  businessEmail?: string;
  
  // Específicos para lava rápido
  openingTime?: string;
  closingTime?: string;
  serviceBayCount?: number;
  
  // Específicos para concessionária
  brand?: string;
  authorizedDealerCode?: string;
}