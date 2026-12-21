'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import {
  LayoutDashboard,
  Grid3X3,
  Kanban,
  Users,
  Settings,
  Search,
  Plus,
  X,
  Copy,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  Mail,
  Calendar,
  ArrowUpDown,
  List as ListIcon,
  Send,
  Pin,
  User as UserIcon,
  ShieldCheck,
  ShieldAlert,
  Fingerprint,
  Upload,
  Download,
  FileSpreadsheet,
  Edit3,
  Menu,
  ExternalLink,
  RotateCcw,
  Check,
  PoundSterling,
  Receipt,
  CreditCard,
  Clock,
  Trash2,
  Archive,
  BellOff,
  Undo2,
  ClipboardCopy,
  FilterX,
  MapPin,
  Building2,
  Printer,
  FileText,
  RefreshCw,
  MinusCircle,
  Loader2,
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
  { id: 'u1', name: 'User 1', role: 'Partner', initials: 'U1', color: 'bg-indigo-600 text-white' },
  { id: 'u2', name: 'User 2', role: 'Senior Accountant', initials: 'U2', color: 'bg-purple-600 text-white' },
  { id: 'u3', name: 'User 3', role: 'Semi-Senior', initials: 'U3', color: 'bg-sky-600 text-white' },
  { id: 'u4', name: 'User 4', role: 'VAT & Payroll', initials: 'U4', color: 'bg-emerald-600 text-white' },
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
  address: '',
  email: '',
  phone: '',
  vatNumber: '',
  companyReg: '',
  bankAccountName: 'A&M Consultants',
  sortCode: '',
  accountNumber: '',
  defaultPaymentTermsDays: 14,
  footerText:
    'Please quote the invoice number as your BACS payment reference. Late payments may be subject to statutory interest under the Late Payment of Commercial Debts (Interest) Act 1998.',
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
      'Run payroll & generate draft payslips/P30',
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
Wharfedale Bakery Ltd,Limited Company,11928374,55102 93847,GB 309 1122 33,120/WB99210,31 Mar,1 Mar/Jun/Sep/Dec,false,Monthly,Claire Foster,claire@wharfedalebakery.co.uk,01943 881022,"12 Kirkgate, Otley LS21 3HJ",low,2026-06-15,2028-06-15,true,Thirdfort #TF-9102,Uses Xero + Dext`;

// --- Helpers ---
const formatGBP = (amount) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(Number(amount) || 0);

const getEffectiveInvoiceStatus = (inv) => {
  if ((inv.status === 'raised' || inv.status === 'part_paid') && inv.due_date && inv.due_date < TODAY) {
    return 'overdue';
  }
  return inv.status;
};

const getInvoiceOutstanding = (inv) => {
  const st = getEffectiveInvoiceStatus(inv);
  if (st === 'paid' || st === 'credited' || st === 'credit_note' || st === 'draft') return 0;
  return Math.max(0, Number(inv.amount_gross || 0) - Number(inv.amount_paid || 0));
};

const getInvoiceStatusObj = (id) => INVOICE_STATUSES.find((s) => s.id === id) || INVOICE_STATUSES[0];
const getPaymentMethodLabel = (id) => PAYMENT_METHODS.find((m) => m.id === id)?.label || id || '';

const calcLineItemsTotals = (items) => {
  let net = 0;
  let vat = 0;
  items.forEach((item) => {
    const qty = Number(item.qty) || 1;
    const unit = Number(item.unitPrice) || 0;
    const lineNet = qty * unit;
    net += lineNet;
    if (Number(item.vatRate) === 20) vat += lineNet * 0.2;
  });
  net = Math.round(net * 100) / 100;
  vat = Math.round(vat * 100) / 100;
  return { amount_net: net, vat_amount: vat, amount_gross: Math.round((net + vat) * 100) / 100 };
};

const addDaysIso = (isoDate, days) => {
  const d = new Date(isoDate || TODAY);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const addMonthsIso = (isoDate, months) => {
  const d = new Date(isoDate || TODAY);
  d.setMonth(d.getMonth() + months);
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

const isOverdue = (job) => job.status !== 'filed' && job.statutory_deadline && job.statutory_deadline < TODAY;
const isDueThisMonth = (job) => job.status !== 'filed' && job.statutory_deadline?.startsWith(TODAY.slice(0, 7));
const isSnoozed = (job) => Boolean(job.next_follow_up_date && job.next_follow_up_date > TODAY);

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

const getLastContactedLabel = (client) => {
  if (!client?.lastContactedAt) return 'Not contacted yet';
  const diff = -daysFromToday(client.lastContactedAt);
  const byName = getUserObj(client.lastContactedById).name;
  if (diff <= 0) return `Last contacted today by ${byName}`;
  if (diff === 1) return `Last contacted 1d ago by ${byName}`;
  return `Last contacted ${diff}d ago by ${byName}`;
};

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

const makeChecklist = (templateId, templates = DEFAULT_TEMPLATES) => {
  const tmpl = templates.find((t) => t.id === templateId) || DEFAULT_TEMPLATES[0];
  return tmpl.checklist.map((title, idx) => ({
    id: `${templateId}-t-${idx}`,
    title,
    done: false,
  }));
};

const mapClientFromDb = (d) => ({
  ...d,
  name: d.company_name || d.name || 'Unnamed Client',
  entityType: formatEntityLabel(d.entity_type),
  companyNumber: d.company_number || '—',
  utr: d.utr || '—',
  vatNumber: d.vat_number || '—',
  payeRef: d.paye_ref || '—',
  vatStagger: d.vat_stagger || 'None',
  mtdEnabled: Boolean(d.mtd_enabled),
  payrollFrequency: d.payroll_frequency || 'None',
  address: d.registered_address || '',
  contactName: d.primary_contact_name || '—',
  contactEmail: d.primary_contact_email || '—',
  contactPhone: d.primary_contact_phone || '—',
  accountManagerId: d.account_manager_id || 'u1',
  aml_status: d.aml_status || 'pending',
  aml_risk_level: d.aml_risk_level || 'low',
  aml_check_done_at: d.aml_check_done_at || '',
  aml_next_review_date: d.aml_next_review_date || '',
  bio_id_stored: Boolean(d.bio_id_stored),
  bio_id_provider_or_ref: d.bio_id_provider_or_ref || '',
  aml_notes: d.aml_notes || '',
  notes: d.notes || '',
  lastContactedAt: d.last_contacted_at || null,
  lastContactedById: d.last_contacted_by_id || 'u1',
  chLastSyncedAt: d.ch_last_synced_at || null,
  yearEnd:
    d.year_end_day && d.year_end_month
      ? `${String(d.year_end_day).padStart(2, '0')} ${MONTH_NAMES[(d.year_end_month - 1) % 12]}`
      : d.year_end || '—',
  isActive: d.is_active !== false,
});

const mapJobFromDb = (j, templates = DEFAULT_TEMPLATES) => ({
  ...j,
  clientId: j.client_id,
  serviceType: j.service_type,
  periodLabel: j.period_label,
  chaseDate: j.chase_date || '',
  next_follow_up_date: j.next_follow_up_date || '',
  original_calculated_deadline: j.original_calculated_deadline || j.statutory_deadline,
  is_deadline_overridden: Boolean(j.is_deadline_overridden),
  override_reason: j.override_reason || '',
  assigneeId: j.assignee_id || 'u1',
  reviewerId: j.reviewer_id || 'u1',
  lastChasedAt: j.last_chased_at || null,
  checklist: Array.isArray(j.checklist) && j.checklist.length > 0 ? j.checklist : makeChecklist(j.service_type, templates),
  activityLog: Array.isArray(j.activity_log) ? j.activity_log : [],
});

const mapInvoiceFromDb = (inv) => ({
  ...inv,
  amount_net: Number(inv.amount_net || 0),
  vat_amount: Number(inv.vat_amount || 0),
  amount_gross: Number(inv.amount_gross || 0),
  amount_paid: Number(inv.amount_paid || 0),
  line_items: Array.isArray(inv.line_items) ? inv.line_items : [],
  status: getEffectiveInvoiceStatus(inv),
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

// Quote-aware CSV parser (handles commas inside quoted fields like addresses & notes)
function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvText(raw) {
  const lines = raw.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = parseCsvLine(line);
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i] ?? '';
    });
    return obj;
  });
}

// --- Badges & Small Components ---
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
  const [settingsTab, setSettingsTab] = useState('general');
  const [currentUserId, setCurrentUserId] = useState('u1');
  const [loading, setLoading] = useState(true);

  const [clients, setClients] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [templates, setTemplates] = useState(() => {
    try {
      const saved = typeof window !== 'undefined' && window.localStorage.getItem('pp_templates_v1');
      return saved ? JSON.parse(saved) : DEFAULT_TEMPLATES;
    } catch {
      return DEFAULT_TEMPLATES;
    }
  });
  const [firmSettings, setFirmSettings] = useState(() => {
    try {
      const saved = typeof window !== 'undefined' && window.localStorage.getItem('pp_firm_settings_v1');
      return saved ? { ...DEFAULT_FIRM_SETTINGS, ...JSON.parse(saved) } : DEFAULT_FIRM_SETTINGS;
    } catch {
      return DEFAULT_FIRM_SETTINGS;
    }
  });

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [focusAmlOnClient, setFocusAmlOnClient] = useState(false);

  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [invoiceModalState, setInvoiceModalState] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showQuickSearch, setShowQuickSearch] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [jobBoardView, setJobBoardView] = useState('list');
  const [jobFilters, setJobFilters] = useState({ search: '', service: 'all', assignee: 'all', status: 'all', overdueOnly: false });
  const [matrixFilters, setMatrixFilters] = useState({ search: '', assignee: 'all', service: 'all', dueMonth: 'all', status: 'all' });
  const [clientSearch, setClientSearch] = useState('');
  const [clientEntityFilter, setClientEntityFilter] = useState('all');
  const [showArchivedClients, setShowArchivedClients] = useState(false);
  const [billingFilters, setBillingFilters] = useState({ search: '', status: 'all', clientId: 'all', overdueOnly: false });

  // 5-second Undo Toast
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, undoAction = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, undoAction });
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem('pp_templates_v1', JSON.stringify(templates));
    } catch {
      // ignore storage quota errors
    }
  }, [templates]);

  useEffect(() => {
    try {
      window.localStorage.setItem('pp_firm_settings_v1', JSON.stringify(firmSettings));
    } catch {
      // ignore storage quota errors
    }
  }, [firmSettings]);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowQuickSearch((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setShowQuickSearch(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load initial data from Supabase
  useEffect(() => {
    async function loadPracticeData() {
      setLoading(true);
      try {
        const [clientsRes, jobsRes, invoicesRes] = await Promise.all([
          supabase.from('clients').select('*').order('company_name'),
          supabase.from('jobs').select('*').order('statutory_deadline'),
          supabase.from('invoices').select('*').order('created_at', { ascending: false }),
        ]);

        if (clientsRes.error) showToast(`Clients load failed: ${clientsRes.error.message}`);
        if (jobsRes.error) showToast(`Jobs load failed: ${jobsRes.error.message}`);
        if (invoicesRes.error) showToast(`Invoices load failed: ${invoicesRes.error.message}`);

        if (clientsRes.data) setClients(clientsRes.data.map(mapClientFromDb));
        if (jobsRes.data) setJobs(jobsRes.data.map((j) => mapJobFromDb(j, templates)));
        if (invoicesRes.data) setInvoices(invoicesRes.data.map(mapInvoiceFromDb));
      } finally {
        setLoading(false);
      }
    }
    loadPracticeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentUser = getUserObj(currentUserId);
  const selectedJob = jobs.find((j) => j.id === selectedJobId) || null;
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

  // --- Companies House Sync (Live API + Supabase) ---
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

      const { error: updateErr } = await supabase.from('clients').update(updatePayload).eq('id', clientId);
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
      let skippedOverrideCount = 0;

      const upsertJob = async (serviceType, deadline, periodLabel, leadDays) => {
        if (!deadline) return;
        const existing = jobs.find((j) => j.clientId === clientId && j.serviceType === serviceType && j.status !== 'filed');
        if (existing) {
          if (existing.is_deadline_overridden) {
            skippedOverrideCount += 1;
            return;
          }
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
            setJobs((prev) => prev.map((j) => (j.id === existing.id ? mapJobFromDb(data, templates) : j)));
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
            setJobs((prev) => [mapJobFromDb(data, templates), ...prev]);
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

      const overrideMsg = skippedOverrideCount > 0 ? ` (${skippedOverrideCount} overridden preserved)` : '';
      showToast(`Synced ${ch.company_number}: Accounts & CS01 updated${overrideMsg}`);
    } catch {
      showToast('Network error calling Companies House API');
    }
  };

  // --- Client CRUD (Supabase + local state for extended fields) ---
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

    const { data, error } = await supabase.from('clients').insert([payload]).select().single();
    if (error) {
      showToast(`Save failed: ${error.message}`);
      return;
    }

    const mapped = {
      ...mapClientFromDb(data),
      yearEnd: clientData.yearEnd || mapClientFromDb(data).yearEnd,
    };
    setClients((prev) => [mapped, ...prev]);
    setShowNewClientModal(false);

    if (chData?.company_number) {
      setTimeout(() => handleSyncCompaniesHouse(mapped.id, chData.company_number), 50);
    } else {
      showToast(`Saved ${mapped.name} to database`);
    }
  };

  const handleUpdateClientPatch = async (clientId, patch, toastMessage) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;

    const entityMap = {
      'Limited Company': 'ltd',
      'Sole Trader': 'sole_trader',
      Partnership: 'partnership',
    };

    // Core Supabase columns guaranteed by existing schema
    const dbPayload = {};
    if (patch.name !== undefined) dbPayload.company_name = patch.name;
    if (patch.entityType !== undefined) dbPayload.entity_type = entityMap[patch.entityType] || 'ltd';
    if (patch.companyNumber !== undefined) {
      dbPayload.company_number = patch.companyNumber && patch.companyNumber !== '—' ? normalizeCompanyNumber(patch.companyNumber) : null;
    }
    if (patch.address !== undefined) dbPayload.registered_address = patch.address || null;
    if (patch.contactName !== undefined) dbPayload.primary_contact_name = patch.contactName || null;
    if (patch.contactEmail !== undefined) dbPayload.primary_contact_email = patch.contactEmail || null;
    if (patch.aml_status !== undefined) dbPayload.aml_status = patch.aml_status;
    if (patch.isActive !== undefined) dbPayload.is_active = patch.isActive;

    if (Object.keys(dbPayload).length > 0) {
      const { error } = await supabase.from('clients').update(dbPayload).eq('id', clientId);
      if (error) {
        showToast(`Update failed: ${error.message}`);
        return;
      }
    }

    setClients((prev) => prev.map((c) => (c.id === clientId ? { ...c, ...patch } : c)));
    if (toastMessage) showToast(toastMessage);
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
        if (selectedClientId === client.id) setSelectedClientId(null);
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
    showToast(`Imported ${mapped.length} client${mapped.length === 1 ? '' : 's'} to Supabase`);
  };

  // --- Job CRUD (Supabase) ---
  const handleCreateJob = async (form) => {
    const tmpl = templates.find((t) => t.id === form.serviceType) || DEFAULT_TEMPLATES[0];
    const chaseDate = form.chaseDate || addDaysIso(form.statutory_deadline, -tmpl.chaseLeadDays);

    const { data, error } = await supabase
      .from('jobs')
      .insert([
        {
          client_id: form.clientId,
          service_type: form.serviceType,
          period_label: form.periodLabel,
          chase_date: chaseDate,
          statutory_deadline: form.statutory_deadline,
          original_calculated_deadline: form.statutory_deadline,
          status: form.status || 'not_started',
        },
      ])
      .select()
      .single();

    if (error) {
      showToast(`Job save failed: ${error.message}`);
      return;
    }

    const mapped = {
      ...mapJobFromDb(data, templates),
      assigneeId: form.assigneeId || currentUserId,
      reviewerId: form.reviewerId || 'u1',
      activityLog: [
        { id: `act-${Date.now()}`, type: 'note', userId: currentUserId, message: 'Job created.', date: `${TODAY} 09:00` },
      ],
    };
    setJobs((prev) => [mapped, ...prev]);
    setShowNewJobModal(false);
    showToast(`Added ${getServiceObj(form.serviceType).short} job`);
  };

  const updateJob = async (jobId, patch) => {
    const dbPatch = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.statutory_deadline !== undefined) dbPatch.statutory_deadline = patch.statutory_deadline;
    if (patch.chaseDate !== undefined) dbPatch.chase_date = patch.chaseDate;

    if (Object.keys(dbPatch).length > 0) {
      const { error } = await supabase.from('jobs').update(dbPatch).eq('id', jobId);
      if (error) {
        showToast(`Job update failed: ${error.message}`);
        return;
      }
    }
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...patch } : j)));
  };

  const handleStatusChange = async (jobId, newStatus) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target || target.status === newStatus) return;
    const snapshot = { ...target };
    const sLabel = getStatusObj(newStatus).label;
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    const { error } = await supabase.from('jobs').update({ status: newStatus }).eq('id', jobId);
    if (error) {
      showToast(`Status update failed: ${error.message}`);
      return;
    }

    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: newStatus,
              activityLog: [
                { id: `act-${Date.now()}`, type: 'status', userId: currentUserId, message: `Changed status to ${sLabel}`, date: `${TODAY} ${nowTime}` },
                ...(j.activityLog || []),
              ],
            }
          : j
      )
    );

    const shouldOfferUndo = newStatus === 'filed' || target.status === 'filed';
    showToast(
      `Status updated to ${sLabel}`,
      shouldOfferUndo
        ? async () => {
            await supabase.from('jobs').update({ status: snapshot.status }).eq('id', jobId);
            setJobs((prev) => prev.map((j) => (j.id === jobId ? snapshot : j)));
          }
        : null
    );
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
        if (selectedJobId === job.id) setSelectedJobId(null);
        setConfirmDelete(null);
        showToast('Job deleted');
      },
    });
  };

  const handleLogChase = async (jobId, e) => {
    if (e) e.stopPropagation();
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    const client = clients.find((c) => c.id === job.clientId);
    const jobSnapshot = { ...job };
    const clientSnapshot = client ? { ...client } : null;
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    const { error } = await supabase.from('jobs').update({ status: 'waiting_on_client' }).eq('id', jobId);
    if (error) {
      showToast(`Log chase failed: ${error.message}`);
      return;
    }

    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'waiting_on_client',
              lastChasedAt: TODAY,
              next_follow_up_date: '',
              activityLog: [
                {
                  id: `act-${Date.now()}`,
                  type: 'chase',
                  userId: currentUserId,
                  message: `Logged chase with ${client?.contactName || 'client'} — awaiting records.`,
                  date: `${TODAY} ${nowTime}`,
                },
                ...(j.activityLog || []),
              ],
            }
          : j
      )
    );
    if (client) {
      setClients((prev) =>
        prev.map((c) => (c.id === client.id ? { ...c, lastContactedAt: TODAY, lastContactedById: currentUserId } : c))
      );
    }
    showToast(`Chase logged for ${client?.name || 'client'}`, async () => {
      await supabase.from('jobs').update({ status: jobSnapshot.status }).eq('id', jobId);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? jobSnapshot : j)));
      if (clientSnapshot) {
        setClients((prev) => prev.map((c) => (c.id === clientSnapshot.id ? clientSnapshot : c)));
      }
    });
  };

  const handleToggleChecklist = (jobId, taskId) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, checklist: j.checklist.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) } : j
      )
    );
  };

  const handleAddChecklistItem = (jobId, title) => {
    if (!title.trim()) return;
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, checklist: [...j.checklist, { id: `custom-${Date.now()}`, title: title.trim(), done: false, custom: true }] }
          : j
      )
    );
    showToast('Added custom checklist task');
  };

  const handleAddNote = (jobId, text) => {
    if (!text.trim()) return;
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              activityLog: [
                { id: `act-${Date.now()}`, type: 'note', userId: currentUserId, message: text.trim(), date: `${TODAY} ${nowTime}` },
                ...(j.activityLog || []),
              ],
            }
          : j
      )
    );
    showToast('Internal note added');
  };

  const handleCopy = (value, label) => {
    if (!value || value === '—') return;
    try {
      navigator.clipboard.writeText(value);
    } catch {
      // ignore sandbox error
    }
    showToast(`Copied ${label}`);
  };

  // --- Billing Actions (Supabase + local state fallback) ---
  const handleMarkInvoicePaid = async (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target) return;
    const snapshot = { ...target };

    const { error } = await supabase
      .from('invoices')
      .update({ status: 'paid', amount_paid: target.amount_gross, date_paid: TODAY })
      .eq('id', invId);
    if (error) {
      showToast(`Invoice update failed: ${error.message}`);
      return;
    }

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId ? { ...inv, status: 'paid', amount_paid: inv.amount_gross, date_paid: TODAY } : inv
      )
    );
    showToast(`Marked ${target.invoice_ref} as Paid`, async () => {
      await supabase
        .from('invoices')
        .update({ status: snapshot.status, amount_paid: snapshot.amount_paid, date_paid: snapshot.date_paid || null })
        .eq('id', invId);
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleRevertInvoicePayment = async (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target) return;
    const snapshot = { ...target };
    const nextStatus = target.due_date && target.due_date < TODAY ? 'overdue' : 'raised';

    const { error } = await supabase
      .from('invoices')
      .update({ status: nextStatus, amount_paid: 0, date_paid: null })
      .eq('id', invId);
    if (error) {
      showToast(`Revert failed: ${error.message}`);
      return;
    }

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId ? { ...inv, status: nextStatus, amount_paid: 0, date_paid: '' } : inv
      )
    );
    showToast(`Reverted ${target.invoice_ref} to ${nextStatus === 'overdue' ? 'Overdue' : 'Raised'}`, async () => {
      await supabase
        .from('invoices')
        .update({ status: snapshot.status, amount_paid: snapshot.amount_paid, date_paid: snapshot.date_paid || null })
        .eq('id', invId);
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleIssueCreditNote = async (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target || target.status === 'credit_note' || target.status === 'credited') return;
    const cnCount = invoices.filter((i) => i.status === 'credit_note').length + 1;
    const cnRef = `CN-${TODAY.slice(0, 4)}-${String(cnCount).padStart(4, '0')}`;

    const cnPayload = {
      invoice_ref: cnRef,
      client_id: target.client_id,
      job_id: target.job_id || null,
      description: `Credit Note reversing ${target.invoice_ref}`,
      amount_net: -Math.abs(Number(target.amount_net) || 0),
      vat_amount: -Math.abs(Number(target.vat_amount) || 0),
      amount_gross: -Math.abs(Number(target.amount_gross) || 0),
      amount_paid: 0,
      status: 'credit_note',
      date_raised: TODAY,
      due_date: TODAY,
      payment_method: target.payment_method || 'bacs',
    };

    const { data, error } = await supabase.from('invoices').insert([cnPayload]).select().single();
    if (error) {
      showToast(`Credit note failed: ${error.message}`);
      return;
    }

    await supabase.from('invoices').update({ status: 'credited' }).eq('id', invId);

    const creditNote = {
      ...mapInvoiceFromDb(data),
      line_items: (target.line_items?.length
        ? target.line_items
        : [{ id: 'li-cn', description: target.description, qty: 1, unitPrice: target.amount_net, vatRate: target.vat_amount > 0 ? 20 : 0 }]
      ).map((li, i) => ({ ...li, id: `li-cn-${i}`, unitPrice: -Math.abs(Number(li.unitPrice) || 0) })),
      related_invoice_ref: target.invoice_ref,
    };

    setInvoices((prev) => [
      creditNote,
      ...prev.map((inv) => (inv.id === invId ? { ...inv, status: 'credited', related_invoice_ref: cnRef } : inv)),
    ]);
    showToast(`Issued ${cnRef} against ${target.invoice_ref}`);
  };

  const handleLogPartPayment = async (invId, amount) => {
    const add = Number(amount);
    if (!add || add <= 0) return;
    const target = invoices.find((i) => i.id === invId);
    if (!target) return;
    const snapshot = { ...target };
    const newPaid = Math.min(target.amount_gross, Number(target.amount_paid || 0) + add);
    const isPaid = newPaid >= target.amount_gross;
    const nextStatus = isPaid ? 'paid' : 'part_paid';
    const nextDatePaid = isPaid ? TODAY : target.date_paid || TODAY;

    const { error } = await supabase
      .from('invoices')
      .update({ amount_paid: newPaid, status: nextStatus, date_paid: nextDatePaid })
      .eq('id', invId);
    if (error) {
      showToast(`Payment update failed: ${error.message}`);
      return;
    }

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId ? { ...inv, amount_paid: newPaid, status: nextStatus, date_paid: nextDatePaid } : inv
      )
    );
    showToast(`Logged payment of ${formatGBP(add)} on ${target.invoice_ref}`, async () => {
      await supabase
        .from('invoices')
        .update({ amount_paid: snapshot.amount_paid, status: snapshot.status, date_paid: snapshot.date_paid || null })
        .eq('id', invId);
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleSaveInvoice = async (data, editingId = null) => {
    if (editingId) {
      const dbPatch = {
        client_id: data.client_id,
        job_id: data.job_id || null,
        description: data.description,
        amount_net: data.amount_net,
        vat_amount: data.vat_amount,
        amount_gross: data.amount_gross,
        amount_paid: data.amount_paid,
        status: data.status,
        due_date: data.due_date,
        date_paid: data.date_paid || null,
        payment_method: data.payment_method,
      };
      const { error } = await supabase.from('invoices').update(dbPatch).eq('id', editingId);
      if (error) {
        showToast(`Invoice save failed: ${error.message}`);
        return;
      }
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === editingId ? { ...inv, ...data, status: getEffectiveInvoiceStatus(data) } : inv))
      );
      showToast(`Updated invoice ${data.invoice_ref || ''}`);
    } else {
      const nextNum = invoices.filter((i) => i.status !== 'credit_note').length + 1;
      const invoiceRef = `INV-${TODAY.slice(0, 4)}-${String(nextNum).padStart(4, '0')}`;
      const dbInsert = {
        invoice_ref: invoiceRef,
        client_id: data.client_id,
        job_id: data.job_id || null,
        description: data.description,
        amount_net: data.amount_net,
        vat_amount: data.vat_amount,
        amount_gross: data.amount_gross,
        amount_paid: data.amount_paid,
        status: data.status,
        date_raised: data.date_raised || TODAY,
        due_date: data.due_date,
        date_paid: data.date_paid || null,
        payment_method: data.payment_method,
      };
      const { data: inserted, error } = await supabase.from('invoices').insert([dbInsert]).select().single();
      if (error) {
        showToast(`Invoice creation failed: ${error.message}`);
        return;
      }
      const mapped = {
        ...mapInvoiceFromDb(inserted),
        line_items: data.line_items || [],
        related_invoice_ref: null,
      };
      setInvoices((prev) => [mapped, ...prev]);
      showToast(`Created ${invoiceRef} (${formatGBP(mapped.amount_gross)})`);
    }
    setInvoiceModalState(null);
  };

  const requestDeleteInvoice = (inv) => {
    setConfirmDelete({
      title: `Delete Draft ${inv.invoice_ref}?`,
      message: `This will permanently delete the draft invoice for ${formatGBP(inv.amount_gross)}.`,
      onConfirm: async () => {
        const { error } = await supabase.from('invoices').delete().eq('id', inv.id);
        if (error) {
          showToast(`Delete failed: ${error.message}`);
          setConfirmDelete(null);
          return;
        }
        setInvoices((prev) => prev.filter((i) => i.id !== inv.id));
        setConfirmDelete(null);
        showToast(`Deleted ${inv.invoice_ref}`);
      },
    });
  };

  // --- CSV Exports ---
  const handleExportClientsCsv = () => {
    const rows = clients.map((c) => [
      c.name, c.entityType, c.companyNumber === '—' ? '' : c.companyNumber, c.utr === '—' ? '' : c.utr,
      c.vatNumber === '—' ? '' : c.vatNumber, c.payeRef === '—' ? '' : c.payeRef, c.yearEnd, c.vatStagger,
      c.mtdEnabled, c.payrollFrequency, c.contactName === '—' ? '' : c.contactName,
      c.contactEmail === '—' ? '' : c.contactEmail, c.contactPhone === '—' ? '' : c.contactPhone,
      c.address || '', c.aml_risk_level, c.aml_check_done_at, c.aml_next_review_date, c.bio_id_stored,
      c.bio_id_provider_or_ref, c.notes || '',
    ]);
    downloadCsvFile(`practicepulse-clients-${TODAY}.csv`, CSV_HEADERS, rows);
    showToast(`Exported ${clients.length} clients to CSV`);
  };

  const handleExportBillingCsv = (rowsToExport) => {
    const headers = ['invoice_ref', 'client', 'description', 'status', 'net', 'vat', 'gross', 'paid', 'outstanding', 'due_date', 'payment_method', 'related_ref'];
    const rows = rowsToExport.map((inv) => [
      inv.invoice_ref, clients.find((c) => c.id === inv.client_id)?.name || '', inv.description || '',
      inv.status, inv.amount_net, inv.vat_amount, inv.amount_gross, inv.amount_paid,
      getInvoiceOutstanding(inv), inv.due_date || '', getPaymentMethodLabel(inv.payment_method), inv.related_invoice_ref || '',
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
    const headers = ['client', 'service', 'period', 'status', 'chase_date', 'statutory_deadline', 'overridden', 'assignee'];
    const rows = filteredJobs.map((j) => [
      clients.find((c) => c.id === j.clientId)?.name || '',
      getServiceObj(j.serviceType).short,
      j.periodLabel,
      getStatusObj(j.status).label,
      j.chaseDate || '',
      j.statutory_deadline || '',
      j.is_deadline_overridden ? 'Yes' : 'No',
      getUserObj(j.assigneeId).name,
    ]);
    downloadCsvFile(`practicepulse-jobs-${TODAY}.csv`, headers, rows);
    showToast(`Exported ${filteredJobs.length} jobs to CSV`);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'matrix', label: 'Deadline Matrix', icon: Grid3X3 },
    { id: 'jobs', label: 'Job Board', icon: Kanban, badge: kpis.overdue > 0 ? kpis.overdue : null },
    { id: 'clients', label: 'Clients', icon: Users, badge: clients.filter((c) => c.isActive !== false).length || null },
    { id: 'billing', label: 'Billing & Fees', icon: Receipt, badge: invoices.filter((i) => i.status === 'overdue').length || null },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #invoice-print-area, #invoice-print-area * { visibility: visible !important; }
          #invoice-print-area {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 24px !important;
            border: none !important;
            box-shadow: none !important;
            background: white !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden no-print" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`no-print fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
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
                  if (item.id === 'clients') {
                    setSelectedClientId(null);
                    setFocusAmlOnClient(false);
                  }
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
              {clients.filter((c) => c.isActive !== false).length} Active Clients
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="no-print flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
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

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowQuickSearch(true)}
              className="hidden md:inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 hover:border-slate-300 hover:bg-white transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick search...</span>
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">⌘K</kbd>
            </button>
            <button
              onClick={() => setShowNewJobModal(true)}
              disabled={clients.filter((c) => c.isActive !== false).length === 0}
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" /> New Job
            </button>
            <button
              onClick={() => setShowNewClientModal(true)}
              className="hidden items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" /> New Client
            </button>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <Avatar userId={currentUserId} size="xs" />
              <select
                value={currentUserId}
                onChange={(e) => {
                  setCurrentUserId(e.target.value);
                  showToast(`Switched view to ${getUserObj(e.target.value).name}`);
                }}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {TEAM_MEMBERS.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </select>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {loading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
              <span className="text-xs font-medium">Loading practice data from Supabase...</span>
            </div>
          ) : (
            <>
              {activeNav === 'dashboard' && (
                <DashboardView
                  jobs={jobs.filter((j) => activeClientIds.has(j.clientId))}
                  clients={clients.filter((c) => c.isActive !== false)}
                  invoices={invoices}
                  kpis={kpis}
                  currentUser={currentUser}
                  onSelectJob={setSelectedJobId}
                  onOpenClientAml={(cid) => {
                    setSelectedClientId(cid);
                    setFocusAmlOnClient(true);
                    setActiveNav('clients');
                  }}
                  onLogChase={handleLogChase}
                  onRaiseFee={(job) =>
                    setInvoiceModalState({
                      mode: 'create',
                      preset: {
                        client_id: job.clientId,
                        job_id: job.id,
                        description: `${getServiceObj(job.serviceType).short} — ${job.periodLabel}`,
                      },
                    })
                  }
                  onJumpToBilling={() => {
                    setBillingFilters({ search: '', status: 'all', clientId: 'all', overdueOnly: false });
                    setActiveNav('billing');
                  }}
                  onJumpToJobs={(patch) => {
                    setJobFilters({ search: '', service: 'all', assignee: 'all', status: 'all', overdueOnly: false, ...patch });
                    setActiveNav('jobs');
                  }}
                  onOpenNewClient={() => setShowNewClientModal(true)}
                />
              )}

              {activeNav === 'matrix' && (
                <DeadlineMatrixView
                  jobs={jobs}
                  clients={clients.filter((c) => c.isActive !== false)}
                  filters={matrixFilters}
                  setFilters={setMatrixFilters}
                  onSelectJob={setSelectedJobId}
                  onExportCsv={handleExportMatrixCsv}
                  onSelectClient={(cid) => {
                    setSelectedClientId(cid);
                    setFocusAmlOnClient(false);
                    setActiveNav('clients');
                  }}
                />
              )}

              {activeNav === 'jobs' && (
                <JobBoardView
                  jobs={jobs}
                  clients={clients}
                  viewMode={jobBoardView}
                  setViewMode={setJobBoardView}
                  filters={jobFilters}
                  setFilters={setJobFilters}
                  onSelectJob={setSelectedJobId}
                  onStatusChange={handleStatusChange}
                  onDeleteJob={requestDeleteJob}
                  onExportCsv={handleExportJobsCsv}
                  onOpenNewJob={() => setShowNewJobModal(true)}
                />
              )}

              {activeNav === 'clients' && (
                selectedClient ? (
                  <ClientDetailView
                    client={selectedClient}
                    jobs={jobs.filter((j) => j.clientId === selectedClient.id)}
                    invoices={invoices.filter((i) => i.client_id === selectedClient.id)}
                    focusAml={focusAmlOnClient}
                    onBack={() => {
                      setSelectedClientId(null);
                      setFocusAmlOnClient(false);
                    }}
                    onSelectJob={setSelectedJobId}
                    onCopy={handleCopy}
                    onSyncCompaniesHouse={(coNum) => handleSyncCompaniesHouse(selectedClient.id, coNum)}
                    onPreviewInvoice={setPreviewInvoice}
                    onMarkInvoicePaid={handleMarkInvoicePaid}
                    onRevertInvoicePayment={handleRevertInvoicePayment}
                    onIssueCreditNote={handleIssueCreditNote}
                    onEditInvoice={(inv) => setInvoiceModalState({ mode: 'edit', invoice: inv })}
                    onDeleteInvoice={requestDeleteInvoice}
                    onDeleteClient={() => requestDeleteClient(selectedClient)}
                    onOpenNewInvoice={() =>
                      setInvoiceModalState({
                        mode: 'create',
                        preset: { client_id: selectedClient.id, job_id: null, description: `Accountancy Fee — ${selectedClient.name}` },
                      })
                    }
                    onUpdateClient={(patch, msg) => handleUpdateClientPatch(selectedClient.id, patch, msg)}
                  />
                ) : (
                  <ClientsDirectoryView
                    clients={clients}
                    jobs={jobs}
                    invoices={invoices}
                    search={clientSearch}
                    setSearch={setClientSearch}
                    entityFilter={clientEntityFilter}
                    setEntityFilter={setClientEntityFilter}
                    showArchived={showArchivedClients}
                    setShowArchived={setShowArchivedClients}
                    onSelectClient={(cid) => {
                      setSelectedClientId(cid);
                      setFocusAmlOnClient(false);
                    }}
                    onOpenCsvWizard={() => {
                      setSettingsTab('csv');
                      setActiveNav('settings');
                    }}
                    onExportCsv={handleExportClientsCsv}
                    onOpenNewClient={() => setShowNewClientModal(true)}
                  />
                )
              )}

              {activeNav === 'billing' && (
                <BillingView
                  invoices={invoices}
                  clients={clients}
                  filters={billingFilters}
                  setFilters={setBillingFilters}
                  onPreviewInvoice={setPreviewInvoice}
                  onMarkPaid={handleMarkInvoicePaid}
                  onRevertPayment={handleRevertInvoicePayment}
                  onIssueCreditNote={handleIssueCreditNote}
                  onLogPartPayment={handleLogPartPayment}
                  onEditInvoice={(inv) => setInvoiceModalState({ mode: 'edit', invoice: inv })}
                  onDeleteInvoice={requestDeleteInvoice}
                  onExportCsv={handleExportBillingCsv}
                  onOpenNewInvoice={() =>
                    setInvoiceModalState({ mode: 'create', preset: { client_id: clients[0]?.id || '', job_id: null, description: '' } })
                  }
                  onSelectClient={(cid) => {
                    setSelectedClientId(cid);
                    setFocusAmlOnClient(false);
                    setActiveNav('clients');
                  }}
                />
              )}

              {activeNav === 'settings' && (
                <SettingsView
                  tab={settingsTab}
                  setTab={setSettingsTab}
                  templates={templates}
                  setTemplates={setTemplates}
                  firmSettings={firmSettings}
                  setFirmSettings={setFirmSettings}
                  clients={clients}
                  onImportClients={handleImportClients}
                  onExportCsv={handleExportClientsCsv}
                  showToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Job Slide-Over Drawer */}
      {selectedJob && (
        <JobDrawer
          job={selectedJob}
          client={clients.find((c) => c.id === selectedJob.clientId)}
          linkedInvoice={invoices.find((i) => i.job_id === selectedJob.id && i.status !== 'credit_note') || null}
          onClose={() => setSelectedJobId(null)}
          onStatusChange={(st) => handleStatusChange(selectedJob.id, st)}
          onUpdateJob={(patch) => updateJob(selectedJob.id, patch)}
          onDeleteJob={() => requestDeleteJob(selectedJob)}
          onToggleChecklist={(tid) => handleToggleChecklist(selectedJob.id, tid)}
          onAddChecklistItem={(title) => handleAddChecklistItem(selectedJob.id, title)}
          onLogChase={() => handleLogChase(selectedJob.id)}
          onAddNote={(txt) => handleAddNote(selectedJob.id, txt)}
          onOpenClient={() => {
            setSelectedClientId(selectedJob.clientId);
            setFocusAmlOnClient(false);
            setSelectedJobId(null);
            setActiveNav('clients');
          }}
          onRaiseFee={() =>
            setInvoiceModalState({
              mode: 'create',
              preset: {
                client_id: selectedJob.clientId,
                job_id: selectedJob.id,
                description: `${getServiceObj(selectedJob.serviceType).short} — ${selectedJob.periodLabel}`,
              },
            })
          }
          showToast={showToast}
        />
      )}

      {/* Invoice PDF / Print Preview Modal */}
      {previewInvoice && (
        <InvoicePreviewModal
          invoice={previewInvoice}
          client={clients.find((c) => c.id === previewInvoice.client_id)}
          firmSettings={firmSettings}
          onClose={() => setPreviewInvoice(null)}
        />
      )}

      {/* Multi-Line Create / Edit Invoice Modal */}
      {invoiceModalState && (
        <InvoiceModal
          clients={clients}
          jobs={jobs}
          mode={invoiceModalState.mode}
          preset={invoiceModalState.preset}
          invoice={invoiceModalState.invoice}
          defaultPaymentTermsDays={firmSettings.defaultPaymentTermsDays}
          onClose={() => setInvoiceModalState(null)}
          onSave={handleSaveInvoice}
        />
      )}

      {/* New Client Modal with Live Companies House Lookup */}
      {showNewClientModal && (
        <NewClientModal
          onClose={() => setShowNewClientModal(false)}
          onCreate={handleCreateClient}
        />
      )}

      {/* New Job Modal */}
      {showNewJobModal && (
        <NewJobModal
          clients={clients.filter((c) => c.isActive !== false)}
          onClose={() => setShowNewJobModal(false)}
          onCreate={handleCreateJob}
        />
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="no-print fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setConfirmDelete(null)} />
          <div className="relative z-10 w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-4 text-xs">
            <div className="flex items-center gap-2 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-sm font-bold text-slate-900">{confirmDelete.title}</h3>
            </div>
            <p className="text-slate-600">{confirmDelete.message}</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={confirmDelete.onConfirm} className="rounded-lg bg-rose-600 px-3.5 py-1.5 font-semibold text-white hover:bg-rose-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Quick Search (Cmd/Ctrl + K) */}
      {showQuickSearch && (
        <QuickSearchModal
          clients={clients}
          jobs={jobs}
          invoices={invoices}
          onClose={() => setShowQuickSearch(false)}
          onSelectClient={(cid) => {
            setSelectedClientId(cid);
            setFocusAmlOnClient(false);
            setActiveNav('clients');
            setShowQuickSearch(false);
          }}
          onSelectJob={(jid) => {
            setSelectedJobId(jid);
            setShowQuickSearch(false);
          }}
          onSelectInvoice={(inv) => {
            setBillingFilters({ search: inv.invoice_ref, status: 'all', clientId: 'all', overdueOnly: false });
            setActiveNav('billing');
            setShowQuickSearch(false);
          }}
        />
      )}

      {/* 5-Second Undo Toast */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-[70] flex items-center gap-3 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl border border-slate-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button
              onClick={() => {
                toast.undoAction();
                setToast(null);
              }}
              className="ml-1 inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 text-[11px] font-bold text-amber-300 hover:bg-white/25 transition-colors"
            >
              <Undo2 className="h-3 w-3" /> Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// INVOICE PDF / PRINT PREVIEW MODAL
// ============================================================
function InvoicePreviewModal({ invoice, client, firmSettings, onClose }) {
  const isCreditNote = invoice.status === 'credit_note';
  const isPaid = invoice.status === 'paid';
  const isVoid = invoice.status === 'credited';
  const balanceDue = getInvoiceOutstanding(invoice);
  const lineItems = invoice.line_items?.length
    ? invoice.line_items
    : [{ id: 'li-fallback', description: invoice.description, qty: 1, unitPrice: invoice.amount_net, vatRate: invoice.vat_amount > 0 ? 20 : 0 }];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 overflow-y-auto">
      <div className="no-print fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="no-print flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <FileText className="h-4 w-4 text-indigo-600" />
            <span>{isCreditNote ? 'Credit Note' : 'Invoice / Fee Note'} Preview — {invoice.invoice_ref}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm">
              <Printer className="h-3.5 w-3.5" /> Download PDF / Print
            </button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div id="invoice-print-area" className="relative p-8 sm:p-10 bg-white text-slate-900">
          {isPaid && (
            <div className="pointer-events-none absolute right-10 top-10 rotate-[-12deg] rounded-xl border-4 border-emerald-600/80 px-5 py-1.5 text-3xl font-black tracking-widest text-emerald-600/80 opacity-85">
              PAID
            </div>
          )}
          {isVoid && (
            <div className="pointer-events-none absolute right-10 top-10 rotate-[-12deg] rounded-xl border-4 border-slate-500/80 px-4 py-1.5 text-2xl font-black tracking-widest text-slate-500/80 opacity-85">
              CREDITED / VOID
            </div>
          )}

          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-6">
            <div>
              <div className="text-xl font-black tracking-tight text-indigo-700">{firmSettings.firmName}</div>
              {firmSettings.address && <div className="mt-1 text-xs text-slate-500 whitespace-pre-line">{firmSettings.address}</div>}
              {(firmSettings.email || firmSettings.phone) && (
                <div className="mt-1 text-xs text-slate-500">{[firmSettings.email, firmSettings.phone].filter(Boolean).join(' • ')}</div>
              )}
              {firmSettings.vatNumber && <div className="mt-1 text-[11px] font-semibold text-slate-600">VAT No: {firmSettings.vatNumber}</div>}
              {firmSettings.companyReg && <div className="text-[11px] text-slate-500">Company Reg: {firmSettings.companyReg}</div>}
            </div>
            <div className="text-right">
              <div className="text-2xl font-black uppercase tracking-tight text-slate-900">{isCreditNote ? 'CREDIT NOTE' : 'INVOICE'}</div>
              <div className="mt-1 text-sm font-bold text-slate-700 tabular-nums">{invoice.invoice_ref}</div>
              {invoice.related_invoice_ref && (
                <div className="text-[11px] text-slate-500">
                  {isCreditNote ? `Reverses: ${invoice.related_invoice_ref}` : `Credited by: ${invoice.related_invoice_ref}`}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 text-xs">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bill To</div>
              <div className="mt-1 text-sm font-bold text-slate-900">{client?.name}</div>
              {client?.contactName && client.contactName !== '—' && <div className="text-slate-600">Attn: {client.contactName}</div>}
              {client?.address && <div className="text-slate-500">{client.address}</div>}
              {client?.contactEmail && client.contactEmail !== '—' && <div className="text-slate-500">{client.contactEmail}</div>}
            </div>
            <div className="sm:text-right space-y-1 tabular-nums">
              <div><span className="text-slate-400">Date Raised:</span> <span className="font-semibold text-slate-800">{formatDateShort(invoice.date_raised)}</span></div>
              <div><span className="text-slate-400">Due Date:</span> <span className="font-semibold text-slate-800">{formatDateShort(invoice.due_date)}</span></div>
              {invoice.date_paid && (
                <div><span className="text-slate-400">Date Paid:</span> <span className="font-semibold text-emerald-700">{formatDateShort(invoice.date_paid)}</span></div>
              )}
              <div><span className="text-slate-400">Payment Method:</span> <span className="font-semibold text-slate-800">{getPaymentMethodLabel(invoice.payment_method)}</span></div>
            </div>
          </div>

          <table className="mt-8 w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-2 text-right">Qty</th>
                <th className="py-2.5 px-2 text-right">Unit (£)</th>
                <th className="py-2.5 px-2 text-right">VAT</th>
                <th className="py-2.5 px-3 text-right">Line Net (£)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lineItems.map((li) => {
                const lineNet = (Number(li.qty) || 1) * (Number(li.unitPrice) || 0);
                return (
                  <tr key={li.id}>
                    <td className="py-3 px-3 font-medium text-slate-800">{li.description}</td>
                    <td className="py-3 px-2 text-right tabular-nums text-slate-600">{li.qty}</td>
                    <td className="py-3 px-2 text-right tabular-nums text-slate-600">{formatGBP(li.unitPrice)}</td>
                    <td className="py-3 px-2 text-right tabular-nums text-slate-500">{Number(li.vatRate) === 20 ? '20%' : '0% / Exempt'}</td>
                    <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-900">{formatGBP(lineNet)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-slate-600"><span>Subtotal (Net)</span><span>{formatGBP(invoice.amount_net)}</span></div>
              <div className="flex justify-between text-slate-600"><span>VAT</span><span>{formatGBP(invoice.vat_amount)}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900"><span>Total (Gross)</span><span>{formatGBP(invoice.amount_gross)}</span></div>
              {!isCreditNote && (
                <>
                  <div className="flex justify-between text-emerald-700 font-medium"><span>Amount Paid</span><span>{formatGBP(invoice.amount_paid)}</span></div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-black text-indigo-700"><span>Balance Due</span><span>{formatGBP(balanceDue)}</span></div>
                </>
              )}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bank Details (BACS)</div>
              <div className="mt-1 font-semibold text-slate-800">{firmSettings.bankAccountName}</div>
              <div className="tabular-nums text-slate-600">Sort Code: {firmSettings.sortCode || '—'} • Account: {firmSettings.accountNumber || '—'}</div>
            </div>
            <div className="text-[11px] text-slate-500">{firmSettings.footerText}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// GLOBAL QUICK SEARCH MODAL (Cmd/Ctrl + K)
// ============================================================
function QuickSearchModal({ clients, jobs, invoices, onClose, onSelectClient, onSelectJob, onSelectInvoice }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matchedClients = useMemo(
    () => clients.filter((c) => !q || c.name.toLowerCase().includes(q) || c.contactName.toLowerCase().includes(q)).slice(0, 5),
    [clients, q]
  );
  const matchedJobs = useMemo(
    () =>
      jobs
        .filter((j) => {
          if (!q) return true;
          const cName = clients.find((c) => c.id === j.clientId)?.name || '';
          return j.periodLabel.toLowerCase().includes(q) || cName.toLowerCase().includes(q) || j.serviceType.toLowerCase().includes(q);
        })
        .slice(0, 5),
    [jobs, clients, q]
  );
  const matchedInvoices = useMemo(
    () =>
      invoices
        .filter((inv) => {
          if (!q) return true;
          const cName = clients.find((c) => c.id === inv.client_id)?.name || '';
          return inv.invoice_ref.toLowerCase().includes(q) || (inv.description || '').toLowerCase().includes(q) || cName.toLowerCase().includes(q);
        })
        .slice(0, 4),
    [invoices, clients, q]
  );

  return (
    <div className="no-print fixed inset-0 z-[65] flex items-start justify-center pt-[12vh] p-4">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            type="text"
            placeholder="Jump to any client, job, or invoice..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button onClick={onClose} className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">ESC</button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3 text-xs">
          <div>
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Clients</div>
            {matchedClients.length === 0 ? (
              <div className="px-3 py-2 text-slate-400">No clients match.</div>
            ) : (
              matchedClients.map((c) => (
                <button key={c.id} onClick={() => onSelectClient(c.id)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50">
                  <div>
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-[11px] text-slate-500">{c.entityType} • {c.contactName}</div>
                  </div>
                  <AmlBadge statusId={c.aml_status} />
                </button>
              ))
            )}
          </div>

          <div>
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Jobs</div>
            {matchedJobs.length === 0 ? (
              <div className="px-3 py-2 text-slate-400">No jobs match.</div>
            ) : (
              matchedJobs.map((j) => {
                const c = clients.find((cl) => cl.id === j.clientId);
                return (
                  <button key={j.id} onClick={() => onSelectJob(j.id)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50">
                    <div>
                      <div className="font-semibold text-slate-900">{c?.name} — {j.periodLabel}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">Due {formatDateShort(j.statutory_deadline)}</div>
                    </div>
                    <StatusBadge statusId={j.status} size="xs" />
                  </button>
                );
              })
            )}
          </div>

          <div>
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Invoices & Credit Notes</div>
            {matchedInvoices.length === 0 ? (
              <div className="px-3 py-2 text-slate-400">No invoices match.</div>
            ) : (
              matchedInvoices.map((inv) => {
                const c = clients.find((cl) => cl.id === inv.client_id);
                return (
                  <button key={inv.id} onClick={() => onSelectInvoice(inv)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50">
                    <div>
                      <div className="font-semibold text-slate-900">{inv.invoice_ref} — {c?.name}</div>
                      <div className="text-[11px] text-slate-500">{inv.description}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold tabular-nums">{formatGBP(inv.amount_gross)}</span>
                      <InvoiceStatusBadge statusId={inv.status} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 1. DASHBOARD VIEW
// ============================================================
function DashboardView({ jobs, clients, invoices, kpis, currentUser, onSelectJob, onOpenClientAml, onLogChase, onRaiseFee, onJumpToBilling, onJumpToJobs, onOpenNewClient }) {
  const needsChasing = useMemo(
    () =>
      jobs
        .filter((j) => !isSnoozed(j) && (j.status === 'chase_client' || (j.status === 'waiting_on_client' && (isOverdue(j) || daysFromToday(j.statutory_deadline) <= 14))))
        .sort((a, b) => (a.statutory_deadline || '').localeCompare(b.statutory_deadline || '')),
    [jobs]
  );

  const filedUnbilled = useMemo(() => {
    const billedJobIds = new Set(invoices.filter((i) => i.job_id && i.status !== 'credit_note').map((i) => i.job_id));
    return jobs.filter((j) => j.status === 'filed' && !billedJobIds.has(j.id));
  }, [jobs, invoices]);

  const amlRenewals = useMemo(
    () =>
      clients
        .filter(isAmlDueOrOverdue)
        .sort((a, b) => (a.aml_next_review_date || '0000').localeCompare(b.aml_next_review_date || '0000')),
    [clients]
  );

  const myActiveJobs = useMemo(
    () =>
      jobs
        .filter((j) => j.assigneeId === currentUser.id && j.status !== 'filed')
        .sort((a, b) => (a.statutory_deadline || '').localeCompare(b.statutory_deadline || '')),
    [jobs, currentUser.id]
  );

  const teamWorkload = useMemo(
    () =>
      TEAM_MEMBERS.map((u) => {
        const open = jobs.filter((j) => j.assigneeId === u.id && j.status !== 'filed');
        const overdue = open.filter(isOverdue).length;
        return { ...u, openCount: open.length, overdueCount: overdue };
      }),
    [jobs]
  );

  const kpiCards = [
    { label: 'Overdue', value: kpis.overdue, sub: 'Past statutory due', icon: AlertTriangle, accent: 'text-rose-600 bg-rose-50 border-rose-200', onClick: () => onJumpToJobs({ overdueOnly: true }) },
    { label: 'Due This Month', value: kpis.dueThisMonth, sub: `${MONTH_NAMES[new Date().getMonth()]} deadlines`, icon: Calendar, accent: 'text-indigo-600 bg-indigo-50 border-indigo-200', onClick: () => onJumpToJobs({}) },
    { label: 'Waiting on Client', value: kpis.waitingClient, sub: 'Needs chase / records', icon: PhoneCall, accent: 'text-amber-600 bg-amber-50 border-amber-200', onClick: () => onJumpToJobs({ status: 'waiting_on_client' }) },
    { label: 'Ready for Review', value: kpis.inReview, sub: 'Awaiting sign-off', icon: CheckCircle2, accent: 'text-purple-600 bg-purple-50 border-purple-200', onClick: () => onJumpToJobs({ status: 'in_review' }) },
    { label: 'AML Renewals (30d)', value: kpis.amlDue, sub: 'Overdue or ≤30 days', icon: ShieldAlert, accent: 'text-orange-600 bg-orange-50 border-orange-200', onClick: () => amlRenewals[0] && onOpenClientAml(amlRenewals[0].id) },
    { label: 'Outstanding Fees', value: formatGBP(kpis.outstandingFees), sub: 'Raised & unpaid', icon: PoundSterling, accent: 'text-emerald-600 bg-emerald-50 border-emerald-200', onClick: onJumpToBilling, isCurrency: true },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              onClick={card.onClick}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500 truncate">{card.label}</span>
                <span className={`rounded-lg border p-1 ${card.accent}`}><Icon className="h-3.5 w-3.5" /></span>
              </div>
              <div className={`mt-2.5 font-bold tracking-tight text-slate-900 tabular-nums ${card.isCurrency ? 'text-xl' : 'text-2xl'}`}>{card.value}</div>
              <div className="mt-0.5 text-[10px] text-slate-400">{card.sub}</div>
            </button>
          );
        })}
      </div>

      {clients.length === 0 ? (
        <div className="max-w-xl mx-auto mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Ready for your real data</h2>
          <p className="text-xs text-slate-500">
            Click <strong>New Client</strong> to add your first UK client using your live Companies House API connection, or import a CSV in Settings.
          </p>
          <button onClick={onOpenNewClient} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            <Plus className="h-4 w-4" /> Add Your First Client
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 space-y-6">
            <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Needs Chasing Today</h2>
                  <p className="text-xs text-slate-500">Snoozed jobs are hidden automatically. Check Last Contacted before calling.</p>
                </div>
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 border border-orange-200 tabular-nums">{needsChasing.length}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {needsChasing.length === 0 ? (
                  <div className="px-5 py-6 text-center text-xs text-slate-500">Nothing urgently needing a chase right now.</div>
                ) : (
                  needsChasing.map((job) => {
                    const client = clients.find((c) => c.id === job.clientId);
                    const overdue = isOverdue(job);
                    return (
                      <div key={job.id} onClick={() => onSelectJob(job.id)} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 cursor-pointer">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">{client?.name}</span>
                            <ServiceBadge serviceId={job.serviceType} />
                            {job.is_deadline_overridden && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">Override</span>}
                            {overdue && <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-700 border border-rose-200">Overdue</span>}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                            <span>{job.periodLabel} • Due <span className={overdue ? 'text-rose-600 font-semibold' : ''}>{formatDateShort(job.statutory_deadline)}</span></span>
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              <Clock className="h-2.5 w-2.5" /> {getLastContactedLabel(client)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge statusId={job.status} size="xs" />
                          <button onClick={(e) => onLogChase(job.id, e)} className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">
                            <PhoneCall className="h-3.5 w-3.5" /> Log Chase
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/70 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <PoundSterling className="h-4 w-4 text-emerald-700" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">Filed — Not Yet Billed</h2>
                    <p className="text-[11px] text-slate-500">Completed jobs without a linked invoice</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 tabular-nums">{filedUnbilled.length}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {filedUnbilled.length === 0 ? (
                  <div className="px-5 py-4 text-xs text-slate-500">All filed jobs have been billed.</div>
                ) : (
                  filedUnbilled.map((job) => {
                    const client = clients.find((c) => c.id === job.clientId);
                    return (
                      <div key={job.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">{client?.name}</span>
                            <ServiceBadge serviceId={job.serviceType} />
                          </div>
                          <div className="text-xs text-slate-500">{job.periodLabel} • Filed</div>
                        </div>
                        <button onClick={() => onRaiseFee(job)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm">
                          <Plus className="h-3.5 w-3.5" /> Raise Fee
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900 mb-3">Team Workload (Open Jobs)</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {teamWorkload.map((member) => (
                  <button key={member.id} onClick={() => onJumpToJobs({ assignee: member.id })} className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-3 text-left hover:border-indigo-300 hover:bg-white transition-colors">
                    <div className="flex items-center gap-2">
                      <Avatar userId={member.id} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-900">{member.name}</div>
                        <div className="truncate text-[10px] text-slate-400">{member.role}</div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-lg font-bold text-slate-900 tabular-nums">{member.openCount} <span className="text-[11px] font-normal text-slate-500">open</span></span>
                      {member.overdueCount > 0 && <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">{member.overdueCount} overdue</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-orange-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b border-orange-100 bg-orange-50/70 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-orange-600" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">AML & ID Renewals</h2>
                    <p className="text-[11px] text-slate-500">Overdue or due within 30 days</p>
                  </div>
                </div>
                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-800 tabular-nums">{amlRenewals.length}</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {amlRenewals.length === 0 ? (
                  <div className="px-5 py-6 text-center text-xs text-slate-400">All AML reviews are up to date.</div>
                ) : (
                  amlRenewals.map((c) => {
                    const diff = daysFromToday(c.aml_next_review_date);
                    return (
                      <button key={c.id} onClick={() => onOpenClientAml(c.id)} className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left hover:bg-orange-50/40 transition-colors">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-900">{c.name}</div>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                            <span className={diff < 0 ? 'font-semibold text-rose-600' : 'text-amber-700'}>
                              Review: {c.aml_next_review_date ? formatDateShort(c.aml_next_review_date) : 'Not set'}
                            </span>
                            {!c.bio_id_stored && <span className="text-rose-600 font-medium">• No Bio ID</span>}
                          </div>
                        </div>
                        <AmlBadge statusId={c.aml_status} />
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">My Active Jobs</h2>
                  <p className="text-xs text-slate-500">Assigned to {currentUser.name}</p>
                </div>
                <Avatar userId={currentUser.id} size="sm" />
              </div>
              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {myActiveJobs.length === 0 ? (
                  <div className="px-5 py-6 text-center text-xs text-slate-400">No active jobs assigned.</div>
                ) : (
                  myActiveJobs.map((job) => {
                    const client = clients.find((c) => c.id === job.clientId);
                    return (
                      <button key={job.id} onClick={() => onSelectJob(job.id)} className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left hover:bg-slate-50">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-900">{client?.name}</div>
                          <div className="text-[11px] text-slate-500 tabular-nums">{getServiceObj(job.serviceType).short} • Due {formatDateShort(job.statutory_deadline)}</div>
                        </div>
                        <StatusBadge statusId={job.status} size="xs" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// 2. MASTER DEADLINE MATRIX
// ============================================================
function DeadlineMatrixView({ jobs, clients, filters, setFilters, onSelectJob, onExportCsv, onSelectClient }) {
  const columns = [
    { id: 'accounts', label: 'Accounts & CT600' },
    { id: 'cs01', label: 'CS01' },
    { id: 'vat', label: 'VAT Return' },
    { id: 'mtd', label: 'MTD Quarterly' },
    { id: 'payroll', label: 'Payroll' },
  ];

  const getCellJob = (clientId, serviceType) => {
    const matches = jobs.filter((j) => j.clientId === clientId && j.serviceType === serviceType);
    if (!matches.length) return null;
    const open = matches.filter((j) => j.status !== 'filed').sort((a, b) => (a.statutory_deadline || '').localeCompare(b.statutory_deadline || ''));
    return open.length ? open[0] : matches.sort((a, b) => (b.statutory_deadline || '').localeCompare(a.statutory_deadline || ''))[0];
  };

  const monthOptions = useMemo(() => {
    const set = new Set();
    jobs.forEach((j) => {
      if (j.statutory_deadline && j.statutory_deadline.length >= 7) set.add(j.statutory_deadline.slice(0, 7));
    });
    return Array.from(set).sort();
  }, [jobs]);

  const visibleColumns = filters.service === 'all' ? columns : columns.filter((c) => c.id === filters.service);

  const filteredClients = clients.filter((c) => {
    if (filters.search && !c.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.assignee !== 'all' && c.accountManagerId !== filters.assignee) return false;
    if (filters.dueMonth !== 'all' || filters.status !== 'all') {
      const clientJobs = jobs.filter((j) => j.clientId === c.id);
      const matchMonth = filters.dueMonth === 'all' || clientJobs.some((j) => j.statutory_deadline?.startsWith(filters.dueMonth));
      const matchStatus = filters.status === 'all' || clientJobs.some((j) => j.status === filters.status);
      if (!matchMonth || !matchStatus) return false;
    }
    return true;
  });

  const clearFilters = () => setFilters({ search: '', assignee: 'all', service: 'all', dueMonth: 'all', status: 'all' });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[180px] flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search active client..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <select value={filters.assignee} onChange={(e) => setFilters((f) => ({ ...f, assignee: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Managers</option>
            {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <select value={filters.service} onChange={(e) => setFilters((f) => ({ ...f, service: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Services</option>
            {columns.map((col) => <option key={col.id} value={col.id}>{col.label}</option>)}
          </select>
          <select value={filters.dueMonth} onChange={(e) => setFilters((f) => ({ ...f, dueMonth: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Months</option>
            {monthOptions.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <button onClick={() => onExportCsv(filteredClients)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filteredClients.length === 0 ? (
          <EmptyState title="No clients match these filters" description="Add a client or try clearing your search and status filters." onClear={clients.length ? clearFilters : undefined} />
        ) : (
          <div className="overflow-auto max-h-[70vh]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-20 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 shadow-sm">
                <tr className="border-b border-slate-200">
                  <th className="sticky left-0 z-30 min-w-[220px] border-r border-slate-200 bg-slate-50 px-4 py-3">Client</th>
                  {visibleColumns.map((col) => (
                    <th key={col.id} className="min-w-[165px] px-3 py-3 text-center bg-slate-50">{col.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/70">
                    <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-4 py-3">
                      <button onClick={() => onSelectClient(client.id)} className="text-left hover:text-indigo-600">
                        <div className="font-semibold text-slate-900">{client.name}</div>
                        <div className="mt-0.5 text-[11px] text-slate-400">YE {client.yearEnd}</div>
                      </button>
                    </td>
                    {visibleColumns.map((col) => {
                      const job = getCellJob(client.id, col.id);
                      if (!job) return <td key={col.id} className="px-3 py-3 text-center text-slate-300">—</td>;
                      const s = getStatusObj(job.status);
                      const overdue = isOverdue(job);
                      return (
                        <td key={col.id} className="px-2 py-2 text-center">
                          <button
                            onClick={() => onSelectJob(job.id)}
                            className={`inline-flex w-full flex-col items-center justify-center rounded-lg border px-2 py-1.5 transition-all hover:shadow-sm ${overdue ? 'border-rose-300 bg-rose-50/70' : s.badgeClass}`}
                          >
                            <span className={`flex items-center gap-1 font-semibold tabular-nums ${overdue ? 'text-rose-700' : ''}`}>
                              {formatDateShort(job.statutory_deadline)}
                              {job.is_deadline_overridden && (
                                <span className="rounded bg-amber-200/80 px-1 py-0 text-[9px] font-bold text-amber-900">Override</span>
                              )}
                            </span>
                            <span className="mt-0.5 text-[10px] opacity-85">{s.label}</span>
                          </button>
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
    </div>
  );
}

// ============================================================
// 3. JOB BOARD (LIST + KANBAN)
// ============================================================
function JobBoardView({ jobs, clients, viewMode, setViewMode, filters, setFilters, onSelectJob, onStatusChange, onDeleteJob, onExportCsv, onOpenNewJob }) {
  const [sortBy, setSortBy] = useState('deadline');

  const filteredJobs = useMemo(() => {
    const list = jobs.filter((j) => {
      const client = clients.find((c) => c.id === j.clientId);
      if (filters.search && !client?.name.toLowerCase().includes(filters.search.toLowerCase()) && !j.periodLabel.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.service !== 'all' && j.serviceType !== filters.service) return false;
      if (filters.assignee !== 'all' && j.assigneeId !== filters.assignee) return false;
      if (filters.status !== 'all' && j.status !== filters.status) return false;
      if (filters.overdueOnly && !isOverdue(j)) return false;
      return true;
    });
    return list.sort((a, b) =>
      sortBy === 'chase'
        ? (a.chaseDate || '').localeCompare(b.chaseDate || '')
        : (a.statutory_deadline || '').localeCompare(b.statutory_deadline || '')
    );
  }, [jobs, clients, filters, sortBy]);

  const clearFilters = () => setFilters({ search: '', service: 'all', assignee: 'all', status: 'all', overdueOnly: false });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[180px] flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search client or period..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <select value={filters.service} onChange={(e) => setFilters((f) => ({ ...f, service: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Services</option>
            {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}
          </select>
          <select value={filters.assignee} onChange={(e) => setFilters((f) => ({ ...f, assignee: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Staff</option>
            {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={filters.overdueOnly} onChange={(e) => setFilters((f) => ({ ...f, overdueOnly: e.target.checked }))} className="rounded border-slate-300 text-rose-600" />
            Overdue only
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => onExportCsv(filteredJobs)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button onClick={onOpenNewJob} disabled={clients.length === 0} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">
            <Plus className="h-3.5 w-3.5" /> New Job
          </button>
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            <button onClick={() => setViewMode('list')} className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${viewMode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
              <ListIcon className="h-3.5 w-3.5" /> List
            </button>
            <button onClick={() => setViewMode('kanban')} className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
              <Kanban className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <EmptyState title="No jobs match your filters" description="Create a new job, sync a client with Companies House, or adjust your filters." onClear={jobs.length ? clearFilters : undefined} />
        </div>
      ) : viewMode === 'list' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Client / Period</th>
                  <th className="px-3 py-3">Service</th>
                  <th className="px-3 py-3">Quick Status</th>
                  <th className="px-3 py-3 cursor-pointer" onClick={() => setSortBy('chase')}>Chase <ArrowUpDown className="inline h-3 w-3" /></th>
                  <th className="px-3 py-3 cursor-pointer" onClick={() => setSortBy('deadline')}>Statutory Due <ArrowUpDown className="inline h-3 w-3" /></th>
                  <th className="px-3 py-3">Assignee</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJobs.map((job) => {
                  const client = clients.find((c) => c.id === job.clientId);
                  const overdue = isOverdue(job);
                  return (
                    <tr key={job.id} onClick={() => onSelectJob(job.id)} className="cursor-pointer hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900">
                          {client?.name || 'Unknown client'}
                          {isSnoozed(job) && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                              <BellOff className="h-2.5 w-2.5" /> Snoozed {formatDateShort(job.next_follow_up_date)}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">{job.periodLabel}</div>
                      </td>
                      <td className="px-3 py-3"><ServiceBadge serviceId={job.serviceType} /></td>
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={job.status}
                          onChange={(e) => onStatusChange(job.id, e.target.value)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${getStatusObj(job.status).badgeClass}`}
                        >
                          {STATUSES.map((s) => <option key={s.id} value={s.id} className="bg-white text-slate-800">{s.label}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600">{formatDateShort(job.chaseDate)}</td>
                      <td className={`px-3 py-3 tabular-nums font-semibold ${overdue ? 'text-rose-600' : 'text-slate-800'}`}>
                        {formatDateShort(job.statutory_deadline)}
                        {job.is_deadline_overridden && (
                          <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800 border border-amber-200">Override</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <Avatar userId={job.assigneeId} size="xs" />
                          <span>{getUserObj(job.assigneeId).name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => onDeleteJob(job)} className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-600 hover:border-rose-200" title="Delete job">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map((status) => {
            const colJobs = filteredJobs.filter((j) => j.status === status.id);
            return (
              <div key={status.id} className={`flex w-72 shrink-0 flex-col rounded-xl border border-slate-200 border-t-4 bg-slate-100/70 ${status.headerBorder}`}>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-xs font-bold text-slate-800">{status.label}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 border border-slate-200 tabular-nums">{colJobs.length}</span>
                </div>
                <div className="flex flex-1 flex-col gap-2.5 p-2.5 pt-0 max-h-[68vh] overflow-y-auto">
                  {colJobs.map((job) => {
                    const client = clients.find((c) => c.id === job.clientId);
                    return (
                      <div key={job.id} onClick={() => onSelectJob(job.id)} className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3 shadow-sm hover:border-indigo-300">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">{client?.name || 'Unknown'}</span>
                          <ServiceBadge serviceId={job.serviceType} />
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">{job.periodLabel}</div>
                        <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums">
                          <span className={`flex items-center gap-1 ${isOverdue(job) ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>
                            Due {formatDateShort(job.statutory_deadline)}
                            {job.is_deadline_overridden && <span className="rounded bg-amber-100 px-1 text-[9px] font-bold text-amber-800">Override</span>}
                          </span>
                          <Avatar userId={job.assigneeId} size="xs" />
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                          <select value={job.status} onChange={(e) => onStatusChange(job.id, e.target.value)} className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px]">
                            {STATUSES.map((s) => <option key={s.id} value={s.id}>Move to: {s.label}</option>)}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================
// 4. CLIENTS DIRECTORY & DETAIL
// ============================================================
function ClientsDirectoryView({ clients, jobs, invoices, search, setSearch, entityFilter, setEntityFilter, showArchived, setShowArchived, onSelectClient, onOpenCsvWizard, onExportCsv, onOpenNewClient }) {
  const filtered = clients.filter((c) => {
    if (!showArchived && c.isActive === false) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.contactName.toLowerCase().includes(search.toLowerCase()) && !c.companyNumber.toLowerCase().includes(search.toLowerCase())) return false;
    if (entityFilter !== 'all' && c.entityType !== entityFilter) return false;
    return true;
  });

  const clearFilters = () => {
    setSearch('');
    setEntityFilter('all');
    setShowArchived(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search client, contact, or co. no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Entities</option>
            <option value="Limited Company">Limited Company</option>
            <option value="Sole Trader">Sole Trader</option>
            <option value="Partnership">Partnership</option>
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="rounded border-slate-300 text-indigo-600" />
            Show archived ({clients.filter((c) => c.isActive === false).length})
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onExportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button onClick={onOpenCsvWizard} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">
            <Upload className="h-3.5 w-3.5" /> Import CSV
          </button>
          <button onClick={onOpenNewClient} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm">
            <Plus className="h-3.5 w-3.5" /> New Client
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState title="No clients found" description="Add your first client, import a CSV, or clear your filters." onClear={clients.length ? clearFilters : undefined} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-3 py-3">Entity / Services</th>
                  <th className="px-3 py-3">Manager</th>
                  <th className="px-3 py-3">AML Status</th>
                  <th className="px-3 py-3">Bio ID</th>
                  <th className="px-3 py-3 text-right">Outstanding (£)</th>
                  <th className="px-4 py-3 text-right">Open Jobs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((client) => {
                  const openCount = jobs.filter((j) => j.clientId === client.id && j.status !== 'filed').length;
                  const owed = invoices
                    .filter((i) => i.client_id === client.id && i.status !== 'draft' && i.status !== 'credit_note' && i.status !== 'credited')
                    .reduce((sum, i) => sum + getInvoiceOutstanding(i), 0);
                  return (
                    <tr key={client.id} onClick={() => onSelectClient(client.id)} className={`cursor-pointer hover:bg-slate-50 ${client.isActive === false ? 'opacity-60 bg-slate-50/50' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          {client.name}
                          {client.isActive === false && <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">Archived</span>}
                        </div>
                        <div className="text-[11px] text-slate-500">{client.contactName} • YE {client.yearEnd}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-slate-600 mb-1">{client.entityType}</div>
                        <div className="flex flex-wrap gap-1">
                          {client.vatStagger && client.vatStagger !== 'None' && <span className="rounded bg-violet-50 border border-violet-200 px-1.5 py-0.2 text-[9px] font-semibold text-violet-700">VAT</span>}
                          {client.mtdEnabled && <span className="rounded bg-teal-50 border border-teal-200 px-1.5 py-0.2 text-[9px] font-semibold text-teal-700">MTD</span>}
                          {client.payrollFrequency && client.payrollFrequency !== 'None' && <span className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.2 text-[9px] font-semibold text-rose-700">Payroll</span>}
                        </div>
                      </td>
                      <td className="px-3 py-3"><Avatar userId={client.accountManagerId} size="xs" /></td>
                      <td className="px-3 py-3"><AmlBadge statusId={client.aml_status} /></td>
                      <td className="px-3 py-3">
                        {client.bio_id_stored ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                            <Fingerprint className="h-3 w-3" /> Stored
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                            Missing
                          </span>
                        )}
                      </td>
                      <td className={`px-3 py-3 text-right tabular-nums font-semibold ${owed > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                        {owed > 0 ? formatGBP(owed) : '—'}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">{openCount}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function ClientDetailView({
  client,
  jobs,
  invoices,
  focusAml,
  onBack,
  onSelectJob,
  onCopy,
  onSyncCompaniesHouse,
  onPreviewInvoice,
  onMarkInvoicePaid,
  onRevertInvoicePayment,
  onIssueCreditNote,
  onEditInvoice,
  onDeleteInvoice,
  onDeleteClient,
  onOpenNewInvoice,
  onUpdateClient,
}) {
  const amlRef = useRef(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [noteDraft, setNoteDraft] = useState(client.notes || '');
  const [editingNote, setEditingNote] = useState(false);
  const [isSyncingCh, setIsSyncingCh] = useState(false);

  const totalRaised = invoices.filter((i) => i.status !== 'draft' && i.status !== 'credited').reduce((s, i) => s + Number(i.amount_gross || 0), 0);
  const totalPaid = invoices.reduce((s, i) => s + Number(i.amount_paid || 0), 0);
  const totalOutstanding = invoices.filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.status !== 'credit_note').reduce((s, i) => s + getInvoiceOutstanding(i), 0);

  const [amlForm, setAmlForm] = useState({
    aml_status: client.aml_status,
    aml_risk_level: client.aml_risk_level,
    aml_check_done_at: client.aml_check_done_at || '',
    aml_next_review_date: client.aml_next_review_date || '',
    bio_id_stored: !!client.bio_id_stored,
    bio_id_provider_or_ref: client.bio_id_provider_or_ref || '',
    aml_notes: client.aml_notes || '',
  });

  useEffect(() => {
    setAmlForm({
      aml_status: client.aml_status,
      aml_risk_level: client.aml_risk_level,
      aml_check_done_at: client.aml_check_done_at || '',
      aml_next_review_date: client.aml_next_review_date || '',
      bio_id_stored: !!client.bio_id_stored,
      bio_id_provider_or_ref: client.bio_id_provider_or_ref || '',
      aml_notes: client.aml_notes || '',
    });
    setNoteDraft(client.notes || '');
    if (focusAml && amlRef.current) amlRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [client.id, focusAml]);

  const handleChClick = async () => {
    setIsSyncingCh(true);
    try {
      await onSyncCompaniesHouse(client.companyNumber);
    } finally {
      setIsSyncingCh(false);
    }
  };

  const handleAutoSuggestAmlDate = (doneDate, riskLevel) => {
    if (!doneDate) return '';
    return addMonthsIso(doneDate, riskLevel === 'high' ? 12 : 24);
  };

  const taxIds = [
    { label: 'Company Number', value: client.companyNumber },
    { label: 'UTR', value: client.utr },
    { label: 'VAT Number', value: client.vatNumber },
    { label: 'PAYE Reference', value: client.payeRef },
  ];

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="text-xs font-semibold text-indigo-600 hover:underline">← Back to Clients Directory</button>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{client.name}</h2>
              <AmlBadge statusId={client.aml_status} />
              {client.isActive === false && <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">Archived / Inactive</span>}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="flex items-center gap-1"><UserIcon className="h-3.5 w-3.5" /> {client.contactName}</span>
              <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {client.contactEmail}</span>
              <span className="flex items-center gap-1 tabular-nums"><PhoneCall className="h-3.5 w-3.5" /> {client.contactPhone}</span>
              {client.address && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {client.address}</span>}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                <Clock className="h-3 w-3" /> {getLastContactedLabel(client)}
              </span>
              {client.chLastSyncedAt && (
                <span className="inline-flex items-center gap-1 rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                  <Building2 className="h-3 w-3" /> CH synced {formatDateShort(client.chLastSyncedAt)}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {client.companyNumber && client.companyNumber !== '—' && (
              <button onClick={handleChClick} disabled={isSyncingCh} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60">
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncingCh ? 'animate-spin' : ''}`} />
                {isSyncingCh ? 'Fetching...' : 'Sync Companies House'}
              </button>
            )}
            <button onClick={() => setEditingDetails(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Edit3 className="h-3.5 w-3.5" /> Edit Details
            </button>
            <button
              onClick={() => onUpdateClient({ isActive: client.isActive === false }, client.isActive === false ? 'Client reactivated' : 'Client archived')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${client.isActive !== false ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50' : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
            >
              <Archive className="h-3.5 w-3.5" /> {client.isActive !== false ? 'Archive' : 'Reactivate'}
            </button>
            <button onClick={onDeleteClient} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {taxIds.map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</div>
                <div className="mt-0.5 text-xs font-semibold text-slate-900 tabular-nums">{item.value}</div>
              </div>
              {item.value !== '—' && (
                <button onClick={() => onCopy(item.value, item.label)} className="rounded p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* AML & BIOMETRIC / ID COMPLIANCE PANEL */}
      <div ref={amlRef} className={`rounded-xl border-2 bg-white p-5 shadow-sm transition-all ${focusAml ? 'border-orange-400 ring-4 ring-orange-100' : 'border-indigo-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-200">
              <Fingerprint className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">AML & Biometric / ID Compliance</h3>
              <p className="text-xs text-slate-500">Auto-suggests +12m review for High Risk and +24m for Low/Medium Risk</p>
            </div>
          </div>
          <button onClick={() => onUpdateClient(amlForm, 'AML record saved')} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            <Check className="h-3.5 w-3.5" /> Save AML Record
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">AML Status</label>
            <select value={amlForm.aml_status} onChange={(e) => setAmlForm((f) => ({ ...f, aml_status: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-medium">
              {AML_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Risk Level</label>
            <select
              value={amlForm.aml_risk_level}
              onChange={(e) => {
                const risk = e.target.value;
                setAmlForm((f) => ({
                  ...f,
                  aml_risk_level: risk,
                  aml_next_review_date: f.aml_check_done_at ? handleAutoSuggestAmlDate(f.aml_check_done_at, risk) : f.aml_next_review_date,
                }));
              }}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-medium"
            >
              <option value="low">Low (+24m review)</option>
              <option value="medium">Medium (+24m review)</option>
              <option value="high">High (+12m annual review)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Last Check Completed</label>
            <input
              type="date"
              value={amlForm.aml_check_done_at}
              onChange={(e) => {
                const dt = e.target.value;
                setAmlForm((f) => ({
                  ...f,
                  aml_check_done_at: dt,
                  aml_next_review_date: dt ? handleAutoSuggestAmlDate(dt, f.aml_risk_level) : f.aml_next_review_date,
                }));
              }}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Next Review Due</label>
            <input type="date" value={amlForm.aml_next_review_date} onChange={(e) => setAmlForm((f) => ({ ...f, aml_next_review_date: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <div className="font-semibold text-slate-800">Biometric / Photo ID Stored?</div>
              <div className="text-[11px] text-slate-500">Confirm verified ID is held in Thirdfort, SmartSearch, or secure archive</div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={amlForm.bio_id_stored} onChange={(e) => setAmlForm((f) => ({ ...f, bio_id_stored: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
              <span className="font-bold text-slate-700">{amlForm.bio_id_stored ? 'Yes' : 'No'}</span>
            </label>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Biometric ID Provider / Reference</label>
            <input type="text" placeholder="e.g. Thirdfort #TF-4821" value={amlForm.bio_id_provider_or_ref} onChange={(e) => setAmlForm((f) => ({ ...f, bio_id_provider_or_ref: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
        </div>

        <div className="mt-4 text-xs">
          <label className="mb-1 block font-semibold text-slate-600">AML Compliance Notes</label>
          <textarea rows={2} value={amlForm.aml_notes} onChange={(e) => setAmlForm((f) => ({ ...f, aml_notes: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5" />
        </div>
      </div>

      {/* Pinned Note */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
            <Pin className="h-3.5 w-3.5 text-amber-600" /> Pinned Internal Note
          </div>
          {!editingNote ? (
            <button onClick={() => setEditingNote(true)} className="text-xs font-semibold text-amber-800 hover:underline">Edit</button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setEditingNote(false)} className="text-xs text-slate-600">Cancel</button>
              <button onClick={() => { onUpdateClient({ notes: noteDraft }, 'Note updated'); setEditingNote(false); }} className="rounded bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white">Save</button>
            </div>
          )}
        </div>
        {editingNote ? (
          <textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} rows={2} className="w-full rounded border border-amber-300 bg-white p-2 text-xs" />
        ) : (
          <p className="text-xs text-amber-900/90">{client.notes || 'No pinned note.'}</p>
        )}
      </div>

      {/* Client Billing & Fees */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900">Billing & Fees ({invoices.length})</h3>
          </div>
          <button onClick={onOpenNewInvoice} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
            <Plus className="h-3.5 w-3.5" /> Log Fee / Invoice
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 border-b border-slate-100 bg-slate-50 p-4 text-xs">
          <div><div className="text-[11px] font-medium text-slate-500">Total Raised (Net of CN)</div><div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">{formatGBP(totalRaised)}</div></div>
          <div><div className="text-[11px] font-medium text-slate-500">Total Paid</div><div className="mt-0.5 text-base font-bold text-emerald-700 tabular-nums">{formatGBP(totalPaid)}</div></div>
          <div><div className="text-[11px] font-medium text-slate-500">Outstanding</div><div className={`mt-0.5 text-base font-bold tabular-nums ${totalOutstanding > 0 ? 'text-rose-600' : 'text-slate-400'}`}>{formatGBP(totalOutstanding)}</div></div>
        </div>

        <div className="overflow-x-auto">
          {invoices.length === 0 ? (
            <div className="px-5 py-6 text-center text-xs text-slate-400">No invoices or retainers logged for this client yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Ref / Description</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Gross (£)</th>
                  <th className="px-3 py-2.5 text-right">Outstanding</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{inv.invoice_ref}</div>
                      <div className="text-[11px] text-slate-500">{inv.description}</div>
                    </td>
                    <td className="px-3 py-3"><InvoiceStatusBadge statusId={inv.status} /></td>
                    <td className={`px-3 py-3 text-right tabular-nums font-medium ${inv.amount_gross < 0 ? 'text-fuchsia-700' : ''}`}>{formatGBP(inv.amount_gross)}</td>
                    <td className={`px-3 py-3 text-right tabular-nums font-semibold ${getInvoiceOutstanding(inv) > 0 ? 'text-rose-600' : 'text-slate-400'}`}>{formatGBP(getInvoiceOutstanding(inv))}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => onPreviewInvoice(inv)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">View / PDF</button>
                        {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid') && (
                          <button onClick={() => onMarkInvoicePaid(inv.id)} className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100">Mark Paid</button>
                        )}
                        {(inv.status === 'paid' || inv.status === 'part_paid') && (
                          <button onClick={() => onRevertInvoicePayment(inv.id)} className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100">Undo Paid</button>
                        )}
                        {(inv.status === 'raised' || inv.status === 'part_paid' || inv.status === 'paid' || inv.status === 'overdue') && (
                          <button onClick={() => onIssueCreditNote(inv.id)} className="rounded-md border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-[11px] font-semibold text-fuchsia-700 hover:bg-fuchsia-100">Credit Note</button>
                        )}
                        {inv.status === 'draft' && (
                          <>
                            <button onClick={() => onEditInvoice(inv)} className="rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-indigo-600"><Edit3 className="h-3.5 w-3.5" /></button>
                            <button onClick={() => onDeleteInvoice(inv)} className="rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Linked Jobs */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">Linked Jobs ({jobs.length})</h3>
        </div>
        <div className="overflow-x-auto">
          {jobs.length === 0 ? (
            <div className="px-5 py-6 text-center text-xs text-slate-400">No jobs linked yet. Click Sync Companies House above or create a job from the Job Board.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-3 py-3">Service</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Statutory Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} onClick={() => onSelectJob(job.id)} className="cursor-pointer hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{job.periodLabel}</td>
                    <td className="px-3 py-3"><ServiceBadge serviceId={job.serviceType} /></td>
                    <td className="px-3 py-3"><StatusBadge statusId={job.status} size="xs" /></td>
                    <td className="px-3 py-3 tabular-nums font-semibold">
                      {formatDateShort(job.statutory_deadline)}
                      {job.is_deadline_overridden && <span className="ml-1.5 rounded bg-amber-100 px-1 py-0.5 text-[9px] font-bold text-amber-800">Override</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {editingDetails && (
        <EditClientModal
          client={client}
          onClose={() => setEditingDetails(false)}
          onSave={(patch) => {
            onUpdateClient(patch, 'Client details updated');
            setEditingDetails(false);
          }}
        />
      )}
    </div>
  );
}

function EditClientModal({ client, onClose, onSave }) {
  const [form, setForm] = useState({
    name: client.name,
    entityType: client.entityType || 'Limited Company',
    companyNumber: client.companyNumber && client.companyNumber !== '—' ? client.companyNumber : '',
    utr: client.utr && client.utr !== '—' ? client.utr : '',
    vatNumber: client.vatNumber && client.vatNumber !== '—' ? client.vatNumber : '',
    payeRef: client.payeRef && client.payeRef !== '—' ? client.payeRef : '',
    address: client.address || '',
    yearEnd: client.yearEnd && client.yearEnd !== '—' ? client.yearEnd : '31 Mar',
    vatStagger: client.vatStagger || 'None',
    mtdEnabled: Boolean(client.mtdEnabled),
    payrollFrequency: client.payrollFrequency || 'None',
    accountManagerId: client.accountManagerId || 'u1',
    contactName: client.contactName && client.contactName !== '—' ? client.contactName : '',
    contactEmail: client.contactEmail && client.contactEmail !== '—' ? client.contactEmail : '',
    contactPhone: client.contactPhone && client.contactPhone !== '—' ? client.contactPhone : '',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            ...form,
            companyNumber: form.companyNumber ? normalizeCompanyNumber(form.companyNumber) : '—',
            utr: form.utr || '—',
            vatNumber: form.vatNumber || '—',
            payeRef: form.payeRef || '—',
          });
        }}
        className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Edit Client Details</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Client Name</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Entity Type</label>
            <select value={form.entityType} onChange={(e) => setForm((f) => ({ ...f, entityType: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <option value="Limited Company">Limited Company</option>
              <option value="Sole Trader">Sole Trader</option>
              <option value="Partnership">Partnership</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Company Number</label>
            <input value={form.companyNumber} onChange={(e) => setForm((f) => ({ ...f, companyNumber: e.target.value }))} placeholder="e.g. 09482716" className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">UTR</label>
            <input value={form.utr} onChange={(e) => setForm((f) => ({ ...f, utr: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">VAT Number</label>
            <input value={form.vatNumber} onChange={(e) => setForm((f) => ({ ...f, vatNumber: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">PAYE Ref</label>
            <input value={form.payeRef} onChange={(e) => setForm((f) => ({ ...f, payeRef: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Year-End</label>
            <input value={form.yearEnd} onChange={(e) => setForm((f) => ({ ...f, yearEnd: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Registered / Trading Address</label>
            <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">VAT Stagger</label>
            <select value={form.vatStagger} onChange={(e) => setForm((f) => ({ ...f, vatStagger: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <option value="None">None</option>
              <option value="Monthly">Monthly</option>
              <option value="1 Mar/Jun/Sep/Dec">1 Mar/Jun/Sep/Dec</option>
              <option value="2 Apr/Jul/Oct/Jan">2 Apr/Jul/Oct/Jan</option>
              <option value="3 May/Aug/Nov/Feb">3 May/Aug/Nov/Feb</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Payroll Frequency</label>
            <select value={form.payrollFrequency} onChange={(e) => setForm((f) => ({ ...f, payrollFrequency: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <option value="None">None</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Account Manager</label>
            <select value={form.accountManagerId} onChange={(e) => setForm((f) => ({ ...f, accountManagerId: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 pt-5 font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={form.mtdEnabled} onChange={(e) => setForm((f) => ({ ...f, mtdEnabled: e.target.checked }))} />
            MTD Quarterly Enabled
          </label>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Primary Contact</label>
            <input value={form.contactName} onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Contact Email</label>
            <input type="email" value={form.contactEmail} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Contact Phone</label>
            <input value={form.contactPhone} onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">Save Details</button>
        </div>
      </form>
    </div>
  );
}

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
          onCreate({ ...form, companyNumber: form.companyNumber ? normalizeCompanyNumber(form.companyNumber) : '—' }, chResult);
        }}
        className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Add New Client</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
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
            <button type="button" onClick={handleFetchCh} disabled={chLoading} className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
              {chLoading ? 'Fetching...' : 'Fetch'}
            </button>
          </div>
          {chResult && (
            <div className="text-[11px] text-blue-800">
              Matched <strong>{chResult.company_name}</strong> ({chResult.company_number}) — Accounts & CS01 jobs will auto-sync on save.
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Client Name</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Entity Type</label>
            <select value={form.entityType} onChange={(e) => setForm((f) => ({ ...f, entityType: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <option value="Limited Company">Limited Company</option>
              <option value="Sole Trader">Sole Trader</option>
              <option value="Partnership">Partnership</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Year-End</label>
            <input value={form.yearEnd} onChange={(e) => setForm((f) => ({ ...f, yearEnd: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Address</label>
            <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Contact Name</label>
            <input value={form.contactName} onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Contact Email</label>
            <input type="email" value={form.contactEmail} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">Save Client</button>
        </div>
      </form>
    </div>
  );
}

// ============================================================
// 5. FIRM-WIDE BILLING & FEES VIEW
// ============================================================
function BillingView({
  invoices,
  clients,
  filters,
  setFilters,
  onPreviewInvoice,
  onMarkPaid,
  onRevertPayment,
  onIssueCreditNote,
  onLogPartPayment,
  onEditInvoice,
  onDeleteInvoice,
  onExportCsv,
  onOpenNewInvoice,
  onSelectClient,
}) {
  const [partPayTarget, setPartPayTarget] = useState(null);
  const [partPayAmount, setPartPayAmount] = useState('');

  const billingKpis = useMemo(() => {
    const thisMonth = TODAY.slice(0, 7);
    const totalOutstanding = invoices.filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.status !== 'credit_note').reduce((s, i) => s + getInvoiceOutstanding(i), 0);
    const overdueTotal = invoices.filter((i) => i.status === 'overdue').reduce((s, i) => s + getInvoiceOutstanding(i), 0);
    const raisedThisMonth = invoices.filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.date_raised?.startsWith(thisMonth)).reduce((s, i) => s + Number(i.amount_gross || 0), 0);
    const receivedThisMonth = invoices.filter((i) => i.date_paid?.startsWith(thisMonth)).reduce((s, i) => s + Number(i.amount_paid || 0), 0);
    return { totalOutstanding, overdueTotal, raisedThisMonth, receivedThisMonth };
  }, [invoices]);

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      const client = clients.find((c) => c.id === inv.client_id);
      if (filters.overdueOnly && inv.status !== 'overdue') return false;
      if (filters.status !== 'all' && inv.status !== filters.status) return false;
      if (filters.clientId !== 'all' && inv.client_id !== filters.clientId) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          (inv.invoice_ref || '').toLowerCase().includes(q) ||
          (inv.description || '').toLowerCase().includes(q) ||
          client?.name.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [invoices, clients, filters]);

  const clearFilters = () => setFilters({ search: '', status: 'all', clientId: 'all', overdueOnly: false });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500"><span>Total Outstanding</span><PoundSterling className="h-4 w-4 text-indigo-600" /></div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{formatGBP(billingKpis.totalOutstanding)}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">Excludes drafts & credited</div>
        </div>
        <button onClick={() => setFilters((f) => ({ ...f, overdueOnly: !f.overdueOnly }))} className="rounded-xl border border-rose-200 bg-white p-4 text-left shadow-sm hover:border-rose-300">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500"><span>Overdue Invoices</span><AlertTriangle className="h-4 w-4 text-rose-600" /></div>
          <div className="mt-2 text-2xl font-bold text-rose-600 tabular-nums">{formatGBP(billingKpis.overdueTotal)}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">Click to filter overdue</div>
        </button>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500"><span>Raised This Month (Net of CN)</span><Receipt className="h-4 w-4 text-blue-600" /></div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{formatGBP(billingKpis.raisedThisMonth)}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">{TODAY.slice(0, 7)}</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500"><span>Received This Month</span><CreditCard className="h-4 w-4 text-emerald-600" /></div>
          <div className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">{formatGBP(billingKpis.receivedThisMonth)}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">{TODAY.slice(0, 7)}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search ref, client, description..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Statuses</option>
            {INVOICE_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <select value={filters.clientId} onChange={(e) => setFilters((f) => ({ ...f, clientId: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Clients</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={filters.overdueOnly} onChange={(e) => setFilters((f) => ({ ...f, overdueOnly: e.target.checked }))} className="rounded border-slate-300 text-rose-600" />
            Overdue only
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => onExportCsv(filtered)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button onClick={onOpenNewInvoice} disabled={clients.length === 0} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm disabled:opacity-40">
            <Plus className="h-3.5 w-3.5" /> New Invoice / Fee
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState title="No invoices match your filters" description="Create your first invoice or try clearing your search and status filter." onClear={invoices.length ? clearFilters : undefined} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Ref / Client</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Net / VAT / Gross</th>
                  <th className="px-3 py-3 text-right">Paid</th>
                  <th className="px-3 py-3 text-right">Outstanding</th>
                  <th className="px-3 py-3">Due / Method</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inv) => {
                  const client = clients.find((c) => c.id === inv.client_id);
                  const outstanding = getInvoiceOutstanding(inv);
                  return (
                    <tr key={inv.id} className={`hover:bg-slate-50 ${inv.status === 'credit_note' ? 'bg-fuchsia-50/20' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{inv.invoice_ref}</span>
                          <button onClick={() => onSelectClient(inv.client_id)} className="text-indigo-600 hover:underline font-medium">{client?.name}</button>
                        </div>
                        <div className="text-[11px] text-slate-500">{inv.description}</div>
                      </td>
                      <td className="px-3 py-3"><InvoiceStatusBadge statusId={inv.status} /></td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        <div className={`font-semibold ${inv.amount_gross < 0 ? 'text-fuchsia-700' : 'text-slate-900'}`}>{formatGBP(inv.amount_gross)}</div>
                        <div className="text-[10px] text-slate-400">{formatGBP(inv.amount_net)} + {formatGBP(inv.vat_amount)} VAT</div>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-emerald-700 font-medium">{formatGBP(inv.amount_paid)}</td>
                      <td className={`px-3 py-3 text-right tabular-nums font-bold ${outstanding > 0 ? 'text-rose-600' : 'text-slate-400'}`}>{formatGBP(outstanding)}</td>
                      <td className="px-3 py-3 tabular-nums">
                        <div className="text-slate-700">{formatDateShort(inv.due_date)}</div>
                        <div className="text-[10px] text-slate-400">{getPaymentMethodLabel(inv.payment_method)}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end flex-wrap items-center gap-1.5">
                          <button onClick={() => onPreviewInvoice(inv)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">View / PDF</button>
                          {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid') && (
                            <>
                              <button onClick={() => { setPartPayTarget(inv); setPartPayAmount(String(outstanding)); }} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">Part Pay</button>
                              <button onClick={() => onMarkPaid(inv.id)} className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100">Mark Paid</button>
                            </>
                          )}
                          {(inv.status === 'paid' || inv.status === 'part_paid') && (
                            <button onClick={() => onRevertPayment(inv.id)} className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100">Undo Paid</button>
                          )}
                          {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid' || inv.status === 'paid') && (
                            <button onClick={() => onIssueCreditNote(inv.id)} className="inline-flex items-center gap-1 rounded-md border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-[11px] font-semibold text-fuchsia-700 hover:bg-fuchsia-100">
                              <MinusCircle className="h-3 w-3" /> Credit Note
                            </button>
                          )}
                          {inv.status === 'draft' && (
                            <>
                              <button onClick={() => onEditInvoice(inv)} className="rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-indigo-600"><Edit3 className="h-3.5 w-3.5" /></button>
                              <button onClick={() => onDeleteInvoice(inv)} className="rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {partPayTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setPartPayTarget(null)} />
          <div className="relative z-10 w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Log Payment — {partPayTarget.invoice_ref}</h3>
            <p className="text-slate-500">Outstanding: <strong>{formatGBP(getInvoiceOutstanding(partPayTarget))}</strong></p>
            <input type="number" step="0.01" value={partPayAmount} onChange={(e) => setPartPayAmount(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums" />
            <div className="flex justify-end gap-2">
              <button onClick={() => setPartPayTarget(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600">Cancel</button>
              <button onClick={() => { onLogPartPayment(partPayTarget.id, partPayAmount); setPartPayTarget(null); }} className="rounded-lg bg-emerald-600 px-3.5 py-1.5 font-semibold text-white hover:bg-emerald-700">Save Payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// MULTI-LINE CREATE / EDIT INVOICE MODAL
// ============================================================
function InvoiceModal({ clients, jobs, mode, preset, invoice, defaultPaymentTermsDays = 14, onClose, onSave }) {
  const isEdit = mode === 'edit' && Boolean(invoice);
  const [clientId, setClientId] = useState(isEdit ? invoice.client_id : preset?.client_id || clients[0]?.id || '');
  const [jobId, setJobId] = useState(isEdit ? invoice.job_id || '' : preset?.job_id || '');
  const [dueDate, setDueDate] = useState(isEdit ? invoice.due_date : addDaysIso(TODAY, defaultPaymentTermsDays));
  const [status, setStatus] = useState(isEdit ? invoice.status : 'raised');
  const [paymentMethod, setPaymentMethod] = useState(isEdit ? invoice.payment_method : 'bacs');
  const [lineItems, setLineItems] = useState(
    isEdit && invoice.line_items?.length
      ? invoice.line_items
      : [{ id: `li-${Date.now()}`, description: preset?.description || 'Accountancy Fee', qty: 1, unitPrice: 500, vatRate: 20 }]
  );

  const totals = calcLineItemsTotals(lineItems);
  const clientJobs = jobs.filter((j) => j.clientId === clientId);

  const updateLine = (id, patch) => {
    setLineItems((prev) => prev.map((li) => (li.id === id ? { ...li, ...patch } : li)));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const summaryDesc = lineItems[0]?.description || 'Accountancy Fee';
          const nextPaid = status === 'paid' ? totals.amount_gross : 0;
          onSave(
            {
              ...(isEdit ? { invoice_ref: invoice.invoice_ref } : {}),
              client_id: clientId,
              job_id: jobId || null,
              description: summaryDesc,
              line_items: lineItems,
              ...totals,
              amount_paid: nextPaid,
              status,
              date_raised: isEdit ? invoice.date_raised : TODAY,
              due_date: dueDate,
              date_paid: status === 'paid' ? TODAY : '',
              payment_method: paymentMethod,
            },
            isEdit ? invoice.id : null
          );
        }}
        className="relative z-10 w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">{isEdit ? `Edit Draft ${invoice.invoice_ref}` : 'New Invoice / Fee Note'}</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Client</label>
            <select value={clientId} onChange={(e) => { setClientId(e.target.value); setJobId(''); }} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" required>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Link to Job (Optional)</label>
            <select value={jobId} onChange={(e) => setJobId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <option value="">No linked job (retainer / ad-hoc)</option>
              {clientJobs.map((j) => <option key={j.id} value={j.id}>{getServiceObj(j.serviceType).short} — {j.periodLabel}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-bold uppercase tracking-wider text-[11px] text-slate-500">Line Items & Disbursements</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setLineItems((prev) => [...prev, { id: `li-cs01-${Date.now()}`, description: 'Companies House CS01 Filing Fee (Disbursement)', qty: 1, unitPrice: 50, vatRate: 0 }])} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">+ £50 CS01 Fee (0% VAT)</button>
              <button type="button" onClick={() => setLineItems((prev) => [...prev, { id: `li-${Date.now()}`, description: '', qty: 1, unitPrice: 0, vatRate: 20 }])} className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100">+ Add Line</button>
            </div>
          </div>

          <div className="space-y-2">
            {lineItems.map((li) => (
              <div key={li.id} className="grid grid-cols-12 gap-2 items-center rounded-lg border border-slate-200 bg-slate-50 p-2">
                <input required placeholder="Description..." value={li.description} onChange={(e) => updateLine(li.id, { description: e.target.value })} className="col-span-5 rounded border border-slate-200 bg-white px-2.5 py-1.5" />
                <input type="number" min="1" step="1" value={li.qty} onChange={(e) => updateLine(li.id, { qty: e.target.value })} className="col-span-1 rounded border border-slate-200 bg-white px-1.5 py-1.5 text-center tabular-nums" />
                <input type="number" min="0" step="0.01" value={li.unitPrice} onChange={(e) => updateLine(li.id, { unitPrice: e.target.value })} className="col-span-2 rounded border border-slate-200 bg-white px-2 py-1.5 text-right tabular-nums" />
                <select value={li.vatRate} onChange={(e) => updateLine(li.id, { vatRate: Number(e.target.value) })} className="col-span-3 rounded border border-slate-200 bg-white px-2 py-1.5">
                  <option value={20}>20% VAT</option>
                  <option value={0}>0% / Exempt</option>
                </select>
                <button type="button" disabled={lineItems.length <= 1} onClick={() => setLineItems((prev) => prev.filter((item) => item.id !== li.id))} className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-2.5 font-semibold text-indigo-900 tabular-nums">
          <span>Net: {formatGBP(totals.amount_net)} • VAT: {formatGBP(totals.vat_amount)}</span>
          <span className="text-sm font-black">Gross Total: {formatGBP(totals.amount_gross)}</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Due Date</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
              <option value="draft">Draft</option>
              <option value="raised">Raised</option>
              <option value="paid">Paid</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
              {PAYMENT_METHODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">{isEdit ? 'Save Changes' : 'Save Invoice'}</button>
        </div>
      </form>
    </div>
  );
}

// ============================================================
// 6. SETTINGS VIEW (TEAM & TEMPLATES, FIRM INVOICE, CSV WIZARD)
// ============================================================
function SettingsView({ tab, setTab, templates, setTemplates, firmSettings, setFirmSettings, clients, onImportClients, onExportCsv, showToast }) {
  const [step, setStep] = useState(1);
  const [csvText, setCsvText] = useState('');
  const [parsedRows, setParsedRows] = useState([]);
  const [committedCount, setCommittedCount] = useState(0);

  const handleDownloadTemplate = () => {
    downloadCsvFile('practicepulse-import-template.csv', CSV_HEADERS, []);
    showToast('Downloaded blank CSV template');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCsvText(String(ev.target?.result || ''));
    reader.readAsText(file);
  };

  const handleValidate = () => {
    const rows = parseCsvText(csvText);
    const existingCoNums = new Set(clients.map((c) => c.companyNumber).filter((v) => v && v !== '—'));
    const existingUtrs = new Set(clients.map((c) => c.utr).filter((v) => v && v !== '—'));

    const validated = rows.map((r, i) => {
      const warnings = [];
      let isDuplicate = false;
      const normCo = r.company_number ? normalizeCompanyNumber(r.company_number) : '';
      if (normCo && existingCoNums.has(normCo)) isDuplicate = true;
      if (r.utr && existingUtrs.has(r.utr)) isDuplicate = true;
      if (!r.year_end) warnings.push('Missing Year-End');
      if (!r.aml_next_review_date) warnings.push('Missing AML review date');
      const status = isDuplicate ? 'duplicate' : warnings.length > 0 ? 'warning' : 'ready';
      return { id: i, raw: r, status, warnings, include: !isDuplicate };
    });
    setParsedRows(validated);
    setStep(2);
  };

  const handleCommit = async () => {
    const toImport = parsedRows.filter((r) => r.include && r.raw.company_name).map((r) => r.raw);
    await onImportClients(toImport);
    setCommittedCount(toImport.length);
    setStep(3);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button onClick={() => setTab('general')} className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${tab === 'general' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
          Team & Templates
        </button>
        <button onClick={() => setTab('invoice')} className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${tab === 'invoice' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
          <FileText className="h-3.5 w-3.5" /> Firm Invoice Settings
        </button>
        <button onClick={() => setTab('csv')} className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${tab === 'csv' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
          <FileSpreadsheet className="h-3.5 w-3.5" /> CSV Import & Export
        </button>
      </div>

      {tab === 'general' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Team Members ({TEAM_MEMBERS.length} Active)</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TEAM_MEMBERS.map((u) => (
                <div key={u.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <Avatar userId={u.id} size="md" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {templates.map((tmpl) => (
              <div key={tmpl.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <ServiceBadge serviceId={tmpl.id} />
                    <h3 className="text-sm font-bold text-slate-900">{tmpl.name}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">Chase Lead:</span>
                    <input
                      type="number"
                      value={tmpl.chaseLeadDays}
                      onChange={(e) => {
                        setTemplates((prev) => prev.map((t) => (t.id === tmpl.id ? { ...t, chaseLeadDays: Number(e.target.value) || 0 } : t)));
                        showToast('Updated chase lead days (saved locally)');
                      }}
                      className="w-16 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-center font-semibold tabular-nums"
                    />
                    <span className="text-slate-500">days</span>
                  </div>
                </div>
                <ul className="space-y-1 text-xs text-slate-600">
                  {tmpl.checklist.map((s, i) => <li key={i}>{i + 1}. {s}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'invoice' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Firm Invoice & PDF Settings</h2>
              <p className="text-slate-500">Persisted automatically in your browser and used on every PDF invoice and credit note.</p>
            </div>
            <button onClick={() => showToast('Firm invoice settings saved')} className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">Save Settings</button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block font-semibold text-slate-600">Firm Name</label>
              <input value={firmSettings.firmName} onChange={(e) => setFirmSettings((f) => ({ ...f, firmName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-semibold text-slate-600">Registered Address</label>
              <input value={firmSettings.address} onChange={(e) => setFirmSettings((f) => ({ ...f, address: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-600">Billing Email</label>
              <input value={firmSettings.email} onChange={(e) => setFirmSettings((f) => ({ ...f, email: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-600">Phone</label>
              <input value={firmSettings.phone} onChange={(e) => setFirmSettings((f) => ({ ...f, phone: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-600">VAT Registration Number</label>
              <input value={firmSettings.vatNumber} onChange={(e) => setFirmSettings((f) => ({ ...f, vatNumber: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-600">Company Reg No.</label>
              <input value={firmSettings.companyReg} onChange={(e) => setFirmSettings((f) => ({ ...f, companyReg: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-600">Default Payment Terms (days)</label>
              <input type="number" min="0" value={firmSettings.defaultPaymentTermsDays} onChange={(e) => setFirmSettings((f) => ({ ...f, defaultPaymentTermsDays: Number(e.target.value) || 0 }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="font-bold text-slate-800 mb-3">BACS Bank Details</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-600">Account Name</label>
                <input value={firmSettings.bankAccountName} onChange={(e) => setFirmSettings((f) => ({ ...f, bankAccountName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-600">Sort Code</label>
                <input value={firmSettings.sortCode} onChange={(e) => setFirmSettings((f) => ({ ...f, sortCode: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 tabular-nums" />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-600">Account Number</label>
                <input value={firmSettings.accountNumber} onChange={(e) => setFirmSettings((f) => ({ ...f, accountNumber: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 tabular-nums" />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-600">Invoice Footer Text</label>
            <textarea rows={2} value={firmSettings.footerText} onChange={(e) => setFirmSettings((f) => ({ ...f, footerText: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5" />
          </div>
        </div>
      )}

      {tab === 'csv' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Day-One CSV Import & Export Wizard</h2>
              <p className="text-xs text-slate-500">Quote-aware CSV parser handles commas inside addresses and notes.</p>
            </div>
            <button onClick={onExportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <Download className="h-3.5 w-3.5" /> Export All Clients ({clients.length})
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            {[{ n: 1, label: '1. Upload / Paste CSV' }, { n: 2, label: '2. Validation Preview' }, { n: 3, label: '3. Complete' }].map((s) => (
              <div key={s.n} className={`rounded-full px-3 py-1 border ${step === s.n ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : step > s.n ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-400'}`}>
                {s.label}
              </div>
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={handleDownloadTemplate} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <Download className="h-3.5 w-3.5" /> Download Blank Template
                </button>
                <button onClick={() => { setCsvText(SAMPLE_CSV); showToast('Loaded sample CSV row'); }} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Load Sample CSV
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                  <Upload className="h-3.5 w-3.5" /> Upload .csv File
                  <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              <textarea rows={7} placeholder="Paste CSV text here..." value={csvText} onChange={(e) => setCsvText(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none" />
              <div className="flex justify-end">
                <button disabled={!csvText.trim()} onClick={handleValidate} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">Next: Validate CSV →</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3"><div className="text-xl font-bold text-emerald-700">{parsedRows.filter((r) => r.status === 'ready').length}</div><div className="font-semibold text-emerald-800">Ready</div></div>
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3"><div className="text-xl font-bold text-amber-700">{parsedRows.filter((r) => r.status === 'warning').length}</div><div className="font-semibold text-amber-800">Warnings</div></div>
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3"><div className="text-xl font-bold text-rose-700">{parsedRows.filter((r) => r.status === 'duplicate').length}</div><div className="font-semibold text-rose-800">Duplicates</div></div>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                    <tr><th className="px-3 py-2.5">Import?</th><th className="px-3 py-2.5">Company Name</th><th className="px-3 py-2.5">Co. No / UTR</th><th className="px-3 py-2.5">Validation Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedRows.map((row) => (
                      <tr key={row.id}>
                        <td className="px-3 py-2.5">
                          <input type="checkbox" checked={row.include} onChange={() => setParsedRows((prev) => prev.map((p) => (p.id === row.id ? { ...p, include: !p.include } : p)))} className="rounded border-slate-300 text-indigo-600" />
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-slate-900">{row.raw.company_name}</td>
                        <td className="px-3 py-2.5 tabular-nums text-slate-600">{row.raw.company_number || '—'} / {row.raw.utr || '—'}</td>
                        <td className="px-3 py-2.5">
                          {row.status === 'ready' && <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Ready</span>}
                          {row.status === 'warning' && <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Warning: {row.warnings.join(', ')}</span>}
                          {row.status === 'duplicate' && <span className="rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-700">Duplicate match</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between">
                <button onClick={() => setStep(1)} className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">← Back</button>
                <button onClick={handleCommit} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">Commit {parsedRows.filter((r) => r.include).length} Clients</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="text-base font-bold text-emerald-900">Import Complete!</h3>
              <p className="text-xs text-emerald-800">Successfully added <strong>{committedCount}</strong> clients to Supabase.</p>
              <div className="pt-2 flex justify-center gap-3">
                <button onClick={() => { setStep(1); setCsvText(''); }} className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">Import Another File</button>
                <button onClick={onExportCsv} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"><Download className="h-3.5 w-3.5" /> Export Backup CSV</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// JOB SLIDE-OVER DRAWER
// ============================================================
function JobDrawer({
  job,
  client,
  linkedInvoice,
  onClose,
  onStatusChange,
  onUpdateJob,
  onDeleteJob,
  onToggleChecklist,
  onAddChecklistItem,
  onLogChase,
  onAddNote,
  onOpenClient,
  onRaiseFee,
  showToast,
}) {
  const [noteInput, setNoteInput] = useState('');
  const [customTaskInput, setCustomTaskInput] = useState('');
  const [overrideOpen, setOverrideOpen] = useState(job.is_deadline_overridden);
  const [overrideDate, setOverrideDate] = useState(job.statutory_deadline);
  const [overrideReason, setOverrideReason] = useState(job.override_reason || '');
  const [snoozeDate, setSnoozeDate] = useState(job.next_follow_up_date || '');

  useEffect(() => {
    setOverrideOpen(job.is_deadline_overridden);
    setOverrideDate(job.statutory_deadline);
    setOverrideReason(job.override_reason || '');
    setSnoozeDate(job.next_follow_up_date || '');
  }, [job.id, job.next_follow_up_date, job.statutory_deadline, job.is_deadline_overridden, job.override_reason]);

  const overdue = isOverdue(job);
  const doneCount = job.checklist.filter((t) => t.done).length;
  const pct = job.checklist.length ? Math.round((doneCount / job.checklist.length) * 100) : 0;

  const handleCopyChaseSummary = () => {
    const blurb = `Hi ${client?.contactName?.split(' ')[0] || 'there'},\n\nJust a quick reminder regarding your ${getServiceObj(job.serviceType).label} (${job.periodLabel}) for ${client?.name}. The statutory deadline is ${formatDateShort(job.statutory_deadline)}.\n\nCould you please send over the remaining records when you have a moment so we can keep everything on track?\n\nThanks!`;
    try { navigator.clipboard.writeText(blurb); } catch { /* ignore */ }
    showToast('Copied ready-to-send chase summary');
  };

  const applySnooze = (targetDate) => {
    onUpdateJob({ next_follow_up_date: targetDate });
    setSnoozeDate(targetDate);
    showToast(targetDate ? `Snoozed chase until ${formatDateShort(targetDate)}` : 'Cleared snooze');
  };

  const saveOverride = () => {
    onUpdateJob({ statutory_deadline: overrideDate, is_deadline_overridden: true, override_reason: overrideReason });
    showToast('Manual deadline override saved');
  };

  const resetOverride = () => {
    onUpdateJob({ statutory_deadline: job.original_calculated_deadline, is_deadline_overridden: false, override_reason: '' });
    setOverrideDate(job.original_calculated_deadline);
    setOverrideReason('');
    setOverrideOpen(false);
    showToast('Reverted to calculated statutory deadline');
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-900/30" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <ServiceBadge serviceId={job.serviceType} />
              <span className="text-xs text-slate-500">{job.periodLabel}</span>
            </div>
            <button onClick={onOpenClient} className="mt-1.5 flex items-center gap-1.5 text-lg font-bold text-slate-900 hover:text-indigo-600">
              {client?.name} <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </button>
            <div className="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
              <Clock className="h-3 w-3" /> {getLastContactedLabel(client)}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={onDeleteJob} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Delete job"><Trash2 className="h-4 w-4" /></button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={onLogChase} className="flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
              <PhoneCall className="h-3.5 w-3.5" /> Log Chase Today
            </button>
            <button onClick={handleCopyChaseSummary} className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              <ClipboardCopy className="h-3.5 w-3.5" /> Copy Chase Summary
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {linkedInvoice ? (
              <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                <span className="font-semibold text-emerald-800">Linked: {linkedInvoice.invoice_ref} ({formatGBP(linkedInvoice.amount_gross)})</span>
                <InvoiceStatusBadge statusId={linkedInvoice.status} />
              </div>
            ) : (
              <button onClick={onRaiseFee} className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700">
                <PoundSterling className="h-3.5 w-3.5" /> Link / Raise Fee
              </button>
            )}
          </div>

          {job.status === 'filed' && (
            <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs">
              <span className="font-semibold text-emerald-800">This job is marked Filed.</span>
              <button onClick={() => onStatusChange('in_review')} className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2.5 py-1 font-semibold text-emerald-800 hover:bg-emerald-100">
                <RotateCcw className="h-3 w-3" /> Reopen Job
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="col-span-2">
              <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">Status</label>
              <select value={job.status} onChange={(e) => onStatusChange(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-semibold">
                {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">Assignee</label>
              <select value={job.assigneeId} onChange={(e) => onUpdateJob({ assigneeId: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
                {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">Reviewer</label>
              <select value={job.reviewerId} onChange={(e) => onUpdateJob({ reviewerId: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
                {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-bold text-slate-700"><BellOff className="h-3.5 w-3.5 text-slate-500" /> Snooze Chase Reminder</span>
              {job.next_follow_up_date && <button onClick={() => applySnooze('')} className="text-[11px] font-semibold text-rose-600 hover:underline">Clear snooze</button>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => applySnooze(addDaysIso(TODAY, 7))} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">+7 days</button>
              <button onClick={() => applySnooze(addDaysIso(TODAY, 14))} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">+14 days</button>
              <input type="date" value={snoozeDate} onChange={(e) => applySnooze(e.target.value)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px]" />
            </div>
          </div>

          <div className={`rounded-xl border p-4 space-y-3 ${job.is_deadline_overridden ? 'border-amber-300 bg-amber-50/50' : 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Statutory Deadline</span>
                  {job.is_deadline_overridden && <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">Override</span>}
                </div>
                <div className={`mt-0.5 text-base font-bold tabular-nums ${overdue ? 'text-rose-600' : 'text-slate-900'}`}>{formatDateShort(job.statutory_deadline)}</div>
                <div className="text-[11px] text-slate-500 tabular-nums">Original calculated: {formatDateShort(job.original_calculated_deadline)}</div>
              </div>
              <button onClick={() => setOverrideOpen((v) => !v)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
                <Edit3 className="h-3 w-3" /> Override
              </button>
            </div>

            {overrideOpen && (
              <div className="space-y-2.5 border-t border-slate-200 pt-3 text-xs">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">New Statutory Deadline</label>
                  <input type="date" value={overrideDate} onChange={(e) => setOverrideDate(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5" />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Override Reason</label>
                  <input type="text" placeholder="e.g. Extended 18m first accounts period" value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5" />
                </div>
                <div className="flex items-center justify-between pt-1">
                  {job.is_deadline_overridden ? (
                    <button onClick={resetOverride} className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-rose-600"><RotateCcw className="h-3 w-3" /> Revert to Original</button>
                  ) : <span />}
                  <button onClick={saveOverride} className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700">Apply Override</button>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase text-slate-500">Checklist ({doneCount}/{job.checklist.length})</h3>
              <span className="text-xs font-semibold text-indigo-600 tabular-nums">{pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 mb-3">
              <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="space-y-1.5 mb-2.5">
              {job.checklist.map((task) => (
                <label key={task.id} className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs ${task.done ? 'border-emerald-200 bg-emerald-50/40 text-slate-400 line-through' : 'border-slate-200 bg-white text-slate-700'}`}>
                  <input type="checkbox" checked={task.done} onChange={() => onToggleChecklist(task.id)} className="mt-0.5 rounded border-slate-300 text-indigo-600" />
                  <span className="flex-1">{task.title}</span>
                  {task.custom && <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-600">Custom</span>}
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add one-off checklist task..."
                value={customTaskInput}
                onChange={(e) => setCustomTaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customTaskInput.trim()) {
                    onAddChecklistItem(customTaskInput);
                    setCustomTaskInput('');
                  }
                }}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
              />
              <button onClick={() => { if (customTaskInput.trim()) { onAddChecklistItem(customTaskInput); setCustomTaskInput(''); } }} className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">+ Add</button>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase text-slate-500 mb-3">Activity Log</h3>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Add internal note..."
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && noteInput.trim()) {
                    onAddNote(noteInput);
                    setNoteInput('');
                  }
                }}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <button onClick={() => { onAddNote(noteInput); setNoteInput(''); }} className="rounded-lg bg-slate-900 px-3 py-2 text-white"><Send className="h-3.5 w-3.5" /></button>
            </div>
            <div className="space-y-2">
              {job.activityLog.length === 0 ? (
                <div className="text-xs text-slate-400">No activity recorded yet.</div>
              ) : (
                job.activityLog.map((entry) => (
                  <div key={entry.id} className="flex gap-2 text-xs">
                    <Avatar userId={entry.userId} size="xs" />
                    <div className="flex-1 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                      <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                        <span className="font-semibold text-slate-700">{getUserObj(entry.userId).name}</span>
                        <span>{entry.date}</span>
                      </div>
                      <p className="text-slate-700">{entry.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// NEW JOB MODAL
// ============================================================
function NewJobModal({ clients, onClose, onCreate }) {
  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [serviceType, setServiceType] = useState('accounts');
  const [periodLabel, setPeriodLabel] = useState('YE 31 Mar 2026');
  const [chaseDate, setChaseDate] = useState('');
  const [statutoryDeadline, setStatutoryDeadline] = useState(addDaysIso(TODAY, 90));
  const [assigneeId, setAssigneeId] = useState('u1');
  const [reviewerId, setReviewerId] = useState('u2');

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!clientId) return;
          onCreate({ clientId, serviceType, periodLabel, chaseDate, statutory_deadline: statutoryDeadline, status: 'not_started', assigneeId, reviewerId });
        }}
        className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Create New Job</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>
        <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" required>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}
          </select>
          <input value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} placeholder="e.g. Q1 VAT" required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Chase Date (optional)</label>
            <input type="date" value={chaseDate} onChange={(e) => setChaseDate(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Statutory Due</label>
            <input type="date" value={statutoryDeadline} onChange={(e) => setStatutoryDeadline(e.target.value)} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Assignee</label>
            <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Reviewer</label>
            <select value={reviewerId} onChange={(e) => setReviewerId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Create Job</button>
        </div>
      </form>
    </div>
  );
}
