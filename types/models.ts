export type TradeType = 'plumbing' | 'hvac' | 'electrical' | 'handyman';

export type EstimateStatus = 'draft' | 'sent' | 'accepted' | 'declined' | 'expired';
export type JobStatus = 'scheduled' | 'en_route' | 'on_site' | 'completed' | 'cancelled';
export type InvoiceStatus = 'draft' | 'sent' | 'partially_paid' | 'paid' | 'overdue';
export type LineItemType = 'labor' | 'material';
export type PlanTier = 'free' | 'pro';

export interface Business {
  id: string;
  user_id: string;
  name: string;
  trade_types: TradeType[];
  phone: string;
  email: string;
  logo_url?: string | null;
  service_area?: string;
  tax_rate: number;
  default_labor_rate: number;
  default_markup_pct: number;
  brand_color: string;
  terms?: string;
  payment_methods_note?: string;
  currency: string;
  invoice_next_number: number;
  estimate_next_number: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface Customer {
  id: string;
  business_id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface LineItem {
  id: string;
  description: string;
  type: LineItemType;
  qty: number;
  unit_cost: number;
  markup_pct: number;
  taxable: boolean;
  sort_order: number;
}

export interface Estimate {
  id: string;
  business_id: string;
  customer_id?: string | null;
  number: string;
  title: string;
  status: EstimateStatus;
  line_items: LineItem[];
  notes?: string;
  deposit_amount?: number | null;
  deposit_pct?: number | null;
  valid_until?: string | null;
  photo_urls: string[];
  created_at: string;
  updated_at: string;
  sent_at?: string | null;
  accepted_at?: string | null;
}

export interface EstimateTemplate {
  id: string;
  business_id: string;
  name: string;
  trade_type?: TradeType;
  line_items: Omit<LineItem, 'id'>[];
  notes?: string;
  created_at: string;
}

export interface JobChecklistItem {
  id: string;
  label: string;
  done: boolean;
  sort_order: number;
}

export interface JobPart {
  id: string;
  description: string;
  qty: number;
  cost?: number;
}

export interface Job {
  id: string;
  business_id: string;
  customer_id?: string | null;
  estimate_id?: string | null;
  title: string;
  address?: string;
  status: JobStatus;
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  duration_minutes?: number;
  assigned_to?: string;
  notes?: string;
  travel_notes?: string;
  checklist: JobChecklistItem[];
  parts_used: JobPart[];
  before_photos: string[];
  after_photos: string[];
  created_at: string;
  updated_at: string;
  completed_at?: string | null;
}

export interface Invoice {
  id: string;
  business_id: string;
  customer_id?: string | null;
  job_id?: string | null;
  estimate_id?: string | null;
  number: string;
  status: InvoiceStatus;
  line_items: LineItem[];
  discount_amount: number;
  deposit_applied: number;
  tax_rate: number;
  notes?: string;
  stripe_payment_url?: string | null;
  due_date?: string | null;
  created_at: string;
  updated_at: string;
  sent_at?: string | null;
  paid_at?: string | null;
}

export interface Payment {
  id: string;
  business_id: string;
  invoice_id: string;
  customer_id?: string | null;
  amount: number;
  method: 'stripe' | 'cash' | 'check' | 'zelle' | 'other';
  note?: string;
  paid_at: string;
  created_at: string;
}

export interface MediaAsset {
  id: string;
  business_id: string;
  parent_type: 'customer' | 'estimate' | 'job' | 'invoice';
  parent_id: string;
  uri: string;
  caption?: string;
  created_at: string;
}

export interface Subscription {
  id: string;
  business_id: string;
  plan: PlanTier;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  current_period_end?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityItem {
  id: string;
  business_id: string;
  type: string;
  title: string;
  body?: string;
  created_at: string;
  read: boolean;
}

export interface AppUser {
  id: string;
  email: string;
  password_hash?: string;
}

export interface AppState {
  version: number;
  session: { user_id: string; email: string } | null;
  profile: Profile | null;
  business: Business | null;
  customers: Customer[];
  estimates: Estimate[];
  jobs: Job[];
  invoices: Invoice[];
  payments: Payment[];
  templates: EstimateTemplate[];
  media: MediaAsset[];
  subscription: Subscription | null;
  activity: ActivityItem[];
  draft_estimate?: Partial<Estimate> | null;
}
