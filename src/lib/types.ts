export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: 'owner' | 'tenant';
  avatar_url?: string | null;
  phone?: string | null;
  phone_verified?: boolean | null;
  created_at?: string;
}

export interface Building {
  id: string;
  owner_id: string;
  name: string;
  address: string;
  created_at?: string;
}

export interface Floor {
  id: string;
  building_id: string;
  name: string;
  created_at?: string;
}

export interface Flat {
  id: string;
  floor_id: string;
  flat_number: string;
  status: 'vacant' | 'occupied';
  rent_amount: number;
  created_at?: string;
}

export interface Bill {
  id: string;
  flat_id: string;
  month: string;
  total_amount: number;
  status: 'paid' | 'pending' | 'overdue';
  created_at?: string;
}

export interface JoinRequest {
  id: string;
  building_id: string;
  tenant_id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at?: string;
}