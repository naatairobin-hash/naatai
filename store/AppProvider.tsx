import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  ActivityItem,
  AppState,
  Business,
  Customer,
  Estimate,
  EstimateTemplate,
  Invoice,
  Job,
  JobChecklistItem,
  JobPart,
  LineItem,
  Payment,
  PlanTier,
  Subscription,
  TradeType,
} from '@/types/models';
import { createDemoState, createEmptyState } from '@/store/demo-data';
import { uid, nowIso } from '@/lib/id';
import { calcTotals, nextDocNumber, roundMoney } from '@/lib/money';

const STORAGE_KEY = 'jobforge_v1_state';
const FREE_ACTIVE_JOBS_LIMIT = 5;

type AppContextValue = {
  ready: boolean;
  state: AppState;
  isDemo: boolean;
  isPro: boolean;
  activeJobsThisMonth: number;
  canCreateJob: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  loadDemo: () => Promise<void>;
  completeOnboarding: (input: OnboardingInput) => Promise<void>;
  updateBusiness: (patch: Partial<Business>) => Promise<void>;
  // Customers
  upsertCustomer: (input: Partial<Customer> & { name: string }) => Promise<Customer>;
  deleteCustomer: (id: string) => Promise<void>;
  // Estimates
  upsertEstimate: (input: Partial<Estimate> & { title: string }) => Promise<Estimate>;
  deleteEstimate: (id: string) => Promise<void>;
  duplicateEstimate: (id: string) => Promise<Estimate>;
  setEstimateStatus: (id: string, status: Estimate['status']) => Promise<void>;
  convertEstimateToJob: (estimateId: string, when?: string) => Promise<Job>;
  saveDraftEstimate: (draft: Partial<Estimate> | null) => Promise<void>;
  // Templates
  upsertTemplate: (input: Partial<EstimateTemplate> & { name: string }) => Promise<EstimateTemplate>;
  deleteTemplate: (id: string) => Promise<void>;
  applyTemplateToEstimate: (templateId: string, estimateId: string) => Promise<Estimate>;
  // Jobs
  upsertJob: (input: Partial<Job> & { title: string }) => Promise<Job>;
  deleteJob: (id: string) => Promise<void>;
  setJobStatus: (id: string, status: Job['status']) => Promise<void>;
  // Invoices
  createInvoiceFromJob: (jobId: string) => Promise<Invoice>;
  createInvoiceFromEstimate: (estimateId: string) => Promise<Invoice>;
  upsertInvoice: (input: Partial<Invoice> & { number?: string }) => Promise<Invoice>;
  setInvoiceStatus: (id: string, status: Invoice['status']) => Promise<void>;
  markInvoicePaid: (
    id: string,
    method: Payment['method'],
    amount?: number,
    note?: string
  ) => Promise<void>;
  createStripePaymentLink: (invoiceId: string) => Promise<string>;
  // Subscription
  upgradeToPro: () => Promise<void>;
  setPlan: (plan: PlanTier) => Promise<void>;
  // Activity
  markActivityRead: (id: string) => Promise<void>;
  // Media helpers
  attachPhoto: (
    parentType: 'estimate' | 'job',
    parentId: string,
    uri: string,
    kind?: 'before' | 'after' | 'general'
  ) => Promise<void>;
};

export type OnboardingInput = {
  name: string;
  trade_types: TradeType[];
  phone: string;
  service_area?: string;
  tax_rate: number;
  default_labor_rate: number;
  default_markup_pct: number;
};

const AppContext = createContext<AppContextValue | null>(null);

async function persist(state: AppState) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function pushActivity(
  state: AppState,
  type: string,
  title: string,
  body?: string
): ActivityItem[] {
  if (!state.business) return state.activity;
  return [
    {
      id: uid('act'),
      business_id: state.business.id,
      type,
      title,
      body,
      created_at: nowIso(),
      read: false,
    },
    ...state.activity,
  ].slice(0, 50);
}

function countActiveJobsThisMonth(jobs: Job[]): number {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  return jobs.filter((j) => {
    if (j.status === 'cancelled') return false;
    const created = new Date(j.created_at);
    return created >= start;
  }).length;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<AppState>(createEmptyState());

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setState(JSON.parse(raw) as AppState);
        }
      } catch {
        // ignore corrupt storage
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const commit = useCallback(async (next: AppState) => {
    setState(next);
    await persist(next);
  }, []);

  const isDemo = state.session?.email?.endsWith('.demo') ?? false;
  const isPro = state.subscription?.plan === 'pro' && state.subscription.status === 'active';
  const activeJobsThisMonth = countActiveJobsThisMonth(state.jobs);
  const canCreateJob = isPro || activeJobsThisMonth < FREE_ACTIVE_JOBS_LIMIT;

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!password || password.length < 4) {
        throw new Error('Password must be at least 4 characters.');
      }
      const normalized = email.trim().toLowerCase();
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const existing = JSON.parse(raw) as AppState;
        const existingEmail = existing.profile?.email?.toLowerCase();
        if (existingEmail === normalized) {
          await commit({
            ...existing,
            session: {
              user_id: existing.profile!.id,
              email: normalized,
            },
          });
          return;
        }
      }
      // Fresh local account shell — onboarding if no business
      const userId = uid('user');
      const next: AppState = {
        ...createEmptyState(),
        session: { user_id: userId, email: normalized },
        profile: {
          id: userId,
          email: normalized,
          full_name: normalized.split('@')[0],
          created_at: nowIso(),
        },
        subscription: null,
      };
      await commit(next);
    },
    [commit]
  );

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (!password || password.length < 4) {
        throw new Error('Password must be at least 4 characters.');
      }
      const userId = uid('user');
      const next: AppState = {
        ...createEmptyState(),
        session: { user_id: userId, email: email.trim().toLowerCase() },
        profile: {
          id: userId,
          email: email.trim().toLowerCase(),
          full_name: fullName.trim() || email.split('@')[0],
          created_at: nowIso(),
        },
      };
      await commit(next);
    },
    [commit]
  );

  const signOut = useCallback(async () => {
    // Keep data for same email re-login; clear session only
    await commit({ ...state, session: null });
  }, [commit, state]);

  const loadDemo = useCallback(async () => {
    await commit(createDemoState());
  }, [commit]);

  const completeOnboarding = useCallback(
    async (input: OnboardingInput) => {
      if (!state.session || !state.profile) throw new Error('Not signed in');
      const businessId = uid('biz');
      const business: Business = {
        id: businessId,
        user_id: state.session.user_id,
        name: input.name.trim(),
        trade_types: input.trade_types,
        phone: input.phone.trim(),
        email: state.profile.email,
        service_area: input.service_area?.trim() || '',
        tax_rate: input.tax_rate,
        default_labor_rate: input.default_labor_rate,
        default_markup_pct: input.default_markup_pct,
        brand_color: '#0E3A4D',
        terms: 'Payment due upon completion. Estimates valid for 30 days.',
        payment_methods_note: 'Card, cash, check, Zelle accepted.',
        currency: 'USD',
        invoice_next_number: 1001,
        estimate_next_number: 1001,
        onboarding_completed: true,
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      const subscription: Subscription = {
        id: uid('sub'),
        business_id: businessId,
        plan: 'free',
        status: 'active',
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      await commit({
        ...state,
        business,
        subscription,
        activity: pushActivity(
          { ...state, business },
          'welcome',
          'Welcome to JobForge',
          'Create your first customer and estimate.'
        ),
      });
    },
    [commit, state]
  );

  const updateBusiness = useCallback(
    async (patch: Partial<Business>) => {
      if (!state.business) return;
      await commit({
        ...state,
        business: { ...state.business, ...patch, updated_at: nowIso() },
      });
    },
    [commit, state]
  );

  const upsertCustomer = useCallback(
    async (input: Partial<Customer> & { name: string }) => {
      if (!state.business) throw new Error('No business');
      const existing = input.id ? state.customers.find((c) => c.id === input.id) : null;
      const customer: Customer = existing
        ? {
            ...existing,
            ...input,
            name: input.name.trim(),
            tags: input.tags ?? existing.tags,
            updated_at: nowIso(),
          }
        : {
            id: uid('cust'),
            business_id: state.business.id,
            name: input.name.trim(),
            phone: input.phone || '',
            email: input.email || '',
            address: input.address || '',
            notes: input.notes || '',
            tags: input.tags || [],
            created_at: nowIso(),
            updated_at: nowIso(),
          };
      const customers = existing
        ? state.customers.map((c) => (c.id === customer.id ? customer : c))
        : [customer, ...state.customers];
      await commit({ ...state, customers });
      return customer;
    },
    [commit, state]
  );

  const deleteCustomer = useCallback(
    async (id: string) => {
      await commit({
        ...state,
        customers: state.customers.filter((c) => c.id !== id),
      });
    },
    [commit, state]
  );

  const upsertEstimate = useCallback(
    async (input: Partial<Estimate> & { title: string }) => {
      if (!state.business) throw new Error('No business');
      const existing = input.id ? state.estimates.find((e) => e.id === input.id) : null;
      let business = state.business;
      let number = existing?.number;
      if (!existing) {
        number = nextDocNumber('EST', business.estimate_next_number);
        business = {
          ...business,
          estimate_next_number: business.estimate_next_number + 1,
          updated_at: nowIso(),
        };
      }
      const estimate: Estimate = existing
        ? {
            ...existing,
            ...input,
            title: input.title.trim(),
            line_items: input.line_items ?? existing.line_items,
            photo_urls: input.photo_urls ?? existing.photo_urls,
            updated_at: nowIso(),
          }
        : {
            id: uid('est'),
            business_id: business.id,
            customer_id: input.customer_id ?? null,
            number: number!,
            title: input.title.trim(),
            status: input.status || 'draft',
            line_items: input.line_items || [],
            notes: input.notes || '',
            deposit_amount: input.deposit_amount ?? null,
            deposit_pct: input.deposit_pct ?? null,
            valid_until: input.valid_until ?? null,
            photo_urls: input.photo_urls || [],
            created_at: nowIso(),
            updated_at: nowIso(),
          };
      const estimates = existing
        ? state.estimates.map((e) => (e.id === estimate.id ? estimate : e))
        : [estimate, ...state.estimates];
      await commit({ ...state, business, estimates, draft_estimate: null });
      return estimate;
    },
    [commit, state]
  );

  const deleteEstimate = useCallback(
    async (id: string) => {
      await commit({
        ...state,
        estimates: state.estimates.filter((e) => e.id !== id),
      });
    },
    [commit, state]
  );

  const duplicateEstimate = useCallback(
    async (id: string) => {
      const source = state.estimates.find((e) => e.id === id);
      if (!source || !state.business) throw new Error('Estimate not found');
      return upsertEstimate({
        title: `${source.title} (Copy)`,
        customer_id: source.customer_id,
        line_items: source.line_items.map((li) => ({ ...li, id: uid('li') })),
        notes: source.notes,
        deposit_amount: source.deposit_amount,
        status: 'draft',
        photo_urls: [],
      });
    },
    [state, upsertEstimate]
  );

  const setEstimateStatus = useCallback(
    async (id: string, status: Estimate['status']) => {
      const estimates = state.estimates.map((e) => {
        if (e.id !== id) return e;
        return {
          ...e,
          status,
          updated_at: nowIso(),
          sent_at: status === 'sent' ? nowIso() : e.sent_at,
          accepted_at: status === 'accepted' ? nowIso() : e.accepted_at,
        };
      });
      const est = estimates.find((e) => e.id === id);
      let activity = state.activity;
      if (est && status === 'accepted') {
        activity = pushActivity(state, 'estimate_accepted', 'Estimate accepted', est.number);
      }
      await commit({ ...state, estimates, activity });
    },
    [commit, state]
  );

  const upsertJob = useCallback(
    async (input: Partial<Job> & { title: string }) => {
      if (!state.business) throw new Error('No business');
      const existing = input.id ? state.jobs.find((j) => j.id === input.id) : null;
      if (!existing && !canCreateJob) {
        throw new Error('FREE_LIMIT');
      }
      const job: Job = existing
        ? {
            ...existing,
            ...input,
            title: input.title.trim(),
            checklist: input.checklist ?? existing.checklist,
            parts_used: input.parts_used ?? existing.parts_used,
            before_photos: input.before_photos ?? existing.before_photos,
            after_photos: input.after_photos ?? existing.after_photos,
            updated_at: nowIso(),
            completed_at:
              input.status === 'completed'
                ? existing.completed_at || nowIso()
                : input.status
                  ? null
                  : existing.completed_at,
          }
        : {
            id: uid('job'),
            business_id: state.business.id,
            customer_id: input.customer_id ?? null,
            estimate_id: input.estimate_id ?? null,
            title: input.title.trim(),
            address: input.address || '',
            status: input.status || 'scheduled',
            scheduled_start: input.scheduled_start ?? null,
            scheduled_end: input.scheduled_end ?? null,
            duration_minutes: input.duration_minutes ?? 60,
            assigned_to: input.assigned_to || state.profile?.full_name || 'Me',
            notes: input.notes || '',
            travel_notes: input.travel_notes || '',
            checklist: input.checklist || [
              { id: uid('ck'), label: 'Arrive on site', done: false, sort_order: 0 },
              { id: uid('ck'), label: 'Complete work', done: false, sort_order: 1 },
              { id: uid('ck'), label: 'Cleanup & photos', done: false, sort_order: 2 },
            ],
            parts_used: input.parts_used || [],
            before_photos: input.before_photos || [],
            after_photos: input.after_photos || [],
            created_at: nowIso(),
            updated_at: nowIso(),
          };
      const jobs = existing
        ? state.jobs.map((j) => (j.id === job.id ? job : j))
        : [job, ...state.jobs];
      await commit({ ...state, jobs });
      if (job.scheduled_start && job.status === 'scheduled') {
        try {
          const { scheduleJobReminder } = await import('@/lib/notifications');
          await scheduleJobReminder({
            jobId: job.id,
            title: job.title,
            when: new Date(job.scheduled_start),
          });
        } catch {
          // Permissions / web — ignore
        }
      }
      return job;
    },
    [canCreateJob, commit, state]
  );

  const convertEstimateToJob = useCallback(
    async (estimateId: string, when?: string) => {
      const est = state.estimates.find((e) => e.id === estimateId);
      if (!est) throw new Error('Estimate not found');
      const customer = state.customers.find((c) => c.id === est.customer_id);
      const start = when ? new Date(when) : new Date(Date.now() + 24 * 60 * 60 * 1000);
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
      const job = await upsertJob({
        title: est.title,
        customer_id: est.customer_id,
        estimate_id: est.id,
        address: customer?.address || '',
        status: 'scheduled',
        scheduled_start: start.toISOString(),
        scheduled_end: end.toISOString(),
        duration_minutes: 120,
        notes: est.notes,
      });
      await setEstimateStatus(estimateId, 'accepted');
      return job;
    },
    [setEstimateStatus, state.customers, state.estimates, upsertJob]
  );

  const saveDraftEstimate = useCallback(
    async (draft: Partial<Estimate> | null) => {
      await commit({ ...state, draft_estimate: draft });
    },
    [commit, state]
  );

  const upsertTemplate = useCallback(
    async (input: Partial<EstimateTemplate> & { name: string }) => {
      if (!state.business) throw new Error('No business');
      const existing = input.id ? state.templates.find((t) => t.id === input.id) : null;
      const template: EstimateTemplate = existing
        ? { ...existing, ...input, name: input.name.trim() }
        : {
            id: uid('tpl'),
            business_id: state.business.id,
            name: input.name.trim(),
            trade_type: input.trade_type,
            line_items: input.line_items || [],
            notes: input.notes || '',
            created_at: nowIso(),
          };
      const templates = existing
        ? state.templates.map((t) => (t.id === template.id ? template : t))
        : [template, ...state.templates];
      await commit({ ...state, templates });
      return template;
    },
    [commit, state]
  );

  const deleteTemplate = useCallback(
    async (id: string) => {
      await commit({
        ...state,
        templates: state.templates.filter((t) => t.id !== id),
      });
    },
    [commit, state]
  );

  const applyTemplateToEstimate = useCallback(
    async (templateId: string, estimateId: string) => {
      const tpl = state.templates.find((t) => t.id === templateId);
      const est = state.estimates.find((e) => e.id === estimateId);
      if (!tpl || !est) throw new Error('Not found');
      return upsertEstimate({
        ...est,
        title: est.title || tpl.name,
        line_items: tpl.line_items.map((li, idx) => ({
          ...li,
          id: uid('li'),
          sort_order: idx,
        })) as LineItem[],
        notes: tpl.notes || est.notes,
      });
    },
    [state.estimates, state.templates, upsertEstimate]
  );

  const deleteJob = useCallback(
    async (id: string) => {
      await commit({ ...state, jobs: state.jobs.filter((j) => j.id !== id) });
    },
    [commit, state]
  );

  const setJobStatus = useCallback(
    async (id: string, status: Job['status']) => {
      const jobs = state.jobs.map((j) =>
        j.id === id
          ? {
              ...j,
              status,
              updated_at: nowIso(),
              completed_at: status === 'completed' ? nowIso() : j.completed_at,
            }
          : j
      );
      await commit({ ...state, jobs });
    },
    [commit, state]
  );

  const buildInvoiceFromLines = useCallback(
    async (opts: {
      customer_id?: string | null;
      job_id?: string | null;
      estimate_id?: string | null;
      line_items: LineItem[];
      notes?: string;
      deposit_applied?: number;
    }) => {
      if (!state.business) throw new Error('No business');
      const number = nextDocNumber('INV', state.business.invoice_next_number);
      const invoice: Invoice = {
        id: uid('inv'),
        business_id: state.business.id,
        customer_id: opts.customer_id ?? null,
        job_id: opts.job_id ?? null,
        estimate_id: opts.estimate_id ?? null,
        number,
        status: 'draft',
        line_items: opts.line_items,
        discount_amount: 0,
        deposit_applied: opts.deposit_applied || 0,
        tax_rate: state.business.tax_rate,
        notes: opts.notes || '',
        due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      await commit({
        ...state,
        business: {
          ...state.business,
          invoice_next_number: state.business.invoice_next_number + 1,
          updated_at: nowIso(),
        },
        invoices: [invoice, ...state.invoices],
      });
      return invoice;
    },
    [commit, state]
  );

  const createInvoiceFromJob = useCallback(
    async (jobId: string) => {
      const job = state.jobs.find((j) => j.id === jobId);
      if (!job) throw new Error('Job not found');
      const est = job.estimate_id
        ? state.estimates.find((e) => e.id === job.estimate_id)
        : null;
      const line_items: LineItem[] =
        est?.line_items.map((li) => ({ ...li, id: uid('li') })) ||
        [
          {
            id: uid('li'),
            description: job.title,
            type: 'labor',
            qty: (job.duration_minutes || 60) / 60,
            unit_cost: state.business?.default_labor_rate || 95,
            markup_pct: 0,
            taxable: false,
            sort_order: 0,
          },
        ];
      return buildInvoiceFromLines({
        customer_id: job.customer_id,
        job_id: job.id,
        estimate_id: job.estimate_id,
        line_items,
        notes: job.notes,
        deposit_applied: est?.deposit_amount || 0,
      });
    },
    [buildInvoiceFromLines, state]
  );

  const createInvoiceFromEstimate = useCallback(
    async (estimateId: string) => {
      const est = state.estimates.find((e) => e.id === estimateId);
      if (!est) throw new Error('Estimate not found');
      return buildInvoiceFromLines({
        customer_id: est.customer_id,
        estimate_id: est.id,
        line_items: est.line_items.map((li) => ({ ...li, id: uid('li') })),
        notes: est.notes,
        deposit_applied: est.deposit_amount || 0,
      });
    },
    [buildInvoiceFromLines, state.estimates]
  );

  const upsertInvoice = useCallback(
    async (input: Partial<Invoice> & { number?: string }) => {
      if (!input.id) throw new Error('Invoice id required for update');
      const invoices = state.invoices.map((inv) =>
        inv.id === input.id ? { ...inv, ...input, updated_at: nowIso() } : inv
      );
      await commit({ ...state, invoices });
      return invoices.find((i) => i.id === input.id)!;
    },
    [commit, state]
  );

  const setInvoiceStatus = useCallback(
    async (id: string, status: Invoice['status']) => {
      const invoices = state.invoices.map((inv) =>
        inv.id === id
          ? {
              ...inv,
              status,
              updated_at: nowIso(),
              sent_at: status === 'sent' ? nowIso() : inv.sent_at,
              paid_at: status === 'paid' ? nowIso() : inv.paid_at,
            }
          : inv
      );
      await commit({ ...state, invoices });
    },
    [commit, state]
  );

  const markInvoicePaid = useCallback(
    async (id: string, method: Payment['method'], amount?: number, note?: string) => {
      const inv = state.invoices.find((i) => i.id === id);
      if (!inv || !state.business) throw new Error('Invoice not found');
      const totals = calcTotals(
        inv.line_items,
        inv.tax_rate,
        inv.discount_amount,
        inv.deposit_applied
      );
      const payAmount = roundMoney(amount ?? totals.balanceDue);
      const payment: Payment = {
        id: uid('pay'),
        business_id: state.business.id,
        invoice_id: inv.id,
        customer_id: inv.customer_id,
        amount: payAmount,
        method,
        note,
        paid_at: nowIso(),
        created_at: nowIso(),
      };
      const invoices = state.invoices.map((i) =>
        i.id === id
          ? { ...i, status: 'paid' as const, paid_at: nowIso(), updated_at: nowIso() }
          : i
      );
      await commit({
        ...state,
        invoices,
        payments: [payment, ...state.payments],
        activity: pushActivity(state, 'invoice_paid', 'Invoice paid', inv.number),
      });
    },
    [commit, state]
  );

  const createStripePaymentLink = useCallback(
    async (invoiceId: string) => {
      const inv = state.invoices.find((i) => i.id === invoiceId);
      if (!inv || !state.business) throw new Error('Invoice not found');
      const totals = calcTotals(
        inv.line_items,
        inv.tax_rate,
        inv.discount_amount,
        inv.deposit_applied
      );
      // Demo / local: generate a deterministic fake Checkout URL.
      // When Stripe is configured, swap for Edge Function call.
      const stripeKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
      const url =
        stripeKey && !stripeKey.includes('your_')
          ? `https://buy.stripe.com/test_jobforge_${inv.number.toLowerCase()}`
          : `https://pay.jobforge.app/demo/${inv.id}?amount=${totals.balanceDue}&invoice=${inv.number}`;

      const invoices = state.invoices.map((i) =>
        i.id === invoiceId
          ? {
              ...i,
              stripe_payment_url: url,
              status: i.status === 'draft' ? ('sent' as const) : i.status,
              sent_at: i.sent_at || nowIso(),
              updated_at: nowIso(),
            }
          : i
      );
      await commit({ ...state, invoices });
      return url;
    },
    [commit, state]
  );

  const upgradeToPro = useCallback(async () => {
    if (!state.business) return;
    const subscription: Subscription = {
      id: state.subscription?.id || uid('sub'),
      business_id: state.business.id,
      plan: 'pro',
      status: 'active',
      stripe_customer_id: 'cus_demo_pro',
      stripe_subscription_id: 'sub_demo_pro',
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: state.subscription?.created_at || nowIso(),
      updated_at: nowIso(),
    };
    await commit({
      ...state,
      subscription,
      activity: pushActivity(state, 'upgrade', 'Upgraded to Pro', '$39/month'),
    });
  }, [commit, state]);

  const setPlan = useCallback(
    async (plan: PlanTier) => {
      if (!state.business || !state.subscription) return;
      await commit({
        ...state,
        subscription: {
          ...state.subscription,
          plan,
          updated_at: nowIso(),
          status: 'active',
        },
      });
    },
    [commit, state]
  );

  const markActivityRead = useCallback(
    async (id: string) => {
      await commit({
        ...state,
        activity: state.activity.map((a) => (a.id === id ? { ...a, read: true } : a)),
      });
    },
    [commit, state]
  );

  const attachPhoto = useCallback(
    async (
      parentType: 'estimate' | 'job',
      parentId: string,
      uri: string,
      kind: 'before' | 'after' | 'general' = 'general'
    ) => {
      if (parentType === 'estimate') {
        const estimates = state.estimates.map((e) =>
          e.id === parentId
            ? { ...e, photo_urls: [...e.photo_urls, uri], updated_at: nowIso() }
            : e
        );
        await commit({ ...state, estimates });
        return;
      }
      const jobs = state.jobs.map((j) => {
        if (j.id !== parentId) return j;
        if (kind === 'before') {
          return { ...j, before_photos: [...j.before_photos, uri], updated_at: nowIso() };
        }
        if (kind === 'after') {
          return { ...j, after_photos: [...j.after_photos, uri], updated_at: nowIso() };
        }
        return { ...j, before_photos: [...j.before_photos, uri], updated_at: nowIso() };
      });
      await commit({ ...state, jobs });
    },
    [commit, state]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      state,
      isDemo,
      isPro,
      activeJobsThisMonth,
      canCreateJob,
      signIn,
      signUp,
      signOut,
      loadDemo,
      completeOnboarding,
      updateBusiness,
      upsertCustomer,
      deleteCustomer,
      upsertEstimate,
      deleteEstimate,
      duplicateEstimate,
      setEstimateStatus,
      convertEstimateToJob,
      saveDraftEstimate,
      upsertTemplate,
      deleteTemplate,
      applyTemplateToEstimate,
      upsertJob,
      deleteJob,
      setJobStatus,
      createInvoiceFromJob,
      createInvoiceFromEstimate,
      upsertInvoice,
      setInvoiceStatus,
      markInvoicePaid,
      createStripePaymentLink,
      upgradeToPro,
      setPlan,
      markActivityRead,
      attachPhoto,
    }),
    [
      ready,
      state,
      isDemo,
      isPro,
      activeJobsThisMonth,
      canCreateJob,
      signIn,
      signUp,
      signOut,
      loadDemo,
      completeOnboarding,
      updateBusiness,
      upsertCustomer,
      deleteCustomer,
      upsertEstimate,
      deleteEstimate,
      duplicateEstimate,
      setEstimateStatus,
      convertEstimateToJob,
      saveDraftEstimate,
      upsertTemplate,
      deleteTemplate,
      applyTemplateToEstimate,
      upsertJob,
      deleteJob,
      setJobStatus,
      createInvoiceFromJob,
      createInvoiceFromEstimate,
      upsertInvoice,
      setInvoiceStatus,
      markInvoicePaid,
      createStripePaymentLink,
      upgradeToPro,
      setPlan,
      markActivityRead,
      attachPhoto,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function useCustomer(id?: string | null) {
  const { state } = useApp();
  return state.customers.find((c) => c.id === id);
}

export type { JobChecklistItem, JobPart, LineItem };
