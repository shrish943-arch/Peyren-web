export interface UserProfile {
  id: string;
  role: 'owner' | 'tenant';
  full_name: string;
  email: string;
  phone?: string | null;
  avatar_url?: string | null;
  phone_verified?: boolean | null;
  status?: string | null;
  deleted_at?: string | null;
  created_at?: string;
}

export interface Building {
  id: string;
  owner_id: string;
  name: string;
  rate_per_unit: number;
  building_code: string;
  address_line1: string;
  address_line2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  reading_deadline_day: number;
  created_at?: string;
}

export interface Floor {
  id: string;
  building_id: string;
  floor_number: number;
  created_at?: string;
}

export interface Flat {
  id: string;
  floor_id: string;
  flat_number: string;
  rent_amount: number;
  status: 'vacant' | 'occupied';
  created_at?: string;
}

export interface Tenant {
  id: string;
  auth_user_id: string;
  flat_id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  profession?: string | null;
  status: string;
  govt_id_url?: string | null;
  created_at?: string;
}

export interface Tenancy {
  id: string;
  tenant_id: string;
  flat_id: string;
  building_id: string;
  owner_id: string;
  move_in_date: string;
  move_out_date?: string | null;
  status: 'active' | 'ended';
  created_at?: string;
}

export interface JoinRequest {
  id: string;
  tenant_auth_id: string;
  building_id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  profession?: string | null;
  govt_id_url?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at?: string;
}

export interface ElectricityMeter {
  id: string;
  flat_id: string;
  tenancy_id?: string | null;
  reading_value: number;
  reading_photo_url?: string | null;
  reading_month: string;
  reading_type: 'initial' | 'monthly';
  reading_status: 'submitted' | 'missed' | 'corrected';
  submitted_by?: string | null;
  submitted_at: string;
}

export interface Bill {
  id: string;
  flat_id: string;
  tenant_id?: string | null;
  tenancy_id?: string | null;
  month: string;
  rent_amount: number;
  electricity_charge: number;
  total_amount: number;
  status: 'pending' | 'paid';
  payment_method?: string | null;
  is_locked: boolean;
  is_immutable: boolean;
  created_at?: string;
}