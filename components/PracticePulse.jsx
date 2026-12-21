'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import {
  LayoutDashboard,
  Grid3X3,
  Kanban,
  Users,
  Settings,
  Plus,
  X,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  Upload,
  Download,
  Edit3,
  Menu,
  Receipt,
  Trash2,
  Archive,
  FilterX,
  Building2,
  RefreshCw,
} from 'lucide-react';

// --- Constants ---
const TODAY = new Date().toISOString().slice(0, 10);
const TODAY_DISPLAY = new Date().toLocaleDateString('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const TEAM_MEMBERS = [
  { id: 'u1', name: 'User 1', role: 'Partner', initials: 'AT', color: 'bg-indigo-600 text-white' },
  { id: 'u2', name: 'User 2', role: 'Senior Accountant', initials: 'SP', color: 'bg-purple-600 text-white' },
  { id: 'u3', name: 'User 3', role: 'Semi-Senior', initials: 'LE', color: 'bg-sky-600 text-white' },
  { id: 'u4', name: 'User 4', role: 'VAT & Payroll', initials: 'CD', color: 'bg-emerald-600 text-white' },
];

const STATUSES = [
  { id: 'not_started', label: 'Not Started', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200', dotClass: 'bg-slate-400', headerBorder: 'border-t-slate-400' },
  { id: 'chase_client', label: 'Chase Client', badgeClass: 'bg-orange-50 text-orange-700 border-orange-200', dotClass: 'bg-orange-500', headerBorder: 'border-t-orange-500' },
  { id: 'waiting_on_client', label: 'Waiting on Client', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200', dotClass: 'bg-amber-500', headerBorder: 'border-t-amber-500' },
  { id: 'in_progress', label: 'In Progress', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200', dotClass: 'bg-indigo-500', headerBorder: 'border-t-indigo-500' },
  { id: 'in_review', label: 'In Review', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200', dotClass: 'bg-purple-500', headerBorder: 'border-t-purple-500' },
  { id: 'waiting_approval', label: 'Waiting Approval', badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200', dotClass: 'bg-cyan-500', headerBorder: 'border-t-cyan-500' },
  { id: 'filed', label: 'Filed', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200', dotClass: 'bg-emerald-500', headerBorder: 'border-t-emerald-500' },
];

const AML_STATUSES = [
  { id: 'verified', label: 'Verified', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'due_soon', label: 'Due Soon', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' },
  { id: 'expired', label: 'Expired', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' },
  { id: 'pending', label: 'Pending', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
];

const INVOICE_STATUSES = [
  { id: 'draft', label: 'Draft', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
  { id: 'raised', label: 'Raised', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'part_paid', label: 'Part Paid', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' },
  { id: 'paid', label: 'Paid', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'overdue', label: 'Overdue', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' },
  { id: 'credited', label: 'Credited / Void', badgeClass: 'bg-slate-200 text-slate-600 border-slate-300 line-through' },
  { id: 'credit_note', label: 'Credit Note', badgeClass: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200' },
];

const PAYMENT_METHODS = [
  { id: 'bacs', label: 'BACS' },
  { id: 'direct_debit', label: 'Direct Debit' },
  { id: 'card', label: 'Card' },
  { id: 'standing_order', label: 'Standing Order' },
];

const SERVICES = [
  { id: 'accounts', label: 'Accounts & CT600', short: 'Accounts', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'cs01', label: 'Confirmation Statement (CS01)', short: 'CS01', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
  { id: 'vat', label: 'VAT Return', short: 'VAT', badgeClass: 'bg-violet-50 text-violet-700 border-violet-200' },
  { id: 'mtd', label: 'MTD Quarterly Update', short: 'MTD', badgeClass: 'bg-teal-50 text-teal-700 border-teal-200' },
  { id: 'payroll', label: 'Payroll Tracker', short: 'Payroll', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' },
];

const DEFAULT_FIRM_SETTINGS = {
  firmName: 'A&M Consultants',
  address: 'XXX',
  email: 'XXX',
  phone: '01274 XXX',
  vatNumber: 'XXX',
  companyReg: 'XXX',
  bankAccountName: 'A&M Consultants',
  sortCode: 'XXX',
  accountNumber: 'XXX',
  defaultPaymentTermsDays: 14,
  footerText: 'Please quote the invoice number as your BACS payment reference. Late payments may be subject to statutory interest under the Late Payment of Commercial Debts (Interest) Act 1998.',
};

const DEFAULT_TEMPLATES = [
  {
    id: 'accounts',
    name: 'Accounts & CT600',
    chaseLeadDays: 90,
    checklist: [
      'Request year-end records (bank statements, loans, asset purchases)',
      'Reconcile bank accounts, debtors, creditors & PAYE control',
      'Review director’s loan account (DLA) & dividends voted',
      'Draft statutory accounts & CT600 computation',
      'Internal senior/partner review & sign-off',
      'Send draft accounts to client for approval',
      'File Accounts with Companies House & CT600 with HMRC',
    ],
  },
  {
    id: 'cs01',
    name: 'Confirmation Statement (CS01)',
    chaseLeadDays: 30,
    checklist: [
      'Check directors, PSCs, registered office & SIC codes',
      'Confirm registered email address is up to date & lawful purpose statement',
      'Confirm no unrecorded changes with client',
      'File CS01 with Companies House (£50 online fee) & log receipt',
      'Update next_made_up_to / next_due dates',
    ],
  },
  {
    id: 'vat',
    name: 'VAT Return',
    chaseLeadDays: 21,
    checklist: [
      'Confirm records & bank feed are up to date',
      'Run bookkeeping review & check unusual transactions',
      'Reconcile VAT control account & generate draft return',
      'Variance review vs prior quarter',
      'Send draft liability/refund to client for approval',
      'Submit via MTD software & confirm payment date',
    ],
  },
  {
    id: 'mtd',
    name: 'MTD Quarterly Update',
    chaseLeadDays: 21,
    checklist: [
      'Confirm digital records & bank feeds complete',
      'Categorise income & allowable expenses',
      'Submit Quarterly Update to HMRC via MTD software',
      'Log submission receipt & estimated tax note',
    ],
  },
  {
    id: 'payroll',
    name: 'Payroll Tracker',
    chaseLeadDays: 5,
    checklist: [
      'Receive hours, overtime & starters/leavers',
      'Run payroll in BrightPay & generate draft payslips/P30',
      'Spot-check net pay vs prior period',
      'Submit FPS (and EPS if applicable) to HMRC',
    ],
  },
];

const CSV_HEADERS = [
  'company_name',
  'entity_type',
  'company_number',
  'utr',
  'vat_number',
  'paye_ref',
  'year_end',
  'vat_stagger',
  'mtd_enabled',
  'payroll_frequency',
  'contact_name',
  'contact_email',
  'contact_phone',
  'address',
  'aml_risk_level',
  'aml_check_done_at',
  'aml_next_review_date',
  'bio_id_stored',
  'bio_id_provider_or_ref',
  'notes',
];

const SAMPLE_CSV = `${CSV_HEADERS.join(',')}
Wharfedale Bakery Ltd,Limited Company,11928374,55102 93847,GB 309 1122 33,120/WB99210,31 Mar,1 Mar/Jun/Sep/Dec,false,Monthly,Claire Foster,claire@wharfedalebakery.co.uk,01943 881022,12 Kirkgate Otley LS21 3HJ,low,2026-06-15,2028-06-15,true,Thirdfort #TF-9102,Uses Xero + Dext`;

// --- Helpers ---
const formatGBP = (amount) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(Number(amount) || 0);

const getInvoiceOutstanding = (inv) => {
  if (inv.status === 'paid' || inv.status === 'credited' || inv.status === 'credit_note' || inv.status === 'draft') return 0;
  return Math.max(0, Number(inv.amount_gross || 0) - Number(inv.amount_paid || 0));
};

const getInvoiceStatusObj = (id) => INVOICE_STATUSES.find((s) => s.id === id) || INVOICE_STATUSES[0];
const getPaymentMethodLabel = (id) => PAYMENT_METHODS.find((m) => m.id === id)?.label || id || '';

const addDaysIso = (isoDate, days) => {
  const d = new Date(isoDate || TODAY);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const formatDateShort = (isoDate) => {
  if (!isoDate) return '—';
  const parts = String(isoDate).split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const [y, m, d] = parts;
  return `${d} ${MONTH_NAMES[(m - 1) % 12]} ${String(y).slice(-2)}`;
};

const daysFromToday = (isoDate) => {
  if (!isoDate) return 9999;
  return Math.round((new Date(isoDate) - new Date(TODAY)) / (1000 * 60 * 60 * 24));
};

const isOverdue = (job) => job.status !== 'filed' && job.statutory_deadline < TODAY;
const isDueThisMonth = (job) => job.status !== 'filed' && job.statutory_deadline?.startsWith(TODAY.slice(0, 7));

const isAmlDueOrOverdue = (client) => {
  if (client.isActive === false) return false;
  if (!client.aml_next_review_date) return client.aml_status === 'pending' || client.aml_status === 'expired';
  const d = daysFromToday(client.aml_next_review_date);
  return d <= 30 || client.aml_status === 'expired' || client.aml_status === 'due_soon';
};

const getStatusObj = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0];
const getAmlStatusObj = (id) => AML_STATUSES.find((s) => s.id === id) || AML_STATUSES[3];
const getServiceObj = (id) => SERVICES.find((s) => s.id === id) || SERVICES[0];
const getUserObj = (id) => TEAM_MEMBERS.find((u) => u.id === id) || TEAM_MEMBERS[0];

const normalizeCompanyNumber = (raw) => {
  const cleaned = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!cleaned || cleaned === '—') return '';
  const match = cleaned.match(/^([A-Z]{2})?(\d+)$/);
  if (!match) return cleaned;
  const prefix = match[1] || '';
  const digits = match[2];
  return prefix + digits.padStart(Math.max(0, 8 - prefix.length), '0');
};

const formatEntityLabel = (entityType) => {
  if (entityType === 'ltd' || entityType === 'Limited Company') return 'Limited Company';
  if (entityType === 'sole_trader' || entityType === 'Sole Trader') return 'Sole Trader';
  if (entityType === 'partnership' || entityType === 'Partnership') return 'Partnership';
  return entityType || 'Limited Company';
};

const mapClientFromDb = (d) => ({
  ...d,
  name: d.company_name || d.name || 'Unnamed Client',
  entityType: formatEntityLabel(d.entity_type),
  companyNumber: d.company_number || '—',
  address: d.registered_address || '',
  contactName: d.primary_contact_name || '—',
  contactEmail: d.primary_contact_email || '—',
  yearEnd:
    d.year_end_day && d.year_end_month
      ? `${String(d.year_end_day).padStart(2, '0')} ${MONTH_NAMES[(d.year_end_month - 1) % 12]}`
      : d.year_end || '—',
  isActive: d.is_active !== false,
});

const mapJobFromDb = (j) => ({
  ...j,
  clientId: j.client_id,
  serviceType: j.service_type,
  periodLabel: j.period_label,
  chaseDate: j.chase_date,
  assigneeId: j.assignee_id || 'u1',
  reviewerId: j.reviewer_id || 'u1',
});

const downloadCsvFile = (filename, headers, rowsArray) => {
  const escapeCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escapeCell).join(','), ...rowsArray.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

function parseCsvText(raw) {
  const lines = raw.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim());
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i] ?? '';
    });
    return obj;
  });
}

// --- Small UI Badges ---
function StatusBadge({ statusId, size = 'sm' }) {
  const s = getStatusObj(statusId);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'} ${s.badgeClass}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dotClass}`} />
      {s.label}
    </span>
  );
}

function AmlBadge({ statusId }) {
  const s = getAmlStatusObj(statusId);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${s.badgeClass}`}>
      {statusId === 'verified' ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
      {s.label}
    </span>
  );
}

function InvoiceStatusBadge({ statusId }) {
  const s = getInvoiceStatusObj(statusId);
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${s.badgeClass}`}>
      {s.label}
    </span>
  );
}

function ServiceBadge({ serviceId }) {
  const s = getServiceObj(serviceId);
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${s.badgeClass}`}>
      {s.short}
    </span>
  );
}

function Avatar({ userId, size = 'sm' }) {
  const u = getUserObj(userId);
  const sz = size === 'xs' ? 'h-5 w-5 text-[10px]' : size === 'md' ? 'h-8 w-8 text-xs' : 'h-6 w-6 text-[11px]';
  return (
    <span title={`${u.name} (${u.role})`} className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${sz} ${u.color}`}>
      {u.initials}
    </span>
  );
}

function EmptyState({ title, description, onClear }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-3">
        <FilterX className="h-5 w-5" />
      </div>
      <div className="text-sm font-semibold text-slate-800">{title}</div>
      <div className="mt-1 text-xs text-slate-500 max-w-xs">{description}</div>
      {onClear && (
        <button onClick={onClear} className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50">
          Clear filters
        </button>
      )}
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [currentUserId, setCurrentUserId] = useState('u1');
  const [clients, setClients] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [templates] = useState(DEFAULT_TEMPLATES);
  const [firmSettings, setFirmSettings] = useState(DEFAULT_FIRM_SETTINGS);

  const [selectedClientId, setSelectedClientId] = useState(null);
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [showImportClientsModal, setShowImportClientsModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [clientSearch, setClientSearch] = useState('');
  const [showArchivedClients, setShowArchivedClients] = useState(false);
  const [jobSearch, setJobSearch] = useState('');

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, undoAction = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, undoAction });
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    async function loadPracticeData() {
      const [clientsRes, jobsRes, invoicesRes] = await Promise.all([
        supabase.from('clients').select('*').order('company_name'),
        supabase.from('jobs').select('*').order('statutory_deadline'),
        supabase.from('invoices').select('*').order('created_at', { ascending: false }),
      ]);

      if (clientsRes.error) showToast(`Clients load failed: ${clientsRes.error.message}`);
      if (jobsRes.error) showToast(`Jobs load failed: ${jobsRes.error.message}`);
      if (invoicesRes.error) showToast(`Invoices load failed: ${invoicesRes.error.message}`);

      if (clientsRes.data) setClients(clientsRes.data.map(mapClientFromDb));
      if (jobsRes.data) setJobs(jobsRes.data.map(mapJobFromDb));
      if (invoicesRes.data) setInvoices(invoicesRes.data);
    }

    loadPracticeData();
  }, []);

  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;
  const activeClientIds = useMemo(
    () => new Set(clients.filter((c) => c.isActive !== false).map((c) => c.id)),
    [clients]
  );

  const kpis = useMemo(() => {
    const activeJobs = jobs.filter((j) => activeClientIds.has(j.clientId));
    const outstandingFees = invoices
      .filter((i) => i.status !== 'draft' && i.status !== 'credit_note' && i.status !== 'credited')
      .reduce((sum, i) => sum + getInvoiceOutstanding(i), 0);
    return {
      overdue: activeJobs.filter(isOverdue).length,
      dueThisMonth: activeJobs.filter(isDueThisMonth).length,
      waitingClient: activeJobs.filter((j) => j.status === 'waiting_on_client' || j.status === 'chase_client').length,
      inReview: activeJobs.filter((j) => j.status === 'in_review').length,
      amlDue: clients.filter(isAmlDueOrOverdue).length,
      outstandingFees,
    };
  }, [jobs, clients, invoices, activeClientIds]);

  // --- Companies House Sync ---
  const handleSyncCompaniesHouse = async (clientId, rawCompanyNumber) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    const normalized = normalizeCompanyNumber(rawCompanyNumber || client.companyNumber);
    if (!normalized) {
      showToast('Enter a valid company number first');
      return;
    }

    try {
      const res = await fetch(`/api/companies-house/${normalized}`);
      const ch = await res.json();
      if (!res.ok || ch.error) {
        showToast(ch.error || 'Companies House lookup failed');
        return;
      }

      const yearEndStr =
        ch.year_end_day && ch.year_end_month
          ? `${String(ch.year_end_day).padStart(2, '0')} ${MONTH_NAMES[(ch.year_end_month - 1) % 12]}`
          : client.yearEnd;

      const updatePayload = {
        company_name: ch.company_name || client.name,
        company_number: ch.company_number || normalized,
        registered_address: ch.registered_address || client.address || null,
        year_end_day: ch.year_end_day || null,
        year_end_month: ch.year_end_month || null,
      };

      const { error: updateErr } = await supabase
        .from('clients')
        .update(updatePayload)
        .eq('id', clientId);

      if (updateErr) {
        showToast(`Sync save failed: ${updateErr.message}`);
        return;
      }

      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? {
                ...c,
                name: ch.company_name || c.name,
                companyNumber: ch.company_number || normalized,
                address: ch.registered_address || c.address,
                yearEnd: yearEndStr,
                chLastSyncedAt: TODAY,
              }
            : c
        )
      );

      const accountsTmpl = templates.find((t) => t.id === 'accounts') || DEFAULT_TEMPLATES[0];
      const cs01Tmpl = templates.find((t) => t.id === 'cs01') || DEFAULT_TEMPLATES[1];

      const upsertJob = async (serviceType, deadline, periodLabel, leadDays) => {
        if (!deadline) return;
        const existing = jobs.find((j) => j.clientId === clientId && j.serviceType === serviceType && j.status !== 'filed');
        if (existing) {
          if (existing.is_deadline_overridden) return;
          const { data } = await supabase
            .from('jobs')
            .update({
              statutory_deadline: deadline,
              chase_date: addDaysIso(deadline, -leadDays),
              original_calculated_deadline: deadline,
            })
            .eq('id', existing.id)
            .select()
            .single();
          if (data) {
            setJobs((prev) => prev.map((j) => (j.id === existing.id ? mapJobFromDb(data) : j)));
          }
        } else {
          const { data } = await supabase
            .from('jobs')
            .insert([
              {
                client_id: clientId,
                service_type: serviceType,
                period_label: periodLabel,
                chase_date: addDaysIso(deadline, -leadDays),
                statutory_deadline: deadline,
                original_calculated_deadline: deadline,
                status: 'not_started',
              },
            ])
            .select()
            .single();
          if (data) {
            setJobs((prev) => [mapJobFromDb(data), ...prev]);
          }
        }
      };

      await upsertJob(
        'accounts',
        ch.accounts_next_due,
        ch.accounts_next_period_end ? `YE ${formatDateShort(ch.accounts_next_period_end)}` : 'Accounts & CT600',
        accountsTmpl.chaseLeadDays
      );
      await upsertJob(
        'cs01',
        ch.cs01_next_due,
        ch.cs01_next_made_up_to ? `CS01 (Made up to ${formatDateShort(ch.cs01_next_made_up_to)})` : 'CS01',
        cs01Tmpl.chaseLeadDays
      );

      showToast(`Synced ${ch.company_number}: Accounts & CS01 updated`);
    } catch {
      showToast('Network error calling Companies House API');
    }
  };

  // --- Client CRUD (Supabase) ---
  const handleCreateClient = async (clientData, chData) => {
    const entityMap = {
      'Limited Company': 'ltd',
      'Sole Trader': 'sole_trader',
      Partnership: 'partnership',
    };

    const payload = {
      company_name: clientData.name,
      entity_type: entityMap[clientData.entityType] || 'ltd',
      company_number: clientData.companyNumber !== '—' ? clientData.companyNumber : null,
      registered_address: clientData.address || null,
      primary_contact_name: clientData.contactName || null,
      primary_contact_email: clientData.contactEmail || null,
      aml_status: clientData.aml_status || 'pending',
      is_active: true,
    };

    const { data, error } = await supabase
      .from('clients')
      .insert([payload])
      .select()
      .single();

    if (error) {
      showToast(`Save failed: ${error.message}`);
      return;
    }

    const mapped = mapClientFromDb(data);
    setClients((prev) => [mapped, ...prev]);
    setShowNewClientModal(false);

    if (chData?.company_number) {
      setTimeout(() => handleSyncCompaniesHouse(mapped.id, chData.company_number), 50);
    } else {
      showToast(`Saved ${mapped.name} to database`);
    }
  };

  const handleUpdateClient = async (clientId, form) => {
    const entityMap = {
      'Limited Company': 'ltd',
      'Sole Trader': 'sole_trader',
      Partnership: 'partnership',
    };

    const payload = {
      company_name: form.name,
      entity_type: entityMap[form.entityType] || 'ltd',
      company_number: form.companyNumber && form.companyNumber !== '—' ? normalizeCompanyNumber(form.companyNumber) : null,
      registered_address: form.address || null,
      primary_contact_name: form.contactName || null,
      primary_contact_email: form.contactEmail || null,
      aml_status: form.aml_status || 'pending',
    };

    const { data, error } = await supabase
      .from('clients')
      .update(payload)
      .eq('id', clientId)
      .select()
      .single();

    if (error) {
      showToast(`Update failed: ${error.message}`);
      return;
    }

    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...mapClientFromDb(data),
              yearEnd: form.yearEnd || c.yearEnd,
            }
          : c
      )
    );
    setEditingClient(null);
    showToast(`Updated ${form.name}`);
  };

  const handleToggleArchiveClient = async (client) => {
    const nextActive = client.isActive === false;
    const { error } = await supabase
      .from('clients')
      .update({ is_active: nextActive })
      .eq('id', client.id);

    if (error) {
      showToast(`Archive failed: ${error.message}`);
      return;
    }

    setClients((prev) =>
      prev.map((c) => (c.id === client.id ? { ...c, is_active: nextActive, isActive: nextActive } : c))
    );
    showToast(nextActive ? `Restored ${client.name}` : `Archived ${client.name}`);
  };

  const requestDeleteClient = (client) => {
    setConfirmDelete({
      title: `Delete ${client.name}?`,
      message: 'This will permanently delete the client and any linked jobs/invoices in Supabase.',
      onConfirm: async () => {
        const { error } = await supabase.from('clients').delete().eq('id', client.id);
        if (error) {
          showToast(`Delete failed: ${error.message}`);
          setConfirmDelete(null);
          return;
        }
        setClients((prev) => prev.filter((c) => c.id !== client.id));
        setJobs((prev) => prev.filter((j) => j.clientId !== client.id));
        setConfirmDelete(null);
        showToast(`Deleted ${client.name}`);
      },
    });
  };

  const handleImportClients = async (newRows) => {
    const entityMap = {
      'limited company': 'ltd',
      ltd: 'ltd',
      'sole trader': 'sole_trader',
      sole_trader: 'sole_trader',
      partnership: 'partnership',
    };

    const payloads = newRows
      .filter((r) => r.company_name?.trim())
      .map((r) => ({
        company_name: r.company_name.trim(),
        entity_type: entityMap[String(r.entity_type || 'ltd').toLowerCase()] || 'ltd',
        company_number: r.company_number ? normalizeCompanyNumber(r.company_number) : null,
        registered_address: r.address || null,
        primary_contact_name: r.contact_name || null,
        primary_contact_email: r.contact_email || null,
        aml_status: r.aml_check_done_at ? 'verified' : 'pending',
        is_active: true,
      }));

    if (!payloads.length) {
      showToast('No valid rows found in CSV');
      return;
    }

    const { data, error } = await supabase.from('clients').insert(payloads).select();
    if (error) {
      showToast(`Import failed: ${error.message}`);
      return;
    }

    const mapped = data.map(mapClientFromDb);
    setClients((prev) => [...mapped, ...prev]);
    setShowImportClientsModal(false);
    showToast(`Imported ${mapped.length} client${mapped.length === 1 ? '' : 's'} to Supabase`);
  };

  // --- Job CRUD (Supabase) ---
  const handleCreateJob = async (form) => {
    const tmpl = templates.find((t) => t.id === form.serviceType) || DEFAULT_TEMPLATES[0];
    const chaseDate = form.chaseDate || addDaysIso(form.statutoryDeadline, -tmpl.chaseLeadDays);

    const { data, error } = await supabase
      .from('jobs')
      .insert([
        {
          client_id: form.clientId,
          service_type: form.serviceType,
          period_label: form.periodLabel,
          chase_date: chaseDate,
          statutory_deadline: form.statutoryDeadline,
          original_calculated_deadline: form.statutoryDeadline,
          status: form.status || 'not_started',
        },
      ])
      .select()
      .single();

    if (error) {
      showToast(`Job save failed: ${error.message}`);
      return;
    }

    setJobs((prev) => [mapJobFromDb(data), ...prev]);
    setShowNewJobModal(false);
    showToast(`Added ${getServiceObj(form.serviceType).short} job`);
  };

  const handleJobStatusChange = async (jobId, newStatus) => {
    const { data, error } = await supabase
      .from('jobs')
      .update({ status: newStatus })
      .eq('id', jobId)
      .select()
      .single();

    if (error) {
      showToast(`Status update failed: ${error.message}`);
      return;
    }

    setJobs((prev) => prev.map((j) => (j.id === jobId ? mapJobFromDb(data) : j)));
    showToast(`Status updated to ${getStatusObj(newStatus).label}`);
  };

  const requestDeleteJob = (job) => {
    const clientName = clients.find((c) => c.id === job.clientId)?.name || 'client';
    setConfirmDelete({
      title: `Delete ${getServiceObj(job.serviceType).short} job?`,
      message: `Remove "${job.periodLabel}" for ${clientName} from Supabase?`,
      onConfirm: async () => {
        const { error } = await supabase.from('jobs').delete().eq('id', job.id);
        if (error) {
          showToast(`Delete failed: ${error.message}`);
          setConfirmDelete(null);
          return;
        }
        setJobs((prev) => prev.filter((j) => j.id !== job.id));
        setConfirmDelete(null);
        showToast('Job deleted');
      },
    });
  };

  // --- CSV Exports ---
  const handleExportClientsCsv = () => {
    const rows = clients.map((c) => [
      c.name, c.entityType, c.companyNumber === '—' ? '' : c.companyNumber, c.utr || '', c.vat_number || '', c.paye_ref || '',
      c.yearEnd, c.vat_stagger || '', c.mtd_enabled || false, c.payroll_frequency || '',
      c.contactName === '—' ? '' : c.contactName, c.contactEmail === '—' ? '' : c.contactEmail, c.primary_contact_phone || '',
      c.address || '', c.aml_risk_level || '', c.aml_check_done_at || '', c.aml_next_review_date || '',
      c.bio_id_stored || false, c.bio_id_provider_or_ref || '', c.notes || '',
    ]);
    downloadCsvFile(`practicepulse-clients-${TODAY}.csv`, CSV_HEADERS, rows);
    showToast(`Exported ${clients.length} clients to CSV`);
  };

  const handleExportBillingCsv = (rowsToExport) => {
    const headers = ['invoice_ref', 'client', 'description', 'status', 'net', 'vat', 'gross', 'paid', 'outstanding', 'due_date', 'payment_method'];
    const rows = rowsToExport.map((inv) => [
      inv.invoice_ref, clients.find((c) => c.id === inv.client_id)?.name || '', inv.description || '',
      inv.status, inv.amount_net, inv.vat_amount, inv.amount_gross, inv.amount_paid,
      getInvoiceOutstanding(inv), inv.due_date || '', getPaymentMethodLabel(inv.payment_method),
    ]);
    downloadCsvFile(`practicepulse-billing-${TODAY}.csv`, headers, rows);
    showToast(`Exported ${rowsToExport.length} billing records to CSV`);
  };

  const handleExportMatrixCsv = (filteredClients) => {
    const headers = ['client', 'year_end', 'accounts', 'cs01', 'vat', 'mtd', 'payroll'];
    const svcIds = ['accounts', 'cs01', 'vat', 'mtd', 'payroll'];
    const rows = filteredClients.map((c) => [
      c.name,
      c.yearEnd,
      ...svcIds.map((svc) => {
        const matches = jobs.filter((j) => j.clientId === c.id && j.serviceType === svc);
        if (!matches.length) return '';
        const pick = matches.find((j) => j.status !== 'filed') || matches[0];
        return `${pick.statutory_deadline} (${getStatusObj(pick.status).label})`;
      }),
    ]);
    downloadCsvFile(`practicepulse-deadlines-${TODAY}.csv`, headers, rows);
    showToast(`Exported deadline matrix (${filteredClients.length} clients)`);
  };

  const handleExportJobsCsv = (filteredJobs) => {
    const headers = ['client', 'service', 'period', 'status', 'chase_date', 'statutory_deadline'];
    const rows = filteredJobs.map((j) => [
      clients.find((c) => c.id === j.clientId)?.name || '',
      getServiceObj(j.serviceType).short,
      j.periodLabel,
      getStatusObj(j.status).label,
      j.chaseDate || '',
      j.statutory_deadline || '',
    ]);
    downloadCsvFile(`practicepulse-jobs-${TODAY}.csv`, headers, rows);
    showToast(`Exported ${filteredJobs.length} jobs to CSV`);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'matrix', label: 'Deadline Matrix', icon: Grid3X3 },
    { id: 'jobs', label: 'Job Board', icon: Kanban, badge: kpis.overdue > 0 ? kpis.overdue : null },
    { id: 'clients', label: 'Clients', icon: Users, badge: clients.filter((c) => c.isActive !== false).length },
    { id: 'billing', label: 'Billing & Fees', icon: Receipt, badge: invoices.filter((i) => i.status === 'overdue').length || null },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-900">PracticePulse</div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">UK Practice Manager</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveNav(item.id);
                  if (item.id === 'clients') setSelectedClientId(null);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.badge !== null && item.badge !== undefined && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${item.id === 'jobs' || item.id === 'billing' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="border-t border-slate-200 p-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Current Date</span>
              <Calendar className="h-3.5 w-3.5 text-indigo-500" />
            </div>
            <div className="mt-1 text-xs font-medium text-slate-500 tabular-nums">{TODAY_DISPLAY}</div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              4-Person Team • {clients.filter((c) => c.isActive !== false).length} Active Clients
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileMenuOpen(true)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">
              {activeNav === 'dashboard' && 'Command Center'}
              {activeNav === 'matrix' && 'Master Deadline Matrix'}
              {activeNav === 'jobs' && 'Job Board'}
              {activeNav === 'clients' && (selectedClient ? selectedClient.name : 'Clients Directory')}
              {activeNav === 'billing' && 'Billing & Fees'}
              {activeNav === 'settings' && 'Settings & Templates'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNewJobModal(true)}
              disabled={clients.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" /> New Job
            </button>
            <button
              onClick={() => setShowNewClientModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" /> New Client
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <Avatar userId={currentUserId} size="xs" />
              <select
                value={currentUserId}
                onChange={(e) => setCurrentUserId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {TEAM_MEMBERS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {/* DASHBOARD */}
          {activeNav === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
                {[
                  { label: 'Overdue Jobs', value: kpis.overdue, tone: 'text-rose-600' },
                  { label: 'Due This Month', value: kpis.dueThisMonth, tone: 'text-indigo-600' },
                  { label: 'Waiting Client', value: kpis.waitingClient, tone: 'text-amber-600' },
                  { label: 'In Review', value: kpis.inReview, tone: 'text-purple-600' },
                  { label: 'AML Due/Expired', value: kpis.amlDue, tone: 'text-orange-600' },
                  { label: 'Outstanding Fees', value: formatGBP(kpis.outstandingFees), tone: 'text-slate-900' },
                ].map((k) => (
                  <div key={k.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="text-[11px] font-medium text-slate-500">{k.label}</div>
                    <div className={`mt-1 text-xl font-bold tabular-nums ${k.tone}`}>{k.value}</div>
                  </div>
                ))}
              </div>

              {clients.length === 0 ? (
                <div className="max-w-xl mx-auto mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">Ready for your real data</h2>
                  <p className="text-xs text-slate-500">
                    Click <strong>New Client</strong> to add your first UK client using your live Companies House API connection.
                  </p>
                  <button
                    onClick={() => setShowNewClientModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-4 w-4" /> Add Your First Client
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-slate-900">Recent Clients ({clients.length})</h2>
                    <button onClick={() => setActiveNav('clients')} className="text-xs font-semibold text-indigo-600 hover:underline">
                      Manage all
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {clients.slice(0, 8).map((c) => (
                      <div key={c.id} className="flex items-center justify-between py-3 text-xs">
                        <div>
                          <div className="font-semibold text-slate-900">{c.name}</div>
                          <div className="text-slate-500">
                            {c.companyNumber} • {c.contactName} • YE {c.yearEnd}
                          </div>
                        </div>
                        <AmlBadge statusId={c.aml_status || 'pending'} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DEADLINE MATRIX */}
          {activeNav === 'matrix' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Master Deadline Matrix</h2>
                <button
                  onClick={() => handleExportMatrixCsv(clients)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
              </div>
              {clients.length === 0 ? (
                <EmptyState title="No clients yet" description="Add a client to start tracking statutory deadlines across services." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 pr-4 font-semibold">Client</th>
                        <th className="py-2 px-3 font-semibold">Year End</th>
                        {SERVICES.map((s) => (
                          <th key={s.id} className="py-2 px-3 font-semibold">
                            {s.short}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {clients.filter((c) => c.isActive !== false).map((c) => (
                        <tr key={c.id}>
                          <td className="py-3 pr-4 font-semibold text-slate-900">{c.name}</td>
                          <td className="py-3 px-3 text-slate-500">{c.yearEnd}</td>
                          {SERVICES.map((s) => {
                            const j = jobs.find((job) => job.clientId === c.id && job.serviceType === s.id);
                            return (
                              <td key={s.id} className="py-3 px-3">
                                {j ? (
                                  <span className={`tabular-nums ${isOverdue(j) ? 'font-semibold text-rose-600' : 'text-slate-700'}`}>
                                    {formatDateShort(j.statutory_deadline)}
                                  </span>
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* JOB BOARD */}
          {activeNav === 'jobs' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Search jobs by client or period..."
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs w-64"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleExportJobsCsv(jobs)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </button>
                  <button
                    onClick={() => setShowNewJobModal(true)}
                    disabled={clients.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" /> New Job
                  </button>
                </div>
              </div>
              {jobs.length === 0 ? (
                <EmptyState
                  title="No jobs yet"
                  description="Click New Job above or sync a client with Companies House to auto-create Accounts & CS01 jobs."
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {jobs
                    .filter((j) => {
                      if (!jobSearch) return true;
                      const c = clients.find((cl) => cl.id === j.clientId);
                      const q = jobSearch.toLowerCase();
                      return (
                        c?.name?.toLowerCase().includes(q) ||
                        j.periodLabel?.toLowerCase().includes(q) ||
                        j.serviceType?.toLowerCase().includes(q)
                      );
                    })
                    .map((j) => {
                      const c = clients.find((cl) => cl.id === j.clientId);
                      return (
                        <div key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                          <div>
                            <div className="font-semibold text-slate-900">
                              {c?.name || 'Unknown client'} — {j.periodLabel}
                            </div>
                            <div className={`text-slate-500 ${isOverdue(j) ? 'text-rose-600 font-semibold' : ''}`}>
                              Due {formatDateShort(j.statutory_deadline)} {isOverdue(j) ? '(Overdue)' : ''}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <ServiceBadge serviceId={j.serviceType} />
                            <select
                              value={j.status}
                              onChange={(e) => handleJobStatusChange(j.id, e.target.value)}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700"
                            >
                              {STATUSES.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => requestDeleteJob(j)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2 py-1 font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* CLIENTS */}
          {activeNav === 'clients' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    placeholder="Search clients..."
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs w-64"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showArchivedClients}
                      onChange={(e) => setShowArchivedClients(e.target.checked)}
                    />
                    Show archived
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setShowImportClientsModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Upload className="h-3.5 w-3.5" /> Import CSV
                  </button>
                  <button
                    onClick={handleExportClientsCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </button>
                  <button
                    onClick={() => setShowNewClientModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" /> New Client
                  </button>
                </div>
              </div>

              {clients.length === 0 ? (
                <EmptyState title="No clients found" description="Add your first UK client or import a CSV." />
              ) : (
                <div className="divide-y divide-slate-100">
                  {clients
                    .filter((c) => showArchivedClients || c.isActive !== false)
                    .filter(
                      (c) =>
                        !clientSearch ||
                        c.name?.toLowerCase().includes(clientSearch.toLowerCase()) ||
                        c.companyNumber?.toLowerCase().includes(clientSearch.toLowerCase())
                    )
                    .map((c) => (
                      <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-2">
                            {c.name}
                            {c.isActive === false && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                Archived
                              </span>
                            )}
                          </div>
                          <div className="text-slate-500">
                            {c.companyNumber} • {c.contactName} • {c.contactEmail} • YE {c.yearEnd}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {c.companyNumber && c.companyNumber !== '—' && (
                            <button
                              onClick={() => handleSyncCompaniesHouse(c.id, c.companyNumber)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              <RefreshCw className="h-3 w-3" /> Sync CH
                            </button>
                          )}
                          <button
                            onClick={() => setEditingClient(c)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            <Edit3 className="h-3 w-3" /> Edit
                          </button>
                          <button
                            onClick={() => handleToggleArchiveClient(c)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            <Archive className="h-3 w-3" /> {c.isActive === false ? 'Restore' : 'Archive'}
                          </button>
                          <button
                            onClick={() => requestDeleteClient(c)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                          <AmlBadge statusId={c.aml_status || 'pending'} />
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* BILLING */}
          {activeNav === 'billing' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Billing & Fees ({invoices.length})</h2>
                <button
                  onClick={() => handleExportBillingCsv(invoices)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
              </div>
              {invoices.length === 0 ? (
                <EmptyState title="No invoices yet" description="Invoices stored in your Supabase invoices table will appear here." />
              ) : (
                <div className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between py-3 text-xs">
                      <div>
                        <div className="font-semibold text-slate-900">
                          {inv.invoice_ref} — {inv.description}
                        </div>
                        <div className="text-slate-500">Due {formatDateShort(inv.due_date)}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold tabular-nums">{formatGBP(inv.amount_gross)}</span>
                        <InvoiceStatusBadge statusId={inv.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS */}
          {activeNav === 'settings' && (
            <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Firm Settings</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-slate-600">Firm Name</label>
                  <input
                    value={firmSettings.firmName}
                    onChange={(e) => setFirmSettings((s) => ({ ...s, firmName: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Email</label>
                  <input
                    value={firmSettings.email}
                    onChange={(e) => setFirmSettings((s) => ({ ...s, email: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Phone</label>
                  <input
                    value={firmSettings.phone}
                    onChange={(e) => setFirmSettings((s) => ({ ...s, phone: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">VAT Number</label>
                  <input
                    value={firmSettings.vatNumber}
                    onChange={(e) => setFirmSettings((s) => ({ ...s, vatNumber: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Payment Terms (days)</label>
                  <input
                    type="number"
                    value={firmSettings.defaultPaymentTermsDays}
                    onChange={(e) => setFirmSettings((s) => ({ ...s, defaultPaymentTermsDays: Number(e.target.value) || 14 }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  />
                </div>
              </div>
              <button
                onClick={() => showToast('Settings updated in session')}
                className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
              >
                Save Settings
              </button>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {showNewClientModal && (
        <NewClientModal
          onClose={() => setShowNewClientModal(false)}
          onCreate={handleCreateClient}
        />
      )}

      {showNewJobModal && (
        <NewJobModal
          clients={clients.filter((c) => c.isActive !== false)}
          onClose={() => setShowNewJobModal(false)}
          onCreate={handleCreateJob}
        />
      )}

      {editingClient && (
        <EditClientModal
          client={editingClient}
          onClose={() => setEditingClient(null)}
          onSave={handleUpdateClient}
        />
      )}

      {showImportClientsModal && (
        <ImportClientsModal
          onClose={() => setShowImportClientsModal(false)}
          onImport={handleImportClients}
        />
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setConfirmDelete(null)} />
          <div className="relative z-10 w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">{confirmDelete.title}</h3>
            <p className="text-slate-600">{confirmDelete.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600">
                Cancel
              </button>
              <button onClick={confirmDelete.onConfirm} className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-[70] flex items-center gap-3 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl border border-slate-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

// ============================================================
// MODALS
// ============================================================
function NewClientModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '',
    entityType: 'Limited Company',
    companyNumber: '',
    yearEnd: '31 Mar',
    contactName: '',
    contactEmail: '',
    address: '',
    aml_status: 'pending',
  });
  const [chResult, setChResult] = useState(null);
  const [chLoading, setChLoading] = useState(false);

  const handleFetchCh = async () => {
    const normalized = normalizeCompanyNumber(form.companyNumber);
    if (!normalized) return;
    setChLoading(true);
    try {
      const res = await fetch(`/api/companies-house/${normalized}`);
      const ch = await res.json();
      if (res.ok && !ch.error) {
        const yearEndStr =
          ch.year_end_day && ch.year_end_month
            ? `${String(ch.year_end_day).padStart(2, '0')} ${MONTH_NAMES[(ch.year_end_month - 1) % 12]}`
            : form.yearEnd;
        setChResult(ch);
        setForm((f) => ({
          ...f,
          name: ch.company_name || f.name,
          companyNumber: ch.company_number || normalized,
          address: ch.registered_address || f.address,
          yearEnd: yearEndStr,
        }));
      }
    } finally {
      setChLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onCreate(
            {
              ...form,
              companyNumber: form.companyNumber ? normalizeCompanyNumber(form.companyNumber) : '—',
            },
            chResult
          );
        }}
        className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Add New Client</h3>
          <button type="button" onClick={onClose}>
            <X className="h-5 w-5 text-slate-400" />
          </button>
        </div>

        <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3 space-y-2">
          <div className="font-semibold text-blue-900 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" /> Live Companies House Lookup
          </div>
          <div className="flex gap-2">
            <input
              placeholder="e.g. 00445790 or SC684210"
              value={form.companyNumber}
              onChange={(e) => setForm((f) => ({ ...f, companyNumber: e.target.value }))}
              className="flex-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5"
            />
            <button
              type="button"
              onClick={handleFetchCh}
              disabled={chLoading}
              className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {chLoading ? 'Fetching...' : 'Fetch'}
            </button>
          </div>
          {chResult && (
            <div className="text-[11px] text-blue-800">
              Matched <strong>{chResult.company_name}</strong> ({chResult.company_number})
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Client Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Entity Type</label>
            <select
              value={form.entityType}
              onChange={(e) => setForm((f) => ({ ...f, entityType: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <option value="Limited Company">Limited Company</option>
              <option value="Sole Trader">Sole Trader</option>
              <option value="Partnership">Partnership</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Year-End</label>
            <input
              value={form.yearEnd}
              onChange={(e) => setForm((f) => ({ ...f, yearEnd: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Contact Name</label>
            <input
              value={form.contactName}
              onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
              required
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
            Save Client
          </button>
        </div>
      </form>
    </div>
  );
}

function EditClientModal({ client, onClose, onSave }) {
  const [form, setForm] = useState({
    name: client.name || '',
    entityType: client.entityType || 'Limited Company',
    companyNumber: client.companyNumber && client.companyNumber !== '—' ? client.companyNumber : '',
    yearEnd: client.yearEnd && client.yearEnd !== '—' ? client.yearEnd : '31 Mar',
    contactName: client.contactName && client.contactName !== '—' ? client.contactName : '',
    contactEmail: client.contactEmail && client.contactEmail !== '—' ? client.contactEmail : '',
    address: client.address || '',
    aml_status: client.aml_status || 'pending',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(client.id, form);
        }}
        className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Edit Client</h3>
          <button type="button" onClick={onClose}>
            <X className="h-5 w-5 text-slate-400" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Client Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Entity Type</label>
            <select
              value={form.entityType}
              onChange={(e) => setForm((f) => ({ ...f, entityType: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <option value="Limited Company">Limited Company</option>
              <option value="Sole Trader">Sole Trader</option>
              <option value="Partnership">Partnership</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Company Number</label>
            <input
              value={form.companyNumber}
              onChange={(e) => setForm((f) => ({ ...f, companyNumber: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">AML Status</label>
            <select
              value={form.aml_status}
              onChange={(e) => setForm((f) => ({ ...f, aml_status: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              {AML_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Year-End</label>
            <input
              value={form.yearEnd}
              onChange={(e) => setForm((f) => ({ ...f, yearEnd: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Contact Name</label>
            <input
              value={form.contactName}
              onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

function ImportClientsModal({ onClose, onImport }) {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const parsed = useMemo(() => parseCsvText(csvText), [csvText]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result || ''));
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Import Clients (CSV)</h3>
          <button type="button" onClick={onClose}>
            <X className="h-5 w-5 text-slate-400" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-700 cursor-pointer hover:bg-slate-100">
            <Upload className="h-3.5 w-3.5" /> Choose CSV File
            <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
          </label>
          <span className="text-slate-500">Detected {parsed.length} row{parsed.length === 1 ? '' : 's'}</span>
        </div>

        <textarea
          rows={8}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px]"
        />

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">
            Cancel
          </button>
          <button
            type="button"
            disabled={parsed.length === 0}
            onClick={() => onImport(parsed)}
            className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Import {parsed.length} Client{parsed.length === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </div>
  );
}

function NewJobModal({ clients, onClose, onCreate }) {
  const [form, setForm] = useState({
    clientId: clients[0]?.id || '',
    serviceType: 'accounts',
    periodLabel: 'YE 31 Mar 2026',
    statutoryDeadline: addDaysIso(TODAY, 90),
    chaseDate: '',
    status: 'not_started',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.clientId) return;
          onCreate(form);
        }}
        className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Add New Job</h3>
          <button type="button" onClick={onClose}>
            <X className="h-5 w-5 text-slate-400" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Client</label>
            <select
              value={form.clientId}
              onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))}
              required
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Service</label>
            <select
              value={form.serviceType}
              onChange={(e) => setForm((f) => ({ ...f, serviceType: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              {SERVICES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Period Label</label>
            <input
              value={form.periodLabel}
              onChange={(e) => setForm((f) => ({ ...f, periodLabel: e.target.value }))}
              required
              placeholder="e.g. YE 31 Mar 2026 or Q1 VAT"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Statutory Deadline</label>
            <input
              type="date"
              value={form.statutoryDeadline}
              onChange={(e) => setForm((f) => ({ ...f, statutoryDeadline: e.target.value }))}
              required
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Chase Date (optional)</label>
            <input
              type="date"
              value={form.chaseDate}
              onChange={(e) => setForm((f) => ({ ...f, chaseDate: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
            Save Job
          </button>
        </div>
      </form>
    </div>
  );
}
