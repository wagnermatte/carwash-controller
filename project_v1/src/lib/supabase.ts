import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables:');
  console.error('VITE_SUPABASE_URL:', supabaseUrl ? '✓ Set' : '✗ Missing');
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✓ Set' : '✗ Missing');
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

// Validate URL format
try {
  new URL(supabaseUrl);
} catch (error) {
  console.error('Invalid Supabase URL format:', supabaseUrl);
  console.error('Expected format: https://your-project-ref.supabase.co');
  throw new Error(`Invalid VITE_SUPABASE_URL format: "${supabaseUrl}". Please check your .env file.`);
}

console.log('Supabase Configuration:');
console.log('URL:', supabaseUrl);
console.log('Anon Key:', supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'Missing');

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'X-Client-Info': 'carwash-pro@1.0.0'
    }
  }
});

// Test connection on initialization
const testConnection = async () => {
  try {
    console.log('🔄 Testing Supabase connection...');
    
    // Skip connection test if using placeholder values
    if (supabaseUrl.includes('your-project-ref') || supabaseUrl.includes('placeholder')) {
      console.log('⚠️ Supabase connection skipped - using placeholder values');
      console.log('Please configure your real Supabase URL and anon key in the .env file');
      return false;
    }
    
    // Test basic connection
    const { data, error } = await supabase.from('users').select('count').limit(1);
    
    if (error) {
      console.warn('⚠️ Supabase connection failed (this is expected with placeholder values):', error.message);
      return false;
    }
    
    console.log('✅ Supabase connection successful');
    
    // Test auth service
    const { data: session } = await supabase.auth.getSession();
    console.log('🔐 Auth service:', session.session ? 'Active session' : 'No active session');
    
    return true;
  } catch (error) {
    console.warn('⚠️ Supabase connection error (this is expected with placeholder values):', error instanceof Error ? error.message : error);
    return false;
  }
};

// Run connection test
testConnection();

// Export types for better TypeScript support
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: 'wash_owner' | 'dealership_owner' | 'admin';
          active: boolean;
          last_login: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          role?: 'wash_owner' | 'dealership_owner' | 'admin';
          active?: boolean;
          last_login?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          role?: 'wash_owner' | 'dealership_owner' | 'admin';
          active?: boolean;
          last_login?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      wash_businesses: {
        Row: {
          id: string;
          owner_id: string;
          business_name: string;
          cnpj: string;
          address: string;
          phone: string | null;
          email: string | null;
          opening_time: string;
          closing_time: string;
          working_days: string[];
          max_simultaneous_services: number;
          service_bay_count: number;
          is_active: boolean;
          accepts_appointments: boolean;
          auto_confirm_appointments: boolean;
          buffer_time_minutes: number;
          bank_account: string | null;
          pix_key: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          business_name: string;
          cnpj: string;
          address: string;
          phone?: string | null;
          email?: string | null;
          opening_time?: string;
          closing_time?: string;
          working_days?: string[];
          max_simultaneous_services?: number;
          service_bay_count?: number;
          is_active?: boolean;
          accepts_appointments?: boolean;
          auto_confirm_appointments?: boolean;
          buffer_time_minutes?: number;
          bank_account?: string | null;
          pix_key?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          business_name?: string;
          cnpj?: string;
          address?: string;
          phone?: string | null;
          email?: string | null;
          opening_time?: string;
          closing_time?: string;
          working_days?: string[];
          max_simultaneous_services?: number;
          service_bay_count?: number;
          is_active?: boolean;
          accepts_appointments?: boolean;
          auto_confirm_appointments?: boolean;
          buffer_time_minutes?: number;
          bank_account?: string | null;
          pix_key?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      dealership_businesses: {
        Row: {
          id: string;
          owner_id: string;
          business_name: string;
          cnpj: string;
          address: string;
          phone: string | null;
          email: string | null;
          brand: string;
          authorized_dealer_code: string | null;
          is_active: boolean;
          preferred_wash_business_id: string | null;
          monthly_service_limit: number;
          credit_limit: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          business_name: string;
          cnpj: string;
          address: string;
          phone?: string | null;
          email?: string | null;
          brand: string;
          authorized_dealer_code?: string | null;
          is_active?: boolean;
          preferred_wash_business_id?: string | null;
          monthly_service_limit?: number;
          credit_limit?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          business_name?: string;
          cnpj?: string;
          address?: string;
          phone?: string | null;
          email?: string | null;
          brand?: string;
          authorized_dealer_code?: string | null;
          is_active?: boolean;
          preferred_wash_business_id?: string | null;
          monthly_service_limit?: number;
          credit_limit?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      services: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          price: number;
          duration: number;
          category: 'basic' | 'complete' | 'premium';
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          price?: number;
          duration?: number;
          category?: 'basic' | 'complete' | 'premium';
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          price?: number;
          duration?: number;
          category?: 'basic' | 'complete' | 'premium';
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      vehicles: {
        Row: {
          id: string;
          plate: string;
          model: string;
          brand: string;
          year: number;
          color: string;
          dealership_business_id: string;
          status: 'available' | 'in_service' | 'completed';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          plate: string;
          model: string;
          brand: string;
          year: number;
          color: string;
          dealership_business_id: string;
          status?: 'available' | 'in_service' | 'completed';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          plate?: string;
          model?: string;
          brand?: string;
          year?: number;
          color?: string;
          dealership_business_id?: string;
          status?: 'available' | 'in_service' | 'completed';
          created_at?: string;
          updated_at?: string;
        };
      };
      appointments: {
        Row: {
          id: string;
          vehicle_id: string;
          service_id: string;
          dealership_business_id: string;
          wash_business_id: string | null;
          scheduled_date: string;
          scheduled_time: string;
          status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
          estimated_duration: number;
          price: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          vehicle_id: string;
          service_id: string;
          dealership_business_id: string;
          wash_business_id?: string | null;
          scheduled_date: string;
          scheduled_time: string;
          status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
          estimated_duration?: number;
          price?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          vehicle_id?: string;
          service_id?: string;
          dealership_business_id?: string;
          wash_business_id?: string | null;
          scheduled_date?: string;
          scheduled_time?: string;
          status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
          estimated_duration?: number;
          price?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      service_orders: {
        Row: {
          id: string;
          order_number: string;
          appointment_id: string | null;
          vehicle_id: string;
          service_id: string;
          dealership_business_id: string;
          wash_business_id: string | null;
          completed_date: string;
          total_amount: number;
          status: 'generated' | 'sent' | 'paid';
          pdf_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number?: string;
          appointment_id?: string | null;
          vehicle_id: string;
          service_id: string;
          dealership_business_id: string;
          wash_business_id?: string | null;
          completed_date?: string;
          total_amount?: number;
          status?: 'generated' | 'sent' | 'paid';
          pdf_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          appointment_id?: string | null;
          vehicle_id?: string;
          service_id?: string;
          dealership_business_id?: string;
          wash_business_id?: string | null;
          completed_date?: string;
          total_amount?: number;
          status?: 'generated' | 'sent' | 'paid';
          pdf_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};