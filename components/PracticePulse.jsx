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
  FileSignature,
  UserCheck,
  UserPlus,
  Repeat,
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

const EL_STATUSES = [
  { id: 'not_sent', label: 'Not Sent', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
  { id: 'sent', label: 'Sent', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'signed', label: 'Signed', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'renewal_due', label: 'Renewal Due', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' },
  { id: 'superseded', label: 'Superseded', badgeClass: 'bg-slate-200 text-slate-600 border-slate-300' },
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

const SCOPE_OPTIONS = [
  { id: 'accounts', label: 'Accounts & CT600' },
  { id: 'cs01', label: 'CS01' },
  { id: 'vat', label: 'VAT Returns' },
  { id: 'mtd', label: 'MTD Quarterly' },
  { id: 'payroll', label: 'Payroll' },
  { id: 'sa100', label: 'Self Assessment (SA100)' },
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
  'company_name', 'entity_type', 'company_number', 'utr', 'vat_number', 'paye_ref',
  'year_end', 'vat_stagger', 'mtd_enabled', 'payroll_frequency', 'contact_name',
  'contact_email', 'contact_phone', 'address', 'aml_risk_level', 'aml_check_done_at',
  'aml_next_review_date', 'bio_id_stored', 'bio_id_provider_or_ref', 'notes',
];

const DEFAULT_ONBOARDING_CHECKLIST = [
  { id: 'ob-aml', label: 'AML & Biometric ID verified', done: false },
  { id: 'ob-el', label: 'Engagement Letter signed', done: false },
  { id: 'ob-648', label: '64-8 / Agent authorisation requested', done: false },
  { id: 'ob-clear', label: 'Prior accountant clearance letter sent', done: false },
  { id: 'ob-auth', label: 'Companies House auth code logged', done: false },
];

const EMAIL_TEMPLATES = [
  {
    id: 'records_request',
    label: 'Records Request',
    subject: (client, job) => `Records needed: ${job ? `${getServiceObj(job.serviceType).short} (${job.periodLabel})` : client?.name}`,
    body: (client, job, firm) =>
      `Hi ${client?.contactName?.split(' ')[0] || 'there'},\n\nJust a quick reminder that we need the remaining records for ${client?.name}${job ? ` — ${getServiceObj(job.serviceType).label} (${job.periodLabel}), statutory deadline ${formatDateShort(job.statutory_deadline)}` : ''}.\n${job?.missing_items?.length ? `\nStill missing:\n${job.missing_items.map((m) => `- ${m}`).join('\n')}\n` : ''}\nPlease send these over when you have a moment so we can keep everything on track.\n\nThanks,\n${firm?.firmName || 'The Team'}`,
  },
  {
    id: 'draft_approval',
    label: 'Draft Accounts Approval',
    subject: (client, job) => `Draft accounts for approval — ${client?.name}${job ? ` (${job.periodLabel})` : ''}`,
    body: (client, job, firm) =>
      `Hi ${client?.contactName?.split(' ')[0] || 'there'},\n\nPlease find attached the draft accounts${job ? ` for ${job.periodLabel}` : ''} for your review and approval. The filing deadline is ${job ? formatDateShort(job.statutory_deadline) : 'coming up soon'}.\n\nLet us know if you have any questions or are happy to approve and sign.\n\nKind regards,\n${firm?.firmName || 'The Team'}`,
  },
  {
    id: 'vat_liability',
    label: 'VAT Liability Reminder',
    subject: (client, job) => `VAT Return reminder — ${client?.name}${job ? ` (${job.periodLabel})` : ''}`,
    body: (client, job, firm) =>
      `Hi ${client?.contactName?.split(' ')[0] || 'there'},\n\nYour VAT return${job ? ` (${job.periodLabel})` : ''} is due by ${job ? formatDateShort(job.statutory_deadline) : 'the 7th'}. Please confirm you are happy for us to submit and ensure payment is scheduled for the due date.\n\nThanks,\n${firm?.firmName || 'The Team'}`,
  },
  {
    id: 'sa_chase',
    label: 'SA100 Records Chase',
    subject: (client) => `Self Assessment (SA100) records request — ${client?.name || ''}`,
    body: (client, _job, firm) =>
      `Hi ${client?.contactName?.split(' ')[0] || 'there'},\n\nPlease send over your Self Assessment records (P60/P11D, bank interest, dividends, rental income/expenses, pension contributions) so we can prepare your tax return well ahead of the 31 January deadline.\n\nKind regards,\n${firm?.firmName || 'The Team'}`,
  },
  {
    id: 'overdue_invoice',
    label: 'Overdue Invoice Reminder',
    subject: (client) => `Friendly reminder: Overdue invoice — ${client?.name || ''}`,
    body: (client, _job, firm) =>
      `Hi ${client?.contactName?.split(' ')[0] || 'there'},\n\nJust a polite reminder that there is an overdue balance on your account with ${firm?.firmName || 'us'}.\n\nIf you have already sent payment, please disregard this note. Otherwise, we would appreciate payment at your earliest convenience.\n\nKind regards,\n${firm?.firmName || 'The Team'}`,
  },
];

const getMtdWave = (qualifyingIncome) => {
  const inc = Number(qualifyingIncome) || 0;
  if (inc >= 50000) return { label: 'Wave 1 (Apr 2026)', className: 'bg-rose-50 text-rose-700 border-rose-200' };
  if (inc >= 30000) return { label: 'Wave 2 (Apr 2027)', className: 'bg-amber-50 text-amber-800 border-amber-200' };
  if (inc >= 20000) return { label: 'Wave 3 (Apr 2028)', className: 'bg-sky-50 text-sky-700 border-sky-200' };
  return null;
};

const suggestNextClientRef = (clients) => {
  let maxNum = 0;
  clients.forEach((c) => {
    const m = String(c.client_ref || '').match(/(\d+)$/);
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
  });
  return `CL-${String(maxNum + 1).padStart(3, '0')}`;
};

const parseBoolCsv = (val) => ['true', 'yes', '1', 'y'].includes(String(val || '').trim().toLowerCase());
const parseDateCsv = (val) => {
  const s = String(val || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};

const daysLeftForSoftDelete = (deletedAtIso) => {
  if (!deletedAtIso) return 30;
  const diffDays = Math.floor((Date.now() - new Date(deletedAtIso).getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, 30 - diffDays);
};

const SAMPLE_CSV = `${CSV_HEADERS.join(',')}
Wharfedale Bakery Ltd,Limited Company,11928374,55102 93847,GB 309 1122 33,120/WB99210,31 Mar,1 Mar/Jun/Sep/Dec,false,Monthly,Claire Foster,claire@wharfedalebakery.co.uk,01943 881022,"12 Kirkgate, Otley LS21 3HJ",low,2026-06-15,2028-06-15,true,Thirdfort #TF-9102,Uses Xero + Dext`;

// --- Date & Period Helpers ---
const toIso = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseIso = (isoDate) => {
  if (!isoDate) return new Date(TODAY + 'T00:00:00');
  const [y, m, d] = String(isoDate).slice(0, 10).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

const addDaysIso = (isoDate, days) => {
  const d = parseIso(isoDate);
  d.setDate(d.getDate() + days);
  return toIso(d);
};

const addMonthsIso = (isoDate, months) => {
  const d = parseIso(isoDate);
  const origDay = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(origDay, maxDay));
  return toIso(d);
};

const lastDayOfMonthIso = (year, monthIndex0) => {
  return toIso(new Date(year, monthIndex0 + 1, 0));
};

const formatDateShort = (isoDate) => {
  if (!isoDate) return '—';
  const parts = String(isoDate).slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const [y, m, d] = parts;
  return `${d} ${MONTH_NAMES[(m - 1) % 12]} ${String(y).slice(-2)}`;
};

const formatPeriodCovered = (start, end) => {
  if (!start && !end) return '';
  if (start && end) return `${formatDateShort(start)} – ${formatDateShort(end)}`;
  return end ? `Period ending ${formatDateShort(end)}` : `From ${formatDateShort(start)}`;
};

const formatGBP = (amount) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(Number(amount) || 0);

const daysFromToday = (isoDate) => {
  if (!isoDate) return 9999;
  return Math.round((parseIso(isoDate) - parseIso(TODAY)) / (1000 * 60 * 60 * 24));
};

// --- UK Statutory Deadline Calculators ---
// VAT: 1 calendar month and 7 days after period end (always the 7th of month+2 for month-end periods)
const calcVatDeadline = (periodEndIso) => {
  if (!periodEndIso) return '';
  const end = parseIso(periodEndIso);
  // Month after period end + 1 month => 7th (e.g. 31 Mar -> 7 May; 30 Jun -> 7 Aug)
  const due = new Date(end.getFullYear(), end.getMonth() + 2, 7);
  return toIso(due);
};

// Accounts (Companies House): 9 calendar months after accounting reference date (period end)
const calcCompaniesHouseAccountsDeadline = (periodEndIso) => {
  if (!periodEndIso) return '';
  const end = parseIso(periodEndIso);
  const dueYear = end.getFullYear();
  const dueMonth = end.getMonth() + 9;
  const target = new Date(dueYear, dueMonth, 1);
  const lastDayOfOrig = new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate();
  const isEndOfMonth = end.getDate() === lastDayOfOrig;
  const maxDayTarget = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(isEndOfMonth ? maxDayTarget : Math.min(end.getDate(), maxDayTarget));
  return toIso(target);
};

// CS01: 14 days after made_up_to
const calcCs01Deadline = (madeUpToIso) => addDaysIso(madeUpToIso, 14);

// MTD Quarterly Update: 1 month + 7 days after period end
// - For 5th-of-month tax quarters (e.g. 5 Jul -> 7 Aug): month + 1, day 7
// - For month-end quarters (e.g. 30 Jun -> 7 Aug, 31 Mar -> 7 May): month + 2, day 7
const calcMtdDeadline = (periodEndIso) => {
  if (!periodEndIso) return '';
  const end = parseIso(periodEndIso);
  const monthOffset = end.getDate() <= 7 ? 1 : 2;
  return toIso(new Date(end.getFullYear(), end.getMonth() + monthOffset, 7));
};

const toTitleCase = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase());

// Convert Companies House "LASTNAME, Firstname Middle" -> "Firstname Middle Lastname"
const formatOfficerName = (raw) => {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.includes(',')) {
    const [last, ...rest] = s.split(',');
    const first = rest.join(' ').trim();
    return `${toTitleCase(first)} ${toTitleCase(last.trim())}`.trim();
  }
  return toTitleCase(s);
};

// Capitalise officer role (e.g. "director" -> "Director", "corporate-director" -> "Corporate Director")
const formatOfficerRole = (role) => {
  const cleaned = String(role || 'director').replace(/[-_]+/g, ' ').trim();
  return toTitleCase(cleaned) || 'Director';
};

// Keep only active (non-resigned) officers and format name + role
const filterActiveOfficers = (list) => {
  if (!Array.isArray(list)) return [];
  return list
    .filter((o) => !o?.resigned_on)
    .map((o) => ({
      name: formatOfficerName(o.name || o.full_name || 'Unknown'),
      officer_role: formatOfficerRole(o.officer_role || o.role || 'Director'),
      appointed_on: o.appointed_on || null,
      resigned_on: null,
    }));
};

const getNextTaxYear = (taxYear) => {
  const m = String(taxYear || '2025/26').match(/^(\d{4})\/(\d{2})$/);
  if (!m) return '2026/27';
  const y1 = Number(m[1]) + 1;
  const y2 = String(y1 + 1).slice(-2);
  return `${y1}/${y2}`;
};

const getSaDeadlineFromTaxYear = (taxYear) => {
  // 2025/26 ends 5 Apr 2026 -> online filing due 31 Jan 2027
  const m = String(taxYear || '2025/26').match(/^(\d{4})\/(\d{2})$/);
  const startYear = m ? Number(m[1]) : 2025;
  return `${startYear + 2}-01-31`;
};

// Compute the next recurring job period & deadline when a job is marked Filed
const computeNextRecurringJob = (job, client, templates = DEFAULT_TEMPLATES) => {
  const tmpl = templates.find((t) => t.id === job.serviceType) || DEFAULT_TEMPLATES[0];
  const leadDays = tmpl.chaseLeadDays || 21;

  let nextStart = '';
  let nextEnd = '';
  let nextDeadline = '';
  let nextLabel = '';

  if (job.serviceType === 'vat') {
    const isMonthly = String(client?.vatStagger || '').toLowerCase() === 'monthly';
    const stepMonths = isMonthly ? 1 : 3;
    const baseEnd = job.period_end || TODAY;
    const endObj = parseIso(baseEnd);
    const startObj = new Date(endObj.getFullYear(), endObj.getMonth() + 1, 1);
    nextStart = toIso(startObj);
    nextEnd = lastDayOfMonthIso(startObj.getFullYear(), startObj.getMonth() + stepMonths - 1);
    nextDeadline = calcVatDeadline(nextEnd);
    const endParsed = parseIso(nextEnd);
    nextLabel = isMonthly
      ? `VAT ${MONTH_NAMES[startObj.getMonth()]} ${startObj.getFullYear()} (Monthly)`
      : `VAT ${MONTH_NAMES[startObj.getMonth()]}–${MONTH_NAMES[endParsed.getMonth()]} ${endParsed.getFullYear()}`;
  } else if (job.serviceType === 'accounts') {
    const baseEnd = job.period_end || TODAY;
    const baseStart = job.period_start || toIso(new Date(parseIso(baseEnd).getFullYear() - 1, parseIso(baseEnd).getMonth(), parseIso(baseEnd).getDate() + 1));
    nextStart = addMonthsIso(baseStart, 12);
    nextEnd = addMonthsIso(baseEnd, 12);
    nextDeadline = calcCompaniesHouseAccountsDeadline(nextEnd);
    nextLabel = `YE ${formatDateShort(nextEnd)}`;
  } else if (job.serviceType === 'cs01') {
    const baseEnd = job.period_end || addDaysIso(job.statutory_deadline, -14);
    nextStart = addDaysIso(baseEnd, 1);
    nextEnd = addMonthsIso(baseEnd, 12);
    nextDeadline = calcCs01Deadline(nextEnd);
    nextLabel = `CS01 (Made up to ${formatDateShort(nextEnd)})`;
  } else if (job.serviceType === 'mtd') {
    const baseEnd = job.period_end || TODAY;
    const endObj = parseIso(baseEnd);
    const startObj = new Date(endObj.getFullYear(), endObj.getMonth() + 1, 1);
    nextStart = toIso(startObj);
    nextEnd = lastDayOfMonthIso(startObj.getFullYear(), startObj.getMonth() + 2);
    nextDeadline = calcMtdDeadline(nextEnd);
    const endParsed = parseIso(nextEnd);
    nextLabel = `MTD ${MONTH_NAMES[startObj.getMonth()]}–${MONTH_NAMES[endParsed.getMonth()]} ${endParsed.getFullYear()}`;
  } else if (job.serviceType === 'payroll') {
    const isWeekly = String(client?.payrollFrequency || '').toLowerCase() === 'weekly';
    if (isWeekly) {
      nextStart = addDaysIso(job.period_end || job.statutory_deadline, 1);
      nextEnd = addDaysIso(nextStart, 6);
      nextDeadline = nextEnd;
      nextLabel = `Payroll wk ending ${formatDateShort(nextEnd)}`;
    } else {
      const baseEnd = job.period_end || job.statutory_deadline;
      const endObj = parseIso(baseEnd);
      const startObj = new Date(endObj.getFullYear(), endObj.getMonth() + 1, 1);
      nextStart = toIso(startObj);
      nextEnd = lastDayOfMonthIso(startObj.getFullYear(), startObj.getMonth());
      nextDeadline = nextEnd;
      nextLabel = `Payroll ${MONTH_NAMES[startObj.getMonth()]} ${startObj.getFullYear()}`;
    }
  }

  return {
    clientId: job.clientId,
    serviceType: job.serviceType,
    period_start: nextStart,
    period_end: nextEnd,
    periodLabel: nextLabel,
    statutory_deadline: nextDeadline,
    chaseDate: addDaysIso(nextDeadline, -leadDays),
    status: 'not_started',
    assigneeId: job.assigneeId,
    reviewerId: job.reviewerId,
  };
};

// Pre-populate New Job modal fields when client or service changes
const suggestNewJobDefaults = (client, serviceType) => {
  const todayObj = new Date();
  const y = todayObj.getFullYear();
  const m = todayObj.getMonth();

  if (serviceType === 'vat') {
    const isMonthly = String(client?.vatStagger || '').toLowerCase() === 'monthly';
    const start = toIso(new Date(y, m, 1));
    const end = lastDayOfMonthIso(y, isMonthly ? m : m + 2);
    const endObj = parseIso(end);
    return {
      period_start: start,
      period_end: end,
      periodLabel: isMonthly ? `VAT ${MONTH_NAMES[m]} ${y} (Monthly)` : `VAT ${MONTH_NAMES[m]}–${MONTH_NAMES[endObj.getMonth()]} ${endObj.getFullYear()}`,
      statutory_deadline: calcVatDeadline(end),
    };
  }
  if (serviceType === 'accounts') {
    const end = client?.year_end_month && client?.year_end_day
      ? toIso(new Date(y, client.year_end_month - 1, client.year_end_day))
      : lastDayOfMonthIso(y, 2); // default 31 Mar
    const startObj = parseIso(end);
    startObj.setFullYear(startObj.getFullYear() - 1);
    startObj.setDate(startObj.getDate() + 1);
    return {
      period_start: toIso(startObj),
      period_end: end,
      periodLabel: `YE ${formatDateShort(end)}`,
      statutory_deadline: calcCompaniesHouseAccountsDeadline(end),
    };
  }
  if (serviceType === 'cs01') {
    const madeUpTo = addDaysIso(TODAY, 30);
    return {
      period_start: addDaysIso(madeUpTo, -364),
      period_end: madeUpTo,
      periodLabel: `CS01 (Made up to ${formatDateShort(madeUpTo)})`,
      statutory_deadline: calcCs01Deadline(madeUpTo),
    };
  }
  if (serviceType === 'mtd') {
    const start = toIso(new Date(y, m, 1));
    const end = lastDayOfMonthIso(y, m + 2);
    const endObj = parseIso(end);
    return {
      period_start: start,
      period_end: end,
      periodLabel: `MTD ${MONTH_NAMES[m]}–${MONTH_NAMES[endObj.getMonth()]} ${endObj.getFullYear()}`,
      statutory_deadline: calcMtdDeadline(end),
    };
  }
  // payroll
  const start = toIso(new Date(y, m, 1));
  const end = lastDayOfMonthIso(y, m);
  return {
    period_start: start,
    period_end: end,
    periodLabel: `Payroll ${MONTH_NAMES[m]} ${y}`,
    statutory_deadline: end,
  };
};

// --- Invoice & Client Status Helpers ---
const getEffectiveInvoiceStatus = (inv) => {
  if ((inv.status === 'raised' || inv.status === 'part_paid') && inv.due_date && inv.due_date < TODAY) return 'overdue';
  return inv.status;
};

const getInvoiceOutstanding = (inv) => {
  const st = getEffectiveInvoiceStatus(inv);
  if (st === 'paid' || st === 'credited' || st === 'credit_note' || st === 'draft') return 0;
  return Math.max(0, Number(inv.amount_gross || 0) - Number(inv.amount_paid || 0));
};

const getInvoiceStatusObj = (id) => INVOICE_STATUSES.find((s) => s.id === id) || INVOICE_STATUSES[0];
const getElStatusObj = (id) => EL_STATUSES.find((s) => s.id === id) || EL_STATUSES[0];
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

const getCompaniesHouseUrl = (companyNumber) => {
  const norm = normalizeCompanyNumber(companyNumber);
  return norm ? `https://find-and-update.company-information.service.gov.uk/company/${norm}` : null;
};

const formatEntityLabel = (entityType) => {
  if (entityType === 'ltd' || entityType === 'Limited Company') return 'Limited Company';
  if (entityType === 'sole_trader' || entityType === 'Sole Trader') return 'Sole Trader';
  if (entityType === 'partnership' || entityType === 'Partnership') return 'Partnership';
  return entityType || 'Limited Company';
};

const makeChecklist = (templateId, templates = DEFAULT_TEMPLATES) => {
  const tmpl = templates.find((t) => t.id === templateId) || DEFAULT_TEMPLATES[0];
  return tmpl.checklist.map((title, idx) => ({ id: `${templateId}-t-${idx}`, title, done: false }));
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
  payrollFrequency: toTitleCase(d.payroll_frequency || 'none'),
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
  el_status: d.el_status || 'not_sent',
  el_date_sent: d.el_date_sent || '',
  el_date_signed: d.el_date_signed || '',
  el_next_review_date: d.el_next_review_date || '',
  el_ref: d.el_ref || '',
  el_doc_url: d.el_doc_url || '',
  el_scope: Array.isArray(d.el_scope) ? d.el_scope : [],
  officers: filterActiveOfficers(d.officers),
  key_contacts: Array.isArray(d.key_contacts) ? d.key_contacts : [],
  lastContactedAt: d.last_contacted_at || null,
  lastContactedById: d.last_contacted_by_id || 'u1',
  chLastSyncedAt: d.ch_last_synced_at || null,
  client_ref: d.client_ref || '',
  onboarding_checklist: Array.isArray(d.onboarding_checklist) && d.onboarding_checklist.length > 0 ? d.onboarding_checklist : DEFAULT_ONBOARDING_CHECKLIST,
  deleted_at: d.deleted_at || null,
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
  period_start: j.period_start || '',
  period_end: j.period_end || '',
  periodLabel: j.period_label,
  chaseDate: j.chase_date || '',
  filed_at: j.filed_at || '',
  next_follow_up_date: j.next_follow_up_date || '',
  original_calculated_deadline: j.original_calculated_deadline || j.statutory_deadline,
  is_deadline_overridden: Boolean(j.is_deadline_overridden),
  override_reason: j.override_reason || '',
  assigneeId: j.assignee_id || 'u1',
  reviewerId: j.reviewer_id || 'u2',
  lastChasedAt: j.last_chased_at || null,
  checklist: Array.isArray(j.checklist) && j.checklist.length > 0 ? j.checklist : makeChecklist(j.service_type, templates),
  activityLog: Array.isArray(j.activity_log) ? j.activity_log : [],
  missing_items: Array.isArray(j.missing_items) ? j.missing_items : [],
  budgeted_hours: j.budgeted_hours ?? '',
  logged_hours: j.logged_hours ?? '',
  prior_period_note: j.prior_period_note || '',
  deleted_at: j.deleted_at || null,
});

const mapSaFromDb = (r) => ({
  id: r.id,
  fullName: r.full_name,
  linkedClientId: r.linked_client_id || '',
  role: r.role || 'Director',
  utr: r.utr || '',
  niNumber: r.ni_number || '',
  dob: r.dob || '',
  email: r.email || '',
  phone: r.phone || '',
  taxYear: r.tax_year || '2025/26',
  deadline: r.deadline,
  status: r.status || 'not_started',
  mtdItsa: Boolean(r.mtd_itsa),
  poaDue: Boolean(r.poa_due),
  poaAmount: r.poa_amount ?? '',
  fee: r.fee ?? '',
  feeBilled: Boolean(r.fee_billed),
  filedAt: r.filed_at || '',
  notes: r.notes || '',
  qualifyingIncome: r.qualifying_income ?? '',
  deleted_at: r.deleted_at || null,
  createdAt: r.created_at || TODAY,
});

const mapInvoiceFromDb = (inv) => ({
  ...inv,
  amount_net: Number(inv.amount_net || 0),
  vat_amount: Number(inv.vat_amount || 0),
  amount_gross: Number(inv.amount_gross || 0),
  amount_paid: Number(inv.amount_paid || 0),
  line_items: Array.isArray(inv.line_items) ? inv.line_items : [],
  deleted_at: inv.deleted_at || null,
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

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else { inQuotes = !inQuotes; }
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
    headers.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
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

function ElBadge({ statusId }) {
  const s = getElStatusObj(statusId);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${s.badgeClass}`}>
      <FileSignature className="h-3 w-3" />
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

  const [saRecords, setSaRecords] = useState([]);
  const [clients, setClients] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
  const [firmSettings, setFirmSettings] = useState(DEFAULT_FIRM_SETTINGS);

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [focusAmlOnClient, setFocusAmlOnClient] = useState(false);

  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [saModalState, setSaModalState] = useState(null); // null | { mode, preset?, record? }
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
  const [saFilters, setSaFilters] = useState({ search: '', taxYear: 'all', status: 'all', mtdOnly: false, poaOnly: false });

  // 5-second Undo Toast
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, undoAction = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, undoAction });
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  };

  const saveSettingToDb = async (id, data) => {
    const { error } = await supabase.from('practice_settings').upsert([{ id, data, updated_at: new Date().toISOString() }]);
    if (error) showToast(`Settings save failed: ${error.message}`);
  };

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowQuickSearch((prev) => !prev);
      }
      if (e.key === 'Escape') setShowQuickSearch(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load initial data from Supabase
  useEffect(() => {
    async function loadPracticeData() {
      setLoading(true);
      try {
        const [clientsRes, jobsRes, invoicesRes, saRes, settingsRes] = await Promise.all([
          supabase.from('clients').select('*').order('company_name'),
          supabase.from('jobs').select('*').order('statutory_deadline'),
          supabase.from('invoices').select('*').order('created_at', { ascending: false }),
          supabase.from('self_assessments').select('*').order('deadline'),
          supabase.from('practice_settings').select('*'),
        ]);

        if (clientsRes.error) showToast(`Clients load failed: ${clientsRes.error.message}`);
        if (jobsRes.error) showToast(`Jobs load failed: ${jobsRes.error.message}`);
        if (invoicesRes.error) showToast(`Invoices load failed: ${invoicesRes.error.message}`);
        if (saRes.error && saRes.error.code !== 'PGRST205') showToast(`SA100 load failed: ${saRes.error.message}`);

        let loadedTemplates = DEFAULT_TEMPLATES;
        if (settingsRes.data) {
          const tmplRow = settingsRes.data.find((r) => r.id === 'templates');
          const firmRow = settingsRes.data.find((r) => r.id === 'firm_settings');
          if (Array.isArray(tmplRow?.data) && tmplRow.data.length > 0) {
            loadedTemplates = tmplRow.data;
            setTemplates(loadedTemplates);
          }
          if (firmRow?.data && typeof firmRow.data === 'object') {
            setFirmSettings({ ...DEFAULT_FIRM_SETTINGS, ...firmRow.data });
          }
        }

        if (clientsRes.data) setClients(clientsRes.data.map(mapClientFromDb));
        if (jobsRes.data) setJobs(jobsRes.data.map((j) => mapJobFromDb(j, loadedTemplates)));
        if (invoicesRes.data) setInvoices(invoicesRes.data.map(mapInvoiceFromDb));
        if (saRes.data) setSaRecords(saRes.data.map(mapSaFromDb));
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
  const visibleClients = useMemo(() => clients.filter((c) => !c.deleted_at), [clients]);
  const visibleJobs = useMemo(() => jobs.filter((j) => !j.deleted_at), [jobs]);
  const visibleInvoices = useMemo(() => invoices.filter((i) => !i.deleted_at), [invoices]);
  const visibleSaRecords = useMemo(() => saRecords.filter((r) => !r.deleted_at), [saRecords]);
  const activeClientIds = useMemo(() => new Set(visibleClients.filter((c) => c.isActive !== false).map((c) => c.id)), [visibleClients]);

  const kpis = useMemo(() => {
    const activeJobs = visibleJobs.filter((j) => activeClientIds.has(j.clientId));
    const outstandingFees = visibleInvoices
      .filter((i) => i.status !== 'draft' && i.status !== 'credit_note' && i.status !== 'credited')
      .reduce((sum, i) => sum + getInvoiceOutstanding(i), 0);
    const saOpen = visibleSaRecords.filter((r) => r.status !== 'filed').length;
    return {
      overdue: activeJobs.filter(isOverdue).length,
      dueThisMonth: activeJobs.filter(isDueThisMonth).length,
      waitingClient: activeJobs.filter((j) => j.status === 'waiting_on_client' || j.status === 'chase_client').length,
      inReview: activeJobs.filter((j) => j.status === 'in_review').length,
      amlDue: visibleClients.filter(isAmlDueOrOverdue).length,
      outstandingFees,
      saOpen,
    };
  }, [jobs, clients, invoices, saRecords, activeClientIds]);

  // --- Companies House Sync (Company + Officers + Accounts & CS01 Jobs) ---
  const handleSyncCompaniesHouse = async (clientId, rawCompanyNumber, clientOverride = null) => {
    const client = clientOverride || clients.find((c) => c.id === clientId);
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

      const rawOfficers = Array.isArray(ch.officers)
        ? ch.officers
        : Array.isArray(ch.directors)
        ? ch.directors
        : null;
      const fetchedOfficers = rawOfficers
        ? filterActiveOfficers(rawOfficers)
        : filterActiveOfficers(client.officers);

      const updatePayload = {
        company_name: ch.company_name || client.name,
        company_number: ch.company_number || normalized,
        registered_address: ch.registered_address || client.address || null,
        year_end_day: ch.year_end_day || null,
        year_end_month: ch.year_end_month || null,
        year_end: yearEndStr,
        officers: fetchedOfficers,
        ch_last_synced_at: TODAY,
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
                year_end_day: ch.year_end_day || c.year_end_day,
                year_end_month: ch.year_end_month || c.year_end_month,
                officers: fetchedOfficers,
                chLastSyncedAt: TODAY,
              }
            : c
        )
      );

      const accountsTmpl = templates.find((t) => t.id === 'accounts') || DEFAULT_TEMPLATES[0];
      const cs01Tmpl = templates.find((t) => t.id === 'cs01') || DEFAULT_TEMPLATES[1];
      let skippedOverrideCount = 0;

      const upsertJob = async (serviceType, deadline, periodStart, periodEnd, periodLabel, leadDays) => {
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
              period_start: periodStart || null,
              period_end: periodEnd || null,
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
                period_start: periodStart || null,
                period_end: periodEnd || null,
                chase_date: addDaysIso(deadline, -leadDays),
                statutory_deadline: deadline,
                original_calculated_deadline: deadline,
                status: 'not_started',
                checklist: makeChecklist(serviceType, templates),
              },
            ])
            .select()
            .single();
          if (data) {
            setJobs((prev) => [mapJobFromDb(data, templates), ...prev]);
          }
        }
      };

      const accEnd = ch.accounts_next_period_end || '';
      const accStart = accEnd ? addDaysIso(addMonthsIso(accEnd, -12), 1) : '';
      await upsertJob(
        'accounts',
        ch.accounts_next_due,
        accStart,
        accEnd,
        accEnd ? `YE ${formatDateShort(accEnd)}` : 'Accounts & CT600',
        accountsTmpl.chaseLeadDays
      );

      const csEnd = ch.cs01_next_made_up_to || '';
      const csStart = csEnd ? addDaysIso(addMonthsIso(csEnd, -12), 1) : '';
      await upsertJob(
        'cs01',
        ch.cs01_next_due,
        csStart,
        csEnd,
        csEnd ? `CS01 (Made up to ${formatDateShort(csEnd)})` : 'CS01',
        cs01Tmpl.chaseLeadDays
      );

      const overrideMsg = skippedOverrideCount > 0 ? ` (${skippedOverrideCount} overridden preserved)` : '';
      const officerMsg = rawOfficers
        ? ` • ${fetchedOfficers.length} officer${fetchedOfficers.length === 1 ? '' : 's'}`
        : ' • API returned no officers array';
      showToast(`Synced ${ch.company_number}: Accounts & CS01 updated${officerMsg}${overrideMsg}`);
    } catch {
      showToast('Network error calling Companies House API');
    }
  };

  // --- Client CRUD ---
  const handleCreateClient = async (clientData, chData, initialJobs = {}) => {
    const entityMap = { 'Limited Company': 'ltd', 'Sole Trader': 'sole_trader', Partnership: 'partnership' };
    const payload = {
      company_name: clientData.name,
      entity_type: entityMap[clientData.entityType] || 'ltd',
      company_number: clientData.companyNumber !== '—' ? clientData.companyNumber : null,
      registered_address: clientData.address || null,
      primary_contact_name: clientData.contactName || null,
      primary_contact_email: clientData.contactEmail || null,
      client_ref: clientData.client_ref?.trim() || null,
      year_end: clientData.yearEnd || '31 Mar',
      vat_stagger: clientData.vatStagger || 'None',
      mtd_enabled: Boolean(clientData.mtdEnabled),
      payroll_frequency: String(clientData.payrollFrequency || 'none').toLowerCase(),
      onboarding_checklist: DEFAULT_ONBOARDING_CHECKLIST,
      el_scope: Object.entries(initialJobs).filter(([, checked]) => checked).map(([id]) => id),
      aml_status: clientData.aml_status || 'pending',
      officers: Array.isArray(chData?.officers) ? chData.officers : [],
      is_active: true,
    };

    const { data, error } = await supabase.from('clients').insert([payload]).select().single();
    if (error) {
      showToast(`Save failed: ${error.message}`);
      return;
    }

    const mapped = mapClientFromDb(data);
    setClients((prev) => [mapped, ...prev]);
    setShowNewClientModal(false);

    if (chData?.company_number && (initialJobs.accounts || initialJobs.cs01)) {
      await handleSyncCompaniesHouse(mapped.id, chData.company_number, mapped);
    } else if (initialJobs.accounts || initialJobs.cs01) {
      if (initialJobs.accounts) {
        const defs = suggestNewJobDefaults(mapped, 'accounts');
        await handleCreateJob({ clientId: mapped.id, serviceType: 'accounts', ...defs, status: 'not_started', silent: true });
      }
      if (initialJobs.cs01 && mapped.entityType !== 'Sole Trader') {
        const defs = suggestNewJobDefaults(mapped, 'cs01');
        await handleCreateJob({ clientId: mapped.id, serviceType: 'cs01', ...defs, status: 'not_started', silent: true });
      }
    }
    if (initialJobs.vat) {
      const defs = suggestNewJobDefaults(mapped, 'vat');
      await handleCreateJob({ clientId: mapped.id, serviceType: 'vat', ...defs, status: 'not_started', silent: true });
    }
    if (initialJobs.mtd) {
      const defs = suggestNewJobDefaults(mapped, 'mtd');
      await handleCreateJob({ clientId: mapped.id, serviceType: 'mtd', ...defs, status: 'not_started', silent: true });
    }
    if (initialJobs.payroll) {
      const defs = suggestNewJobDefaults(mapped, 'payroll');
      await handleCreateJob({ clientId: mapped.id, serviceType: 'payroll', ...defs, status: 'not_started', silent: true });
    }
    showToast(`Saved ${mapped.name} and created selected jobs`);
  };

  const handleUpdateClientPatch = async (clientId, patch, toastMessage) => {
    const entityMap = { 'Limited Company': 'ltd', 'Sole Trader': 'sole_trader', Partnership: 'partnership' };
    const dbPayload = {};
    if (patch.client_ref !== undefined) dbPayload.client_ref = patch.client_ref || null;
    if (patch.onboarding_checklist !== undefined) dbPayload.onboarding_checklist = patch.onboarding_checklist;
    if (patch.name !== undefined) dbPayload.company_name = patch.name;
    if (patch.entityType !== undefined) dbPayload.entity_type = entityMap[patch.entityType] || 'ltd';
    if (patch.companyNumber !== undefined) dbPayload.company_number = patch.companyNumber && patch.companyNumber !== '—' ? normalizeCompanyNumber(patch.companyNumber) : null;
    if (patch.utr !== undefined) dbPayload.utr = patch.utr && patch.utr !== '—' ? patch.utr : null;
    if (patch.vatNumber !== undefined) dbPayload.vat_number = patch.vatNumber && patch.vatNumber !== '—' ? patch.vatNumber : null;
    if (patch.payeRef !== undefined) dbPayload.paye_ref = patch.payeRef && patch.payeRef !== '—' ? patch.payeRef : null;
    if (patch.yearEnd !== undefined) dbPayload.year_end = patch.yearEnd || null;
    if (patch.vatStagger !== undefined) dbPayload.vat_stagger = patch.vatStagger || 'None';
    if (patch.mtdEnabled !== undefined) dbPayload.mtd_enabled = Boolean(patch.mtdEnabled);
    if (patch.payrollFrequency !== undefined) dbPayload.payroll_frequency = String(patch.payrollFrequency || 'none').toLowerCase();
    if (patch.address !== undefined) dbPayload.registered_address = patch.address || null;
    if (patch.contactName !== undefined) dbPayload.primary_contact_name = patch.contactName || null;
    if (patch.contactEmail !== undefined) dbPayload.primary_contact_email = patch.contactEmail || null;
    if (patch.contactPhone !== undefined) dbPayload.primary_contact_phone = patch.contactPhone && patch.contactPhone !== '—' ? patch.contactPhone : null;
    if (patch.accountManagerId !== undefined) dbPayload.account_manager_id = patch.accountManagerId;
    if (patch.aml_status !== undefined) dbPayload.aml_status = patch.aml_status;
    if (patch.aml_risk_level !== undefined) dbPayload.aml_risk_level = patch.aml_risk_level;
    if (patch.aml_check_done_at !== undefined) dbPayload.aml_check_done_at = patch.aml_check_done_at || null;
    if (patch.aml_next_review_date !== undefined) dbPayload.aml_next_review_date = patch.aml_next_review_date || null;
    if (patch.bio_id_stored !== undefined) dbPayload.bio_id_stored = Boolean(patch.bio_id_stored);
    if (patch.bio_id_provider_or_ref !== undefined) dbPayload.bio_id_provider_or_ref = patch.bio_id_provider_or_ref || null;
    if (patch.aml_notes !== undefined) dbPayload.aml_notes = patch.aml_notes || null;
    if (patch.notes !== undefined) dbPayload.notes = patch.notes || null;
    if (patch.el_status !== undefined) dbPayload.el_status = patch.el_status;
    if (patch.el_date_sent !== undefined) dbPayload.el_date_sent = patch.el_date_sent || null;
    if (patch.el_date_signed !== undefined) dbPayload.el_date_signed = patch.el_date_signed || null;
    if (patch.el_next_review_date !== undefined) dbPayload.el_next_review_date = patch.el_next_review_date || null;
    if (patch.el_ref !== undefined) dbPayload.el_ref = patch.el_ref || null;
    if (patch.el_doc_url !== undefined) dbPayload.el_doc_url = patch.el_doc_url || null;
    if (patch.el_scope !== undefined) dbPayload.el_scope = patch.el_scope;
    if (patch.officers !== undefined) dbPayload.officers = patch.officers;
    if (patch.key_contacts !== undefined) dbPayload.key_contacts = patch.key_contacts;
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
      title: `Move ${client.name} to Recently Deleted?`,
      message: 'This hides the client from daily views. You can restore it within 30 days under Settings → Recently Deleted.',
      onConfirm: async () => {
        const nowIso = new Date().toISOString();
        const { error } = await supabase.from('clients').update({ deleted_at: nowIso }).eq('id', client.id);
        if (error) { showToast(`Delete failed: ${error.message}`); setConfirmDelete(null); return; }
        setClients((prev) => prev.map((c) => (c.id === client.id ? { ...c, deleted_at: nowIso } : c)));
        if (selectedClientId === client.id) setSelectedClientId(null);
        setConfirmDelete(null);
        showToast(`Deleted ${client.name}`);
      },
    });
  };

  const handleImportClients = async (newRows) => {
    const entityMap = { 'limited company': 'ltd', ltd: 'ltd', 'sole trader': 'sole_trader', sole_trader: 'sole_trader', partnership: 'partnership' };
    const payloads = newRows
      .filter((r) => r.company_name?.trim())
      .map((r) => {
        const doneAt = parseDateCsv(r.aml_check_done_at);
        const reviewAt = parseDateCsv(r.aml_next_review_date);
        const amlStatus = !doneAt
          ? 'pending'
          : reviewAt && daysFromToday(reviewAt) < 0
          ? 'expired'
          : reviewAt && daysFromToday(reviewAt) <= 30
          ? 'due_soon'
          : 'verified';
        return {
          client_ref: r.client_ref?.trim() || null,
          company_name: r.company_name.trim(),
          entity_type: entityMap[String(r.entity_type || 'ltd').toLowerCase()] || 'ltd',
          company_number: r.company_number ? normalizeCompanyNumber(r.company_number) : null,
          utr: r.utr?.trim() || null,
          vat_number: r.vat_number?.trim() || null,
          paye_ref: r.paye_ref?.trim() || null,
          year_end: r.year_end?.trim() || null,
          vat_stagger: r.vat_stagger?.trim() || 'None',
          mtd_enabled: parseBoolCsv(r.mtd_enabled),
          payroll_frequency: String(r.payroll_frequency || 'none').trim().toLowerCase(),
          registered_address: r.address?.trim() || null,
          primary_contact_name: r.contact_name?.trim() || null,
          primary_contact_email: r.contact_email?.trim() || null,
          primary_contact_phone: r.contact_phone?.trim() || null,
          aml_risk_level: ['low', 'medium', 'high'].includes(String(r.aml_risk_level || '').toLowerCase()) ? String(r.aml_risk_level).toLowerCase() : 'low',
          aml_check_done_at: doneAt,
          aml_next_review_date: reviewAt,
          aml_status: amlStatus,
          bio_id_stored: parseBoolCsv(r.bio_id_stored),
          bio_id_provider_or_ref: r.bio_id_provider_or_ref?.trim() || null,
          notes: r.notes?.trim() || null,
          onboarding_checklist: DEFAULT_ONBOARDING_CHECKLIST,
          is_active: true,
        };
      });

    if (!payloads.length) { showToast('No valid rows found in CSV'); return; }

    const { data, error } = await supabase.from('clients').insert(payloads).select();
    if (error) { showToast(`Import failed: ${error.message}`); return; }

    const mapped = data.map(mapClientFromDb);
    setClients((prev) => [...mapped, ...prev]);
    showToast(`Imported ${mapped.length} client${mapped.length === 1 ? '' : 's'} to Supabase`);
  };

  // --- Job CRUD + Silent Recurring Roll-Forward ---
  const handleCreateJob = async (form) => {
    const tmpl = templates.find((t) => t.id === form.serviceType) || DEFAULT_TEMPLATES[0];
    const chaseDate = form.chaseDate || addDaysIso(form.statutory_deadline, -tmpl.chaseLeadDays);

    const initLog = [
      { id: `act-${Date.now()}`, type: 'note', userId: currentUserId, message: form.autoCreatedNote || 'Job created.', date: `${TODAY} ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` },
    ];
    const initChecklist = makeChecklist(form.serviceType, templates);

    const { data, error } = await supabase
      .from('jobs')
      .insert([
        {
          client_id: form.clientId,
          service_type: form.serviceType,
          period_label: form.periodLabel,
          period_start: form.period_start || null,
          period_end: form.period_end || null,
          chase_date: chaseDate,
          statutory_deadline: form.statutory_deadline,
          original_calculated_deadline: form.statutory_deadline,
          status: form.status || 'not_started',
          filed_at: form.status === 'filed' ? TODAY : null,
          assignee_id: form.assigneeId || currentUserId,
          reviewer_id: form.reviewerId || 'u2',
          checklist: initChecklist,
          activity_log: initLog,
          prior_period_note: form.prior_period_note || null,
        },
      ])
      .select()
      .single();

    if (error) {
      showToast(`Job save failed: ${error.message}`);
      return null;
    }

    const mapped = mapJobFromDb(data, templates);
    setJobs((prev) => [mapped, ...prev]);
    setShowNewJobModal(false);
    if (!form.silent) showToast(`Added ${getServiceObj(form.serviceType).short} job`);
    return mapped;
  };

  const updateJob = async (jobId, patch) => {
    const dbPatch = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.statutory_deadline !== undefined) dbPatch.statutory_deadline = patch.statutory_deadline;
    if (patch.chaseDate !== undefined) dbPatch.chase_date = patch.chaseDate || null;
    if (patch.periodLabel !== undefined) dbPatch.period_label = patch.periodLabel;
    if (patch.period_start !== undefined) dbPatch.period_start = patch.period_start || null;
    if (patch.period_end !== undefined) dbPatch.period_end = patch.period_end || null;
    if (patch.filed_at !== undefined) dbPatch.filed_at = patch.filed_at || null;
    if (patch.next_follow_up_date !== undefined) dbPatch.next_follow_up_date = patch.next_follow_up_date || null;
    if (patch.is_deadline_overridden !== undefined) dbPatch.is_deadline_overridden = Boolean(patch.is_deadline_overridden);
    if (patch.override_reason !== undefined) dbPatch.override_reason = patch.override_reason || null;
    if (patch.assigneeId !== undefined) dbPatch.assignee_id = patch.assigneeId;
    if (patch.reviewerId !== undefined) dbPatch.reviewer_id = patch.reviewerId;
    if (patch.checklist !== undefined) dbPatch.checklist = patch.checklist;
    if (patch.activityLog !== undefined) dbPatch.activity_log = patch.activityLog;
    if (patch.missing_items !== undefined) dbPatch.missing_items = patch.missing_items;
    if (patch.budgeted_hours !== undefined) dbPatch.budgeted_hours = patch.budgeted_hours === '' ? null : Number(patch.budgeted_hours);
    if (patch.logged_hours !== undefined) dbPatch.logged_hours = patch.logged_hours === '' ? null : Number(patch.logged_hours);
    if (patch.prior_period_note !== undefined) dbPatch.prior_period_note = patch.prior_period_note || null;

    if (Object.keys(dbPatch).length > 0) {
      const { error } = await supabase.from('jobs').update(dbPatch).eq('id', jobId);
      if (error) { showToast(`Job update failed: ${error.message}`); return; }
    }
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...patch } : j)));
  };

  const handleStatusChange = async (jobId, newStatus) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target || target.status === newStatus) return;
    const snapshot = { ...target };
    const sLabel = getStatusObj(newStatus).label;
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    const nextFiledAt = newStatus === 'filed' ? (target.filed_at || TODAY) : '';
    const updatedLog = [
      { id: `act-${Date.now()}`, type: 'status', userId: currentUserId, message: `Changed status to ${sLabel}${newStatus === 'filed' ? ` (Submitted ${formatDateShort(nextFiledAt)})` : ''}`, date: `${TODAY} ${nowTime}` },
      ...(target.activityLog || []),
    ];

    const { error } = await supabase.from('jobs').update({
      status: newStatus,
      filed_at: nextFiledAt || null,
      activity_log: updatedLog,
    }).eq('id', jobId);
    if (error) { showToast(`Status update failed: ${error.message}`); return; }

    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status: newStatus, filed_at: nextFiledAt, activityLog: updatedLog } : j)));

    // Silent Recurring Roll-Forward when marked Filed
    let autoCreatedJobId = null;
    if (newStatus === 'filed') {
      const client = clients.find((c) => c.id === target.clientId);
      const next = computeNextRecurringJob(target, client, templates);
      const alreadyExists = jobs.some(
        (j) =>
          j.clientId === target.clientId &&
          j.serviceType === target.serviceType &&
          (j.period_end === next.period_end || j.statutory_deadline === next.statutory_deadline) &&
          j.id !== target.id
      );

      if (!alreadyExists && next.statutory_deadline && client?.isActive !== false) {
        const created = await handleCreateJob({
          ...next,
          prior_period_note: target.prior_period_note || '',
          silent: true,
          autoCreatedNote: `Auto-created from filed job (${target.periodLabel}).`,
        });
        if (created) autoCreatedJobId = created.id;
      }

      showToast(
        autoCreatedJobId ? `Marked Filed • Next job created (${next.periodLabel})` : `Marked Filed`,
        async () => {
          await supabase.from('jobs').update({ status: snapshot.status }).eq('id', jobId);
          setJobs((prev) => prev.map((j) => (j.id === jobId ? snapshot : j)));
          if (autoCreatedJobId) {
            await supabase.from('jobs').delete().eq('id', autoCreatedJobId);
            setJobs((prev) => prev.filter((j) => j.id !== autoCreatedJobId));
          }
        }
      );
      return;
    }

    const shouldOfferUndo = target.status === 'filed';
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
      title: `Move ${getServiceObj(job.serviceType).short} job to Recently Deleted?`,
      message: `This hides "${job.periodLabel}" for ${clientName}. You can restore it within 30 days under Settings → Recently Deleted.`,
      onConfirm: async () => {
        const nowIso = new Date().toISOString();
        const { error } = await supabase.from('jobs').update({ deleted_at: nowIso }).eq('id', job.id);
        if (error) { showToast(`Delete failed: ${error.message}`); setConfirmDelete(null); return; }
        setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, deleted_at: nowIso } : j)));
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
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    const updatedLog = [
      { id: `act-${Date.now()}`, type: 'chase', userId: currentUserId, message: `Logged chase with ${client?.contactName || 'client'} — awaiting records.`, date: `${TODAY} ${nowTime}` },
      ...(job.activityLog || []),
    ];
    const { error } = await supabase.from('jobs').update({
      status: 'waiting_on_client',
      last_chased_at: TODAY,
      next_follow_up_date: null,
      activity_log: updatedLog,
    }).eq('id', jobId);
    if (error) { showToast(`Log chase failed: ${error.message}`); return; }

    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status: 'waiting_on_client', lastChasedAt: TODAY, next_follow_up_date: '', activityLog: updatedLog } : j)));

    if (client) {
      await supabase.from('clients').update({ last_contacted_at: TODAY, last_contacted_by_id: currentUserId }).eq('id', client.id);
      setClients((prev) => prev.map((c) => (c.id === client.id ? { ...c, lastContactedAt: TODAY, lastContactedById: currentUserId } : c)));
    }
    showToast(`Chase logged for ${client?.name || 'client'}`, async () => {
      await supabase.from('jobs').update({ status: jobSnapshot.status }).eq('id', jobId);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? jobSnapshot : j)));
    });
  };

  const handleToggleChecklist = (jobId, taskId) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        const nextList = j.checklist.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
        supabase.from('jobs').update({ checklist: nextList }).eq('id', jobId);
        return { ...j, checklist: nextList };
      })
    );
  };

  const handleAddChecklistItem = (jobId, title) => {
    if (!title.trim()) return;
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        const nextList = [...j.checklist, { id: `custom-${Date.now()}`, title: title.trim(), done: false, custom: true }];
        supabase.from('jobs').update({ checklist: nextList }).eq('id', jobId);
        return { ...j, checklist: nextList };
      })
    );
    showToast('Added custom checklist task');
  };

  const handleAddNote = (jobId, text) => {
    if (!text.trim()) return;
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        const nextLog = [{ id: `act-${Date.now()}`, type: 'note', userId: currentUserId, message: text.trim(), date: `${TODAY} ${nowTime}` }, ...(j.activityLog || [])];
        supabase.from('jobs').update({ activity_log: nextLog }).eq('id', jobId);
        return { ...j, activityLog: nextLog };
      })
    );
    showToast('Internal note added');
  };

  const handleCopy = (value, label) => {
    if (!value || value === '—') return;
    try { navigator.clipboard.writeText(value); } catch { /* ignore */ }
    showToast(`Copied ${label}`);
  };

  // --- Self Assessment CRUD + Silent Roll-Forward (Supabase) ---
  const handleSaveSaRecord = async (data, editingId = null) => {
    const dbPayload = {
      full_name: data.fullName,
      linked_client_id: data.linkedClientId || null,
      role: data.role || 'Director',
      utr: data.utr || null,
      ni_number: data.niNumber || null,
      dob: data.dob || null,
      email: data.email || null,
      phone: data.phone || null,
      tax_year: data.taxYear,
      deadline: data.deadline,
      status: data.status || 'not_started',
      mtd_itsa: Boolean(data.mtdItsa),
      poa_due: Boolean(data.poaDue),
      poa_amount: data.poaAmount ? Number(data.poaAmount) : null,
      fee: data.fee ? Number(data.fee) : null,
      fee_billed: Boolean(data.feeBilled),
      filed_at: data.status === 'filed' ? (data.filedAt || TODAY) : null,
      qualifying_income: data.qualifyingIncome === '' || data.qualifyingIncome === undefined ? null : Number(data.qualifyingIncome),
      notes: data.notes || null,
    };

    if (editingId) {
      const { data: updated, error } = await supabase.from('self_assessments').update(dbPayload).eq('id', editingId).select().single();
      if (error) { showToast(`SA100 update failed: ${error.message}`); return; }
      setSaRecords((prev) => prev.map((r) => (r.id === editingId ? mapSaFromDb(updated) : r)));
      showToast(`Updated SA100 for ${data.fullName}`);
    } else {
      const { data: inserted, error } = await supabase.from('self_assessments').insert([dbPayload]).select().single();
      if (error) { showToast(`SA100 save failed: ${error.message}`); return; }
      setSaRecords((prev) => [mapSaFromDb(inserted), ...prev]);
      showToast(`Added ${data.fullName} to Self Assessment`);
    }
    setSaModalState(null);
  };

  const handleSaStatusChange = async (recId, newStatus) => {
    const target = saRecords.find((r) => r.id === recId);
    if (!target || target.status === newStatus) return;
    const snapshot = { ...target };
    const nextFiledAt = newStatus === 'filed' ? (target.filedAt || TODAY) : null;

    const { error } = await supabase.from('self_assessments').update({ status: newStatus, filed_at: nextFiledAt }).eq('id', recId);
    if (error) { showToast(`SA100 status update failed: ${error.message}`); return; }

    let createdNext = null;
    if (newStatus === 'filed') {
      const nextTaxYear = getNextTaxYear(target.taxYear);
      const exists = saRecords.some((r) => r.fullName.toLowerCase() === target.fullName.toLowerCase() && r.taxYear === nextTaxYear && r.id !== target.id);
      if (!exists) {
        const { data: nextRow } = await supabase.from('self_assessments').insert([{
          full_name: target.fullName,
          linked_client_id: target.linkedClientId || null,
          role: target.role || 'Director',
          utr: target.utr || null,
          ni_number: target.niNumber || null,
          email: target.email || null,
          phone: target.phone || null,
          tax_year: nextTaxYear,
          deadline: getSaDeadlineFromTaxYear(nextTaxYear),
          status: 'not_started',
          mtd_itsa: Boolean(target.mtdItsa),
          poa_due: false,
          fee: target.fee ? Number(target.fee) : null,
          fee_billed: false,
          notes: `Auto-rolled from filed ${target.taxYear} return.`,
        }]).select().single();
        if (nextRow) createdNext = mapSaFromDb(nextRow);
      }
    }

    setSaRecords((prev) => {
      const updated = prev.map((r) => (r.id === recId ? { ...r, status: newStatus, filedAt: nextFiledAt || '' } : r));
      return createdNext ? [createdNext, ...updated] : updated;
    });

    showToast(
      createdNext ? `SA100 marked Filed • Rolled forward to ${createdNext.taxYear}` : `SA100 status: ${getStatusObj(newStatus).label}`,
      newStatus === 'filed'
        ? async () => {
            await supabase.from('self_assessments').update({ status: snapshot.status, filed_at: snapshot.filedAt || null }).eq('id', recId);
            if (createdNext) await supabase.from('self_assessments').delete().eq('id', createdNext.id);
            setSaRecords((prev) => prev.filter((r) => r.id !== createdNext?.id).map((r) => (r.id === recId ? snapshot : r)));
          }
        : null
    );
  };

  const requestDeleteSaRecord = (rec) => {
    setConfirmDelete({
      title: `Move ${rec.fullName} (${rec.taxYear}) to Recently Deleted?`,
      message: 'This hides the Self Assessment return. You can restore it within 30 days under Settings → Recently Deleted.',
      onConfirm: async () => {
        const nowIso = new Date().toISOString();
        const { error } = await supabase.from('self_assessments').update({ deleted_at: nowIso }).eq('id', rec.id);
        if (error) { showToast(`Delete failed: ${error.message}`); setConfirmDelete(null); return; }
        setSaRecords((prev) => prev.map((r) => (r.id === rec.id ? { ...r, deleted_at: nowIso } : r)));
        setConfirmDelete(null);
        showToast(`Removed ${rec.fullName}`);
      },
    });
  };

  // --- Billing Actions ---
  const handleMarkInvoicePaid = async (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target) return;
    const snapshot = { ...target };
    const { error } = await supabase.from('invoices').update({ status: 'paid', amount_paid: target.amount_gross, date_paid: TODAY }).eq('id', invId);
    if (error) { showToast(`Invoice update failed: ${error.message}`); return; }
    setInvoices((prev) => prev.map((inv) => (inv.id === invId ? { ...inv, status: 'paid', amount_paid: inv.amount_gross, date_paid: TODAY } : inv)));
    showToast(`Marked ${target.invoice_ref} as Paid`, async () => {
      await supabase.from('invoices').update({ status: snapshot.status, amount_paid: snapshot.amount_paid, date_paid: snapshot.date_paid || null }).eq('id', invId);
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleRevertInvoicePayment = async (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target) return;
    const snapshot = { ...target };
    const nextStatus = target.due_date && target.due_date < TODAY ? 'overdue' : 'raised';
    const { error } = await supabase.from('invoices').update({ status: nextStatus, amount_paid: 0, date_paid: null }).eq('id', invId);
    if (error) { showToast(`Revert failed: ${error.message}`); return; }
    setInvoices((prev) => prev.map((inv) => (inv.id === invId ? { ...inv, status: nextStatus, amount_paid: 0, date_paid: '' } : inv)));
    showToast(`Reverted ${target.invoice_ref} to ${nextStatus === 'overdue' ? 'Overdue' : 'Raised'}`, async () => {
      await supabase.from('invoices').update({ status: snapshot.status, amount_paid: snapshot.amount_paid, date_paid: snapshot.date_paid || null }).eq('id', invId);
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleIssueCreditNote = async (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target || target.status === 'credit_note' || target.status === 'credited') return;
    const cnCount = invoices.filter((i) => i.status === 'credit_note').length + 1;
    const cnRef = `CN-${TODAY.slice(0, 4)}-${String(cnCount).padStart(4, '0')}`;
    const cnLineItems = (target.line_items?.length
      ? target.line_items
      : [{ id: 'li-cn', description: target.description, qty: 1, unitPrice: target.amount_net, vatRate: target.vat_amount > 0 ? 20 : 0 }]
    ).map((li, i) => ({ ...li, id: `li-cn-${i}`, unitPrice: -Math.abs(Number(li.unitPrice) || 0) }));
    const cnPayload = {
      invoice_ref: cnRef, client_id: target.client_id, job_id: target.job_id || null,
      description: `Credit Note reversing ${target.invoice_ref}`,
      amount_net: -Math.abs(Number(target.amount_net) || 0),
      vat_amount: -Math.abs(Number(target.vat_amount) || 0),
      amount_gross: -Math.abs(Number(target.amount_gross) || 0),
      amount_paid: 0, status: 'credit_note', date_raised: TODAY, due_date: TODAY,
      payment_method: target.payment_method || 'bacs',
      line_items: cnLineItems,
      related_invoice_ref: target.invoice_ref,
    };
    const { data, error } = await supabase.from('invoices').insert([cnPayload]).select().single();
    if (error) { showToast(`Credit note failed: ${error.message}`); return; }
    const { error: voidErr } = await supabase.from('invoices').update({ status: 'credited', related_invoice_ref: cnRef }).eq('id', invId);
    if (voidErr) { showToast(`Credit note created (${cnRef}), but voiding original failed: ${voidErr.message}`); }
    const creditNote = {
      ...mapInvoiceFromDb(data),
      line_items: (target.line_items?.length ? target.line_items : [{ id: 'li-cn', description: target.description, qty: 1, unitPrice: target.amount_net, vatRate: target.vat_amount > 0 ? 20 : 0 }]).map((li, i) => ({ ...li, id: `li-cn-${i}`, unitPrice: -Math.abs(Number(li.unitPrice) || 0) })),
      related_invoice_ref: target.invoice_ref,
    };
    setInvoices((prev) => [creditNote, ...prev.map((inv) => (inv.id === invId ? { ...inv, status: 'credited', related_invoice_ref: cnRef } : inv))]);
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
    const { error } = await supabase.from('invoices').update({ amount_paid: newPaid, status: nextStatus, date_paid: nextDatePaid }).eq('id', invId);
    if (error) { showToast(`Payment update failed: ${error.message}`); return; }
    setInvoices((prev) => prev.map((inv) => (inv.id === invId ? { ...inv, amount_paid: newPaid, status: nextStatus, date_paid: nextDatePaid } : inv)));
    showToast(`Logged payment of ${formatGBP(add)} on ${target.invoice_ref}`, async () => {
      await supabase.from('invoices').update({ amount_paid: snapshot.amount_paid, status: snapshot.status, date_paid: snapshot.date_paid || null }).eq('id', invId);
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleSaveInvoice = async (data, editingId = null) => {
    if (editingId) {
      const dbPatch = {
        client_id: data.client_id, job_id: data.job_id || null, description: data.description,
        amount_net: data.amount_net, vat_amount: data.vat_amount, amount_gross: data.amount_gross,
        amount_paid: data.amount_paid, status: data.status, due_date: data.due_date,
        date_paid: data.date_paid || null, payment_method: data.payment_method, line_items: data.line_items || [],
      };
      const { error } = await supabase.from('invoices').update(dbPatch).eq('id', editingId);
      if (error) { showToast(`Invoice save failed: ${error.message}`); return; }
      setInvoices((prev) => prev.map((inv) => (inv.id === editingId ? { ...inv, ...data, status: getEffectiveInvoiceStatus(data) } : inv)));
      showToast(`Updated invoice ${data.invoice_ref || ''}`);
    } else {
      const nextNum = invoices.filter((i) => i.status !== 'credit_note').length + 1;
      const invoiceRef = `INV-${TODAY.slice(0, 4)}-${String(nextNum).padStart(4, '0')}`;
      const dbInsert = {
        invoice_ref: invoiceRef, client_id: data.client_id, job_id: data.job_id || null, description: data.description,
        amount_net: data.amount_net, vat_amount: data.vat_amount, amount_gross: data.amount_gross,
        amount_paid: data.amount_paid, status: data.status, date_raised: data.date_raised || TODAY,
        due_date: data.due_date, date_paid: data.date_paid || null, payment_method: data.payment_method, line_items: data.line_items || [],
      };
      const { data: inserted, error } = await supabase.from('invoices').insert([dbInsert]).select().single();
      if (error) { showToast(`Invoice creation failed: ${error.message}`); return; }
      setInvoices((prev) => [{ ...mapInvoiceFromDb(inserted), line_items: data.line_items || [], related_invoice_ref: null }, ...prev]);
      showToast(`Created ${invoiceRef} (${formatGBP(inserted.amount_gross)})`);
    }
    setInvoiceModalState(null);
  };

  const requestDeleteInvoice = (inv) => {
    setConfirmDelete({
      title: `Move ${inv.invoice_ref} to Recently Deleted?`,
      message: `This hides invoice ${inv.invoice_ref} (${formatGBP(inv.amount_gross)}). You can restore it within 30 days under Settings → Recently Deleted.`,
      onConfirm: async () => {
        const nowIso = new Date().toISOString();
        const { error } = await supabase.from('invoices').update({ deleted_at: nowIso }).eq('id', inv.id);
        if (error) { showToast(`Delete failed: ${error.message}`); setConfirmDelete(null); return; }
        setInvoices((prev) => prev.map((i) => (i.id === inv.id ? { ...i, deleted_at: nowIso } : i)));
        setConfirmDelete(null);
        showToast(`Deleted ${inv.invoice_ref}`);
      },
    });
  };

  // --- CSV Exports ---
  const handleExportFullBackupJson = () => {
    const backup = {
      exported_at: new Date().toISOString(),
      version: 'practicepulse-v9',
      clients,
      jobs,
      invoices,
      self_assessments: saRecords,
      practice_settings: { templates, firm_settings: firmSettings },
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `practicepulse-backup-${TODAY}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded full JSON backup (all 5 tables)');
  };

  const handleRestoreSoftDeleted = async (table, id) => {
    const { error } = await supabase.from(table).update({ deleted_at: null }).eq('id', id);
    if (error) { showToast(`Restore failed: ${error.message}`); return; }
    if (table === 'clients') setClients((prev) => prev.map((c) => (c.id === id ? { ...c, deleted_at: null } : c)));
    if (table === 'jobs') setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, deleted_at: null } : j)));
    if (table === 'invoices') setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, deleted_at: null } : i)));
    if (table === 'self_assessments') setSaRecords((prev) => prev.map((r) => (r.id === id ? { ...r, deleted_at: null } : r)));
    showToast('Record restored');
  };

  const handlePermanentDelete = async (table, id) => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) { showToast(`Permanent delete failed: ${error.message}`); return; }
    if (table === 'clients') setClients((prev) => prev.filter((c) => c.id !== id));
    if (table === 'jobs') setJobs((prev) => prev.filter((j) => j.id !== id));
    if (table === 'invoices') setInvoices((prev) => prev.filter((i) => i.id !== id));
    if (table === 'self_assessments') setSaRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Permanently deleted');
  };

  const handleBulkUpdateJobs = async (jobIds, patch) => {
    const dbPatch = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.assigneeId !== undefined) dbPatch.assignee_id = patch.assigneeId;
    if (Object.keys(dbPatch).length > 0) {
      const { error } = await supabase.from('jobs').update(dbPatch).in('id', jobIds);
      if (error) { showToast(`Bulk update failed: ${error.message}`); return; }
    }
    const idSet = new Set(jobIds);
    setJobs((prev) => prev.map((j) => (idSet.has(j.id) ? { ...j, ...patch } : j)));
    showToast(`Updated ${jobIds.length} job${jobIds.length === 1 ? '' : 's'}`);
  };

  const handleGenerateMtdQuarters = async (saPerson) => {
    const startYear = 2026;
    const quarters = [
      { start: `${startYear}-04-06`, end: `${startYear}-07-05`, due: `${startYear}-08-07`, label: `MTD Q1 ${startYear}/${String(startYear + 1).slice(-2)}` },
      { start: `${startYear}-07-06`, end: `${startYear}-10-05`, due: `${startYear}-11-07`, label: `MTD Q2 ${startYear}/${String(startYear + 1).slice(-2)}` },
      { start: `${startYear}-10-06`, end: `${startYear + 1}-01-05`, due: `${startYear + 1}-02-07`, label: `MTD Q3 ${startYear}/${String(startYear + 1).slice(-2)}` },
      { start: `${startYear + 1}-01-06`, end: `${startYear + 1}-04-05`, due: `${startYear + 1}-05-07`, label: `MTD Q4 ${startYear}/${String(startYear + 1).slice(-2)}` },
    ];
    let targetClientId = saPerson.linkedClientId;
    if (!targetClientId) {
      showToast('Link this person to a client first to generate MTD quarterly jobs');
      return;
    }
    let created = 0;
    for (const q of quarters) {
      const exists = visibleJobs.some((j) => j.clientId === targetClientId && j.serviceType === 'mtd' && j.statutory_deadline === q.due);
      if (!exists) {
        const res = await handleCreateJob({
          clientId: targetClientId,
          serviceType: 'mtd',
          period_start: q.start,
          period_end: q.end,
          periodLabel: q.label,
          statutory_deadline: q.due,
          status: 'not_started',
          silent: true,
        });
        if (res) created++;
      }
    }
    showToast(created > 0 ? `Generated ${created} MTD quarterly jobs` : 'All 4 MTD quarters already exist');
  };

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
      c.name, c.yearEnd,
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
    const headers = ['client', 'service', 'period_start', 'period_end', 'period', 'status', 'chase_date', 'statutory_deadline', 'submitted_date', 'overridden', 'assignee'];
    const rows = filteredJobs.map((j) => [
      clients.find((c) => c.id === j.clientId)?.name || '', getServiceObj(j.serviceType).short,
      j.period_start || '', j.period_end || '', j.periodLabel, getStatusObj(j.status).label,
      j.chaseDate || '', j.statutory_deadline || '', j.filed_at || '', j.is_deadline_overridden ? 'Yes' : 'No', getUserObj(j.assigneeId).name,
    ]);
    downloadCsvFile(`practicepulse-jobs-${TODAY}.csv`, headers, rows);
    showToast(`Exported ${filteredJobs.length} jobs to CSV`);
  };

  const handleExportSaCsv = (rowsToExport) => {
    const headers = ['full_name', 'linked_company', 'role', 'utr', 'ni_number', 'tax_year', 'deadline', 'status', 'mtd_itsa', 'poa_due', 'poa_amount', 'fee', 'billed'];
    const rows = rowsToExport.map((r) => [
      r.fullName, clients.find((c) => c.id === r.linkedClientId)?.name || 'Standalone', r.role, r.utr, r.niNumber,
      r.taxYear, r.deadline, getStatusObj(r.status).label, r.mtdItsa ? 'Yes' : 'No', r.poaDue ? 'Yes' : 'No',
      r.poaAmount || '', r.fee || '', r.feeBilled ? 'Yes' : 'No',
    ]);
    downloadCsvFile(`practicepulse-self-assessment-${TODAY}.csv`, headers, rows);
    showToast(`Exported ${rowsToExport.length} Self Assessment records`);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'matrix', label: 'Deadline Matrix', icon: Grid3X3 },
    { id: 'jobs', label: 'Job Board', icon: Kanban, badge: kpis.overdue > 0 ? kpis.overdue : null },
    { id: 'clients', label: 'Clients', icon: Users, badge: clients.filter((c) => c.isActive !== false).length || null },
    { id: 'sa', label: 'Self Assessment', icon: UserCheck, badge: kpis.saOpen > 0 ? kpis.saOpen : null },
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
            position: fixed !important; left: 0 !important; top: 0 !important;
            width: 100% !important; max-width: 100% !important; margin: 0 !important;
            padding: 24px !important; border: none !important; box-shadow: none !important; background: white !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {mobileMenuOpen && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden no-print" onClick={() => setMobileMenuOpen(false)} />}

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
                  if (item.id === 'clients') { setSelectedClientId(null); setFocusAmlOnClient(false); }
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
              {clients.filter((c) => c.isActive !== false).length} Clients • {saRecords.length} SA100
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="no-print flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileMenuOpen(true)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><Menu className="h-5 w-5" /></button>
            <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">
              {activeNav === 'dashboard' && 'Command Center'}
              {activeNav === 'matrix' && 'Master Deadline Matrix'}
              {activeNav === 'jobs' && 'Job Board'}
              {activeNav === 'clients' && (selectedClient ? selectedClient.name : 'Clients Directory')}
              {activeNav === 'sa' && 'Self Assessment (SA100)'}
              {activeNav === 'billing' && 'Billing & Fees'}
              {activeNav === 'settings' && 'Settings & Templates'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button onClick={() => setShowQuickSearch(true)} className="hidden md:inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 hover:border-slate-300 hover:bg-white transition-colors">
              <Search className="h-3.5 w-3.5" />
              <span>Quick search...</span>
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">⌘K</kbd>
            </button>
            <button onClick={() => setShowNewJobModal(true)} disabled={clients.filter((c) => c.isActive !== false).length === 0} className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 sm:inline-flex">
              <Plus className="h-3.5 w-3.5" /> New Job
            </button>
            <button onClick={() => setShowNewClientModal(true)} className="hidden items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 sm:inline-flex">
              <Plus className="h-3.5 w-3.5" /> New Client
            </button>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <Avatar userId={currentUserId} size="xs" />
              <select value={currentUserId} onChange={(e) => { setCurrentUserId(e.target.value); showToast(`Switched view to ${getUserObj(e.target.value).name}`); }} className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer">
                {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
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
                  jobs={visibleJobs.filter((j) => activeClientIds.has(j.clientId))}
                  clients={visibleClients.filter((c) => c.isActive !== false)}
                  invoices={visibleInvoices}
                  kpis={kpis}
                  currentUser={currentUser}
                  onSelectJob={setSelectedJobId}
                  onOpenClientAml={(cid) => { setSelectedClientId(cid); setFocusAmlOnClient(true); setActiveNav('clients'); }}
                  onLogChase={handleLogChase}
                  onRaiseFee={(job) => setInvoiceModalState({ mode: 'create', preset: { client_id: job.clientId, job_id: job.id, description: `${getServiceObj(job.serviceType).short} — ${job.periodLabel}` } })}
                  onJumpToBilling={() => { setBillingFilters({ search: '', status: 'all', clientId: 'all', overdueOnly: false }); setActiveNav('billing'); }}
                  onJumpToJobs={(patch) => { setJobFilters({ search: '', service: 'all', assignee: 'all', status: 'all', overdueOnly: false, ...patch }); setActiveNav('jobs'); }}
                  onJumpToSa={() => setActiveNav('sa')}
                  onOpenNewClient={() => setShowNewClientModal(true)}
                />
              )}

              {activeNav === 'matrix' && (
                <DeadlineMatrixView
                  jobs={visibleJobs}
                  clients={visibleClients.filter((c) => c.isActive !== false)}
                  filters={matrixFilters}
                  setFilters={setMatrixFilters}
                  onSelectJob={setSelectedJobId}
                  onExportCsv={handleExportMatrixCsv}
                  onSelectClient={(cid) => { setSelectedClientId(cid); setFocusAmlOnClient(false); setActiveNav('clients'); }}
                />
              )}

              {activeNav === 'jobs' && (
                <JobBoardView
                  jobs={visibleJobs}
                  clients={visibleClients}
                  viewMode={jobBoardView}
                  onBulkUpdateJobs={handleBulkUpdateJobs}
                  showToast={showToast}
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
                    onBack={() => { setSelectedClientId(null); setFocusAmlOnClient(false); }}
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
                    onOpenNewInvoice={() => setInvoiceModalState({ mode: 'create', preset: { client_id: selectedClient.id, job_id: null, description: `Accountancy Fee — ${selectedClient.name}` } })}
                    onUpdateClient={(patch, msg) => handleUpdateClientPatch(selectedClient.id, patch, msg)}
                    onAddDirectorToSa={(person) => {
                      setSaModalState({
                        mode: 'create',
                        preset: {
                          fullName: person.name,
                          linkedClientId: selectedClient.id,
                          role: person.role || 'Director',
                          email: person.email || '',
                          phone: person.phone || '',
                        },
                      });
                      setActiveNav('sa');
                    }}
                  />
                ) : (
                  <ClientsDirectoryView
                    clients={visibleClients}
                    jobs={visibleJobs}
                    invoices={visibleInvoices}
                    search={clientSearch}
                    setSearch={setClientSearch}
                    entityFilter={clientEntityFilter}
                    setEntityFilter={setClientEntityFilter}
                    showArchived={showArchivedClients}
                    setShowArchived={setShowArchivedClients}
                    onSelectClient={(cid) => { setSelectedClientId(cid); setFocusAmlOnClient(false); }}
                    onOpenCsvWizard={() => { setSettingsTab('csv'); setActiveNav('settings'); }}
                    onExportCsv={handleExportClientsCsv}
                    onOpenNewClient={() => setShowNewClientModal(true)}
                  />
                )
              )}

              {activeNav === 'sa' && (
                <SelfAssessmentView
                  records={visibleSaRecords}
                  clients={visibleClients}
                  onGenerateMtdQuarters={handleGenerateMtdQuarters}
                  filters={saFilters}
                  setFilters={setSaFilters}
                  onOpenNew={() => setSaModalState({ mode: 'create', preset: {} })}
                  onEdit={(rec) => setSaModalState({ mode: 'edit', record: rec })}
                  onStatusChange={handleSaStatusChange}
                  onDelete={requestDeleteSaRecord}
                  onExportCsv={handleExportSaCsv}
                  onSelectClient={(cid) => { setSelectedClientId(cid); setFocusAmlOnClient(false); setActiveNav('clients'); }}
                />
              )}

              {activeNav === 'billing' && (
                <BillingView
                  invoices={visibleInvoices}
                  clients={visibleClients}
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
                  onOpenNewInvoice={() => setInvoiceModalState({ mode: 'create', preset: { client_id: clients[0]?.id || '', job_id: null, description: '' } })}
                  onSelectClient={(cid) => { setSelectedClientId(cid); setFocusAmlOnClient(false); setActiveNav('clients'); }}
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
                  saveSettingToDb={saveSettingToDb}
                  onExportFullBackupJson={handleExportFullBackupJson}
                  deletedClients={clients.filter((c) => c.deleted_at)}
                  deletedJobs={jobs.filter((j) => j.deleted_at)}
                  deletedInvoices={invoices.filter((i) => i.deleted_at)}
                  deletedSa={saRecords.filter((r) => r.deleted_at)}
                  onRestoreSoftDeleted={handleRestoreSoftDeleted}
                  onPermanentDelete={handlePermanentDelete}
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
          onOpenClient={() => { setSelectedClientId(selectedJob.clientId); setFocusAmlOnClient(false); setSelectedJobId(null); setActiveNav('clients'); }}
          onRaiseFee={() => setInvoiceModalState({ mode: 'create', preset: { client_id: selectedJob.clientId, job_id: selectedJob.id, description: `${getServiceObj(selectedJob.serviceType).short} — ${selectedJob.periodLabel}` } })}
          firmSettings={firmSettings}
          showToast={showToast}
        />
      )}

      {/* Self Assessment Modal */}
      {saModalState && (
        <SaRecordModal
          clients={clients}
          mode={saModalState.mode}
          preset={saModalState.preset}
          record={saModalState.record}
          onClose={() => setSaModalState(null)}
          onSave={handleSaveSaRecord}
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

      {/* New Job Modal with Auto-Prepopulated Period & Statutory Deadline */}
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
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={confirmDelete.onConfirm} className="rounded-lg bg-rose-600 px-3.5 py-1.5 font-semibold text-white hover:bg-rose-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Global Quick Search (Cmd/Ctrl + K) — includes SA100 & Directors */}
      {showQuickSearch && (
        <QuickSearchModal
          clients={clients}
          jobs={jobs}
          invoices={invoices}
          saRecords={saRecords}
          onClose={() => setShowQuickSearch(false)}
          onSelectClient={(cid) => { setSelectedClientId(cid); setFocusAmlOnClient(false); setActiveNav('clients'); setShowQuickSearch(false); }}
          onSelectJob={(jid) => { setSelectedJobId(jid); setShowQuickSearch(false); }}
          onSelectInvoice={(inv) => { setBillingFilters({ search: inv.invoice_ref, status: 'all', clientId: 'all', overdueOnly: false }); setActiveNav('billing'); setShowQuickSearch(false); }}
          onSelectSa={(rec) => { setSaFilters({ search: rec.fullName, taxYear: 'all', status: 'all', mtdOnly: false, poaOnly: false }); setActiveNav('sa'); setShowQuickSearch(false); }}
        />
      )}

      {/* 5-Second Undo Toast */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-[70] flex items-center gap-3 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl border border-slate-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button onClick={() => { toast.undoAction(); setToast(null); }} className="ml-1 inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 text-[11px] font-bold text-amber-300 hover:bg-white/25 transition-colors">
              <Undo2 className="h-3 w-3" /> Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// SELF ASSESSMENT (SA100) SECTION
// ============================================================
function SelfAssessmentView({ records, clients, filters, setFilters, onOpenNew, onEdit, onStatusChange, onDelete, onExportCsv, onSelectClient, onGenerateMtdQuarters }) {
  const taxYears = useMemo(() => {
    const s = new Set(['2024/25', '2025/26', '2026/27']);
    records.forEach((r) => r.taxYear && s.add(r.taxYear));
    return Array.from(s).sort();
  }, [records]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filters.taxYear !== 'all' && r.taxYear !== filters.taxYear) return false;
      if (filters.status !== 'all' && r.status !== filters.status) return false;
      if (filters.mtdOnly && !r.mtdItsa) return false;
      if (filters.poaOnly && !r.poaDue) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const coName = clients.find((c) => c.id === r.linkedClientId)?.name || '';
        if (!r.fullName.toLowerCase().includes(q) && !(r.utr || '').toLowerCase().includes(q) && !coName.toLowerCase().includes(q)) return false;
      }
      return true;
    }).sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''));
  }, [records, clients, filters]);

  const saKpis = useMemo(() => ({
    open: records.filter((r) => r.status !== 'filed').length,
    overdue: records.filter((r) => r.status !== 'filed' && r.deadline && r.deadline < TODAY).length,
    poa: records.filter((r) => r.poaDue).length,
    mtd: records.filter((r) => r.mtdItsa).length,
  }), [records]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-[11px] font-semibold text-slate-500">Open SA100 Returns</div><div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{saKpis.open}</div></div>
        <div className="rounded-xl border border-rose-200 bg-white p-4 shadow-sm"><div className="text-[11px] font-semibold text-slate-500">Past 31 Jan Deadline</div><div className="mt-1 text-2xl font-bold text-rose-600 tabular-nums">{saKpis.overdue}</div></div>
        <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm"><div className="text-[11px] font-semibold text-slate-500">31 Jul POA Flagged</div><div className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">{saKpis.poa}</div></div>
        <div className="rounded-xl border border-teal-200 bg-white p-4 shadow-sm"><div className="text-[11px] font-semibold text-slate-500">MTD for Income Tax</div><div className="mt-1 text-2xl font-bold text-teal-700 tabular-nums">{saKpis.mtd}</div></div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Search person, UTR, company..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <select value={filters.taxYear} onChange={(e) => setFilters((f) => ({ ...f, taxYear: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Tax Years</option>
            {taxYears.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={filters.poaOnly} onChange={(e) => setFilters((f) => ({ ...f, poaOnly: e.target.checked }))} /> 31 Jul POA
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={filters.mtdOnly} onChange={(e) => setFilters((f) => ({ ...f, mtdOnly: e.target.checked }))} /> MTD ITSA
          </label>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onExportCsv(filtered)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Download className="h-3.5 w-3.5" /> Export CSV</button>
          <button onClick={onOpenNew} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm"><Plus className="h-3.5 w-3.5" /> Add SA100 Person</button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState
            title="No Self Assessment returns yet"
            description="Add a director, sole trader, or landlord here — or click '+ Track SA100' from a director inside any company profile."
            onClear={records.length ? () => setFilters({ search: '', taxYear: 'all', status: 'all', mtdOnly: false, poaOnly: false }) : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Individual / Linked Entity</th>
                  <th className="px-3 py-3">UTR / NI</th>
                  <th className="px-3 py-3">Tax Year / Due</th>
                  <th className="px-3 py-3">Status (Auto-Rolls on Filed)</th>
                  <th className="px-3 py-3">Flags</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((rec) => {
                  const co = clients.find((c) => c.id === rec.linkedClientId);
                  const overdue = rec.status !== 'filed' && rec.deadline && rec.deadline < TODAY;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{rec.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          {rec.role || 'Individual'}
                          {co && (
                            <>
                              {' • '}
                              <button onClick={() => onSelectClient(co.id)} className="text-indigo-600 hover:underline">{co.name}</button>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600">
                        <div>UTR: {rec.utr || '—'}</div>
                        <div className="text-[10px] text-slate-400">NI: {rec.niNumber || '—'}</div>
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        <div className="font-semibold text-slate-900">{rec.taxYear}</div>
                        <div className={`text-[11px] ${overdue ? 'font-bold text-rose-600' : 'text-slate-500'}`}>Due {formatDateShort(rec.deadline)}</div>
                      </td>
                      <td className="px-3 py-3">
                        <select
                          value={rec.status}
                          onChange={(e) => onStatusChange(rec.id, e.target.value)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${getStatusObj(rec.status).badgeClass}`}
                        >
                          {STATUSES.map((s) => <option key={s.id} value={s.id} className="bg-white text-slate-800">{s.label}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {rec.mtdItsa && <span className="rounded bg-teal-50 border border-teal-200 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700">MTD ITSA</span>}
                          {(() => { const w = getMtdWave(rec.qualifyingIncome); return w ? <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${w.className}`}>{w.label}</span> : null; })()}
                          {rec.poaDue && <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">POA 31 Jul{rec.poaAmount ? ` ${formatGBP(rec.poaAmount)}` : ''}</span>}
                          {rec.feeBilled && <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">Billed</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          {(rec.mtdItsa || Number(rec.qualifyingIncome) >= 20000) && rec.linkedClientId && <button onClick={() => onGenerateMtdQuarters(rec)} className="rounded-md border border-teal-200 bg-teal-50 px-2 py-1 text-[10px] font-semibold text-teal-700 hover:bg-teal-100" title="Auto-generate 4 MTD quarterly jobs">+ MTD Qs</button>}
                          <button onClick={() => onEdit(rec)} className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-indigo-600"><Edit3 className="h-3.5 w-3.5" /></button>
                          <button onClick={() => onDelete(rec)} className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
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
    </div>
  );
}

function SaRecordModal({ clients, mode, preset, record, onClose, onSave }) {
  const isEdit = mode === 'edit' && Boolean(record);
  const [form, setForm] = useState({
    fullName: isEdit ? record.fullName : preset?.fullName || '',
    linkedClientId: isEdit ? record.linkedClientId || '' : preset?.linkedClientId || '',
    role: isEdit ? record.role || 'Director' : preset?.role || 'Director',
    utr: isEdit ? record.utr || '' : '',
    niNumber: isEdit ? record.niNumber || '' : '',
    dob: isEdit ? record.dob || '' : '',
    email: isEdit ? record.email || '' : preset?.email || '',
    phone: isEdit ? record.phone || '' : preset?.phone || '',
    taxYear: isEdit ? record.taxYear : '2025/26',
    deadline: isEdit ? record.deadline : getSaDeadlineFromTaxYear('2025/26'),
    status: isEdit ? record.status : 'not_started',
    mtdItsa: isEdit ? Boolean(record.mtdItsa) : false,
    poaDue: isEdit ? Boolean(record.poaDue) : false,
    poaAmount: isEdit ? record.poaAmount || '' : '',
    fee: isEdit ? record.fee || '' : '',
    feeBilled: isEdit ? Boolean(record.feeBilled) : false,
    qualifyingIncome: isEdit ? record.qualifyingIncome ?? '' : '',
    notes: isEdit ? record.notes || '' : '',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form, isEdit ? record.id : null);
        }}
        className="relative z-10 w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">{isEdit ? 'Edit Self Assessment (SA100)' : 'Add Self Assessment Person'}</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Full Name</label>
            <input required value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Linked Company (Optional)</label>
            <select value={form.linkedClientId} onChange={(e) => setForm((f) => ({ ...f, linkedClientId: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <option value="">Standalone Individual / Landlord</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Role</label>
            <input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} placeholder="Director / Sole Trader / Landlord" className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Personal UTR</label>
            <input value={form.utr} onChange={(e) => setForm((f) => ({ ...f, utr: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">NI Number</label>
            <input value={form.niNumber} onChange={(e) => setForm((f) => ({ ...f, niNumber: e.target.value.toUpperCase() }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Tax Year</label>
            <select
              value={form.taxYear}
              onChange={(e) => {
                const ty = e.target.value;
                setForm((f) => ({ ...f, taxYear: ty, deadline: getSaDeadlineFromTaxYear(ty) }));
              }}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <option value="2024/25">2024/25 (Due 31 Jan 2026)</option>
              <option value="2025/26">2025/26 (Due 31 Jan 2027)</option>
              <option value="2026/27">2026/27 (Due 31 Jan 2028)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Online Filing Deadline</label>
            <input type="date" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Status</label>
            <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Qualifying Income (£ MTD)</label>
            <input type="number" step="1" placeholder="e.g. 35000" value={form.qualifyingIncome} onChange={(e) => setForm((f) => ({ ...f, qualifyingIncome: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">SA100 Fee (£)</label>
            <input type="number" step="0.01" value={form.fee} onChange={(e) => setForm((f) => ({ ...f, fee: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer pt-1">
            <input type="checkbox" checked={form.mtdItsa} onChange={(e) => setForm((f) => ({ ...f, mtdItsa: e.target.checked }))} /> MTD for Income Tax (ITSA)
          </label>
          <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer pt-1">
            <input type="checkbox" checked={form.feeBilled} onChange={(e) => setForm((f) => ({ ...f, feeBilled: e.target.checked }))} /> Fee Billed
          </label>
          <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={form.poaDue} onChange={(e) => setForm((f) => ({ ...f, poaDue: e.target.checked }))} /> 31 Jul Payment on Account Due
          </label>
          {form.poaDue && (
            <input type="number" step="0.01" placeholder="POA Amount (£)" value={form.poaAmount} onChange={(e) => setForm((f) => ({ ...f, poaAmount: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5" />
          )}
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-600">Notes</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">{isEdit ? 'Save Changes' : 'Add SA100'}</button>
        </div>
      </form>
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
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm"><Printer className="h-3.5 w-3.5" /> Download PDF / Print</button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200"><X className="h-4 w-4" /></button>
          </div>
        </div>

        <div id="invoice-print-area" className="relative p-8 sm:p-10 bg-white text-slate-900">
          {isPaid && <div className="pointer-events-none absolute right-10 top-10 rotate-[-12deg] rounded-xl border-4 border-emerald-600/80 px-5 py-1.5 text-3xl font-black tracking-widest text-emerald-600/80 opacity-85">PAID</div>}
          {isVoid && <div className="pointer-events-none absolute right-10 top-10 rotate-[-12deg] rounded-xl border-4 border-slate-500/80 px-4 py-1.5 text-2xl font-black tracking-widest text-slate-500/80 opacity-85">CREDITED / VOID</div>}

          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-6">
            <div>
              <div className="text-xl font-black tracking-tight text-indigo-700">{firmSettings.firmName}</div>
              {firmSettings.address && <div className="mt-1 text-xs text-slate-500 whitespace-pre-line">{firmSettings.address}</div>}
              {(firmSettings.email || firmSettings.phone) && <div className="mt-1 text-xs text-slate-500">{[firmSettings.email, firmSettings.phone].filter(Boolean).join(' • ')}</div>}
              {firmSettings.vatNumber && <div className="mt-1 text-[11px] font-semibold text-slate-600">VAT No: {firmSettings.vatNumber}</div>}
              {firmSettings.companyReg && <div className="text-[11px] text-slate-500">Company Reg: {firmSettings.companyReg}</div>}
            </div>
            <div className="text-right">
              <div className="text-2xl font-black uppercase tracking-tight text-slate-900">{isCreditNote ? 'CREDIT NOTE' : 'INVOICE'}</div>
              <div className="mt-1 text-sm font-bold text-slate-700 tabular-nums">{invoice.invoice_ref}</div>
              {invoice.related_invoice_ref && <div className="text-[11px] text-slate-500">{isCreditNote ? `Reverses: ${invoice.related_invoice_ref}` : `Credited by: ${invoice.related_invoice_ref}`}</div>}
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
              {invoice.date_paid && <div><span className="text-slate-400">Date Paid:</span> <span className="font-semibold text-emerald-700">{formatDateShort(invoice.date_paid)}</span></div>}
              <div><span className="text-slate-400">Payment Method:</span> <span className="font-semibold text-slate-800">{getPaymentMethodLabel(invoice.payment_method)}</span></div>
            </div>
          </div>

          <table className="mt-8 w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-3">Description</th><th className="py-2.5 px-2 text-right">Qty</th><th className="py-2.5 px-2 text-right">Unit (£)</th><th className="py-2.5 px-2 text-right">VAT</th><th className="py-2.5 px-3 text-right">Line Net (£)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lineItems.map((li) => (
                <tr key={li.id}>
                  <td className="py-3 px-3 font-medium text-slate-800">{li.description}</td>
                  <td className="py-3 px-2 text-right tabular-nums text-slate-600">{li.qty}</td>
                  <td className="py-3 px-2 text-right tabular-nums text-slate-600">{formatGBP(li.unitPrice)}</td>
                  <td className="py-3 px-2 text-right tabular-nums text-slate-500">{Number(li.vatRate) === 20 ? '20%' : '0% / Exempt'}</td>
                  <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-900">{formatGBP((Number(li.qty) || 1) * (Number(li.unitPrice) || 0))}</td>
                </tr>
              ))}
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
function QuickSearchModal({ clients, jobs, invoices, saRecords, onClose, onSelectClient, onSelectJob, onSelectInvoice, onSelectSa }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matchedClients = useMemo(
    () =>
      clients
        .filter((c) => {
          if (!q) return true;
          const officerMatch = (c.officers || []).some((o) => (o.name || '').toLowerCase().includes(q));
          const contactMatch = (c.key_contacts || []).some((k) => (k.name || '').toLowerCase().includes(q));
          return c.name.toLowerCase().includes(q) || c.contactName.toLowerCase().includes(q) || officerMatch || contactMatch;
        })
        .slice(0, 5),
    [clients, q]
  );
  const matchedSa = useMemo(
    () => saRecords.filter((r) => !q || r.fullName.toLowerCase().includes(q) || (r.utr || '').toLowerCase().includes(q)).slice(0, 4),
    [saRecords, q]
  );
  const matchedJobs = useMemo(
    () =>
      jobs
        .filter((j) => {
          if (!q) return true;
          const cName = clients.find((c) => c.id === j.clientId)?.name || '';
          return j.periodLabel.toLowerCase().includes(q) || cName.toLowerCase().includes(q) || j.serviceType.toLowerCase().includes(q);
        })
        .slice(0, 4),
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
        .slice(0, 3),
    [invoices, clients, q]
  );

  return (
    <div className="no-print fixed inset-0 z-[65] flex items-start justify-center pt-[12vh] p-4">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input autoFocus type="text" placeholder="Search clients, directors, SA100 people, jobs, or invoices..." value={query} onChange={(e) => setQuery(e.target.value)} className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none" />
          <button onClick={onClose} className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">ESC</button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3 text-xs">
          <div>
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Clients & Directors</div>
            {matchedClients.length === 0 ? <div className="px-3 py-2 text-slate-400">No clients match.</div> : matchedClients.map((c) => (
              <button key={c.id} onClick={() => onSelectClient(c.id)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50">
                <div><div className="font-semibold text-slate-900">{c.name}</div><div className="text-[11px] text-slate-500">{c.entityType} • {c.contactName}</div></div>
                <AmlBadge statusId={c.aml_status} />
              </button>
            ))}
          </div>

          {matchedSa.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Self Assessment (SA100)</div>
              {matchedSa.map((r) => (
                <button key={r.id} onClick={() => onSelectSa(r)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50">
                  <div><div className="font-semibold text-slate-900">{r.fullName} ({r.taxYear})</div><div className="text-[11px] text-slate-500">UTR: {r.utr || '—'} • Due {formatDateShort(r.deadline)}</div></div>
                  <StatusBadge statusId={r.status} size="xs" />
                </button>
              ))}
            </div>
          )}

          <div>
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Jobs</div>
            {matchedJobs.length === 0 ? <div className="px-3 py-2 text-slate-400">No jobs match.</div> : matchedJobs.map((j) => {
              const c = clients.find((cl) => cl.id === j.clientId);
              return (
                <button key={j.id} onClick={() => onSelectJob(j.id)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50">
                  <div><div className="font-semibold text-slate-900">{c?.name} — {j.periodLabel}</div><div className="text-[11px] text-slate-500 tabular-nums">Due {formatDateShort(j.statutory_deadline)}</div></div>
                  <StatusBadge statusId={j.status} size="xs" />
                </button>
              );
            })}
          </div>

          <div>
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Invoices</div>
            {matchedInvoices.length === 0 ? <div className="px-3 py-2 text-slate-400">No invoices match.</div> : matchedInvoices.map((inv) => (
              <button key={inv.id} onClick={() => onSelectInvoice(inv)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50">
                <div><div className="font-semibold text-slate-900">{inv.invoice_ref} — {clients.find((cl) => cl.id === inv.client_id)?.name}</div><div className="text-[11px] text-slate-500">{inv.description}</div></div>
                <div className="flex items-center gap-2"><span className="font-semibold tabular-nums">{formatGBP(inv.amount_gross)}</span><InvoiceStatusBadge statusId={inv.status} /></div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 1. DASHBOARD VIEW
// ============================================================
function DashboardView({ jobs, clients, invoices, kpis, currentUser, onSelectJob, onOpenClientAml, onLogChase, onRaiseFee, onJumpToBilling, onJumpToJobs, onJumpToSa, onOpenNewClient }) {
  const needsChasing = useMemo(
    () => jobs.filter((j) => !isSnoozed(j) && (j.status === 'chase_client' || (j.status === 'waiting_on_client' && (isOverdue(j) || daysFromToday(j.statutory_deadline) <= 14)))).sort((a, b) => (a.statutory_deadline || '').localeCompare(b.statutory_deadline || '')),
    [jobs]
  );
  const filedUnbilled = useMemo(() => {
    const billedJobIds = new Set(invoices.filter((i) => i.job_id && i.status !== 'credit_note').map((i) => i.job_id));
    return jobs.filter((j) => j.status === 'filed' && !billedJobIds.has(j.id));
  }, [jobs, invoices]);
  const amlRenewals = useMemo(
    () => clients.filter(isAmlDueOrOverdue).sort((a, b) => (a.aml_next_review_date || '0000').localeCompare(b.aml_next_review_date || '0000')),
    [clients]
  );
  const myActiveJobs = useMemo(
    () => jobs.filter((j) => j.assigneeId === currentUser.id && j.status !== 'filed').sort((a, b) => (a.statutory_deadline || '').localeCompare(b.statutory_deadline || '')),
    [jobs, currentUser.id]
  );
  const teamWorkload = useMemo(
    () => TEAM_MEMBERS.map((u) => { const open = jobs.filter((j) => j.assigneeId === u.id && j.status !== 'filed'); return { ...u, openCount: open.length, overdueCount: open.filter(isOverdue).length }; }),
    [jobs]
  );

  const kpiCards = [
    { label: 'Overdue', value: kpis.overdue, sub: 'Past statutory due', icon: AlertTriangle, accent: 'text-rose-600 bg-rose-50 border-rose-200', onClick: () => onJumpToJobs({ overdueOnly: true }) },
    { label: 'Due This Month', value: kpis.dueThisMonth, sub: `${MONTH_NAMES[new Date().getMonth()]} deadlines`, icon: Calendar, accent: 'text-indigo-600 bg-indigo-50 border-indigo-200', onClick: () => onJumpToJobs({}) },
    { label: 'Waiting on Client', value: kpis.waitingClient, sub: 'Needs chase / records', icon: PhoneCall, accent: 'text-amber-600 bg-amber-50 border-amber-200', onClick: () => onJumpToJobs({ status: 'waiting_on_client' }) },
    { label: 'Open SA100', value: kpis.saOpen, sub: 'Self Assessment', icon: UserCheck, accent: 'text-purple-600 bg-purple-50 border-purple-200', onClick: onJumpToSa },
    { label: 'AML Renewals (30d)', value: kpis.amlDue, sub: 'Overdue or ≤30 days', icon: ShieldAlert, accent: 'text-orange-600 bg-orange-50 border-orange-200', onClick: () => amlRenewals[0] && onOpenClientAml(amlRenewals[0].id) },
    { label: 'Outstanding Fees', value: formatGBP(kpis.outstandingFees), sub: 'Raised & unpaid', icon: PoundSterling, accent: 'text-emerald-600 bg-emerald-50 border-emerald-200', onClick: onJumpToBilling, isCurrency: true },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button key={card.label} onClick={card.onClick} className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:border-indigo-300 hover:shadow-md">
              <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-semibold text-slate-500 truncate">{card.label}</span><span className={`rounded-lg border p-1 ${card.accent}`}><Icon className="h-3.5 w-3.5" /></span></div>
              <div className={`mt-2.5 font-bold tracking-tight text-slate-900 tabular-nums ${card.isCurrency ? 'text-xl' : 'text-2xl'}`}>{card.value}</div>
              <div className="mt-0.5 text-[10px] text-slate-400">{card.sub}</div>
            </button>
          );
        })}
      </div>

      {clients.length === 0 ? (
        <div className="max-w-xl mx-auto mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Building2 className="h-6 w-6" /></div>
          <h2 className="text-lg font-bold text-slate-900">Ready for your real data</h2>
          <p className="text-xs text-slate-500">Click <strong>New Client</strong> to add your first UK client using your live Companies House API connection, or import a CSV in Settings.</p>
          <button onClick={onOpenNewClient} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"><Plus className="h-4 w-4" /> Add Your First Client</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 space-y-6">
            <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <div><h2 className="text-sm font-semibold text-slate-900">Needs Chasing Today</h2><p className="text-xs text-slate-500">Snoozed jobs are hidden automatically. Check Last Contacted before calling.</p></div>
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 border border-orange-200 tabular-nums">{needsChasing.length}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {needsChasing.length === 0 ? <div className="px-5 py-6 text-center text-xs text-slate-500">Nothing urgently needing a chase right now.</div> : needsChasing.map((job) => {
                  const client = clients.find((c) => c.id === job.clientId);
                  const overdue = isOverdue(job);
                  return (
                    <div key={job.id} onClick={() => onSelectJob(job.id)} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 cursor-pointer">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{client?.name}</span>
                          <ServiceBadge serviceId={job.serviceType} />
                          {overdue && <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-700 border border-rose-200">Overdue</span>}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                          <span>{job.periodLabel} • Due <span className={overdue ? 'text-rose-600 font-semibold' : ''}>{formatDateShort(job.statutory_deadline)}</span></span>
                          <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"><Clock className="h-2.5 w-2.5" /> {getLastContactedLabel(client)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge statusId={job.status} size="xs" />
                        <button onClick={(e) => onLogChase(job.id, e)} className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"><PhoneCall className="h-3.5 w-3.5" /> Log Chase</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/70 px-5 py-3.5">
                <div className="flex items-center gap-2"><PoundSterling className="h-4 w-4 text-emerald-700" /><div><h2 className="text-sm font-semibold text-slate-900">Filed — Not Yet Billed</h2><p className="text-[11px] text-slate-500">Completed jobs without a linked invoice</p></div></div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 tabular-nums">{filedUnbilled.length}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {filedUnbilled.length === 0 ? <div className="px-5 py-4 text-xs text-slate-500">All filed jobs have been billed.</div> : filedUnbilled.map((job) => (
                  <div key={job.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50">
                    <div className="min-w-0"><div className="flex items-center gap-2"><span className="text-sm font-semibold text-slate-900">{clients.find((c) => c.id === job.clientId)?.name}</span><ServiceBadge serviceId={job.serviceType} /></div><div className="text-xs text-slate-500">{job.periodLabel} • Filed</div></div>
                    <button onClick={() => onRaiseFee(job)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm"><Plus className="h-3.5 w-3.5" /> Raise Fee</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900 mb-3">Team Workload (Open Jobs)</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {teamWorkload.map((member) => (
                  <button key={member.id} onClick={() => onJumpToJobs({ assignee: member.id })} className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-3 text-left hover:border-indigo-300 hover:bg-white transition-colors">
                    <div className="flex items-center gap-2"><Avatar userId={member.id} size="sm" /><div className="min-w-0"><div className="truncate text-xs font-semibold text-slate-900">{member.name}</div><div className="truncate text-[10px] text-slate-400">{member.role}</div></div></div>
                    <div className="mt-3 flex items-baseline justify-between"><span className="text-lg font-bold text-slate-900 tabular-nums">{member.openCount} <span className="text-[11px] font-normal text-slate-500">open</span></span>{member.overdueCount > 0 && <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">{member.overdueCount} overdue</span>}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-orange-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b border-orange-100 bg-orange-50/70 px-5 py-3.5">
                <div className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-orange-600" /><div><h2 className="text-sm font-semibold text-slate-900">AML & ID Renewals</h2><p className="text-[11px] text-slate-500">Overdue or due within 30 days</p></div></div>
                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-800 tabular-nums">{amlRenewals.length}</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {amlRenewals.length === 0 ? <div className="px-5 py-6 text-center text-xs text-slate-400">All AML reviews are up to date.</div> : amlRenewals.map((c) => {
                  const diff = daysFromToday(c.aml_next_review_date);
                  return (
                    <button key={c.id} onClick={() => onOpenClientAml(c.id)} className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left hover:bg-orange-50/40 transition-colors">
                      <div className="min-w-0"><div className="truncate text-xs font-semibold text-slate-900">{c.name}</div><div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 tabular-nums"><span className={diff < 0 ? 'font-semibold text-rose-600' : 'text-amber-700'}>Review: {c.aml_next_review_date ? formatDateShort(c.aml_next_review_date) : 'Not set'}</span>{!c.bio_id_stored && <span className="text-rose-600 font-medium">• No Bio ID</span>}</div></div>
                      <AmlBadge statusId={c.aml_status} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <div><h2 className="text-sm font-semibold text-slate-900">My Active Jobs</h2><p className="text-xs text-slate-500">Assigned to {currentUser.name}</p></div>
                <Avatar userId={currentUser.id} size="sm" />
              </div>
              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {myActiveJobs.length === 0 ? <div className="px-5 py-6 text-center text-xs text-slate-400">No active jobs assigned.</div> : myActiveJobs.map((job) => (
                  <button key={job.id} onClick={() => onSelectJob(job.id)} className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left hover:bg-slate-50">
                    <div className="min-w-0"><div className="truncate text-xs font-semibold text-slate-900">{clients.find((c) => c.id === job.clientId)?.name}</div><div className="text-[11px] text-slate-500 tabular-nums">{getServiceObj(job.serviceType).short} • Due {formatDateShort(job.statutory_deadline)}</div></div>
                    <StatusBadge statusId={job.status} size="xs" />
                  </button>
                ))}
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
    jobs.forEach((j) => { if (j.statutory_deadline && j.statutory_deadline.length >= 7) set.add(j.statutory_deadline.slice(0, 7)); });
    return Array.from(set).sort();
  }, [jobs]);

  const visibleColumns = filters.service === 'all' ? columns : columns.filter((c) => c.id === filters.service);
  const filteredClients = clients.filter((c) => {
    if (filters.search && !c.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.assignee !== 'all' && c.accountManagerId !== filters.assignee) return false;
    if (filters.dueMonth !== 'all' || filters.status !== 'all') {
      const clientJobs = jobs.filter((j) => j.clientId === c.id);
      if (filters.dueMonth !== 'all' && !clientJobs.some((j) => j.statutory_deadline?.startsWith(filters.dueMonth))) return false;
      if (filters.status !== 'all' && !clientJobs.some((j) => j.status === filters.status)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[180px] flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search active client..." value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none" />
          </div>
          <select value={filters.assignee} onChange={(e) => setFilters((f) => ({ ...f, assignee: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Managers</option>{TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <select value={filters.service} onChange={(e) => setFilters((f) => ({ ...f, service: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Services</option>{columns.map((col) => <option key={col.id} value={col.id}>{col.label}</option>)}
          </select>
          <select value={filters.dueMonth} onChange={(e) => setFilters((f) => ({ ...f, dueMonth: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Months</option>{monthOptions.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Statuses</option>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <button onClick={() => onExportCsv(filteredClients)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Download className="h-3.5 w-3.5" /> Export CSV</button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filteredClients.length === 0 ? (
          <EmptyState title="No clients match these filters" description="Add a client or try clearing your search and status filters." onClear={clients.length ? () => setFilters({ search: '', assignee: 'all', service: 'all', dueMonth: 'all', status: 'all' }) : undefined} />
        ) : (
          <div className="overflow-auto max-h-[70vh]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-20 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 shadow-sm">
                <tr className="border-b border-slate-200">
                  <th className="sticky left-0 z-30 min-w-[220px] border-r border-slate-200 bg-slate-50 px-4 py-3">Client</th>
                  {visibleColumns.map((col) => <th key={col.id} className="min-w-[165px] px-3 py-3 text-center bg-slate-50">{col.label}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/70">
                    <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-4 py-3">
                      <button onClick={() => onSelectClient(client.id)} className="text-left hover:text-indigo-600"><div className="font-semibold text-slate-900">{client.name}</div><div className="mt-0.5 text-[11px] text-slate-400">YE {client.yearEnd}</div></button>
                    </td>
                    {visibleColumns.map((col) => {
                      const job = getCellJob(client.id, col.id);
                      if (!job) return <td key={col.id} className="px-3 py-3 text-center text-slate-300">—</td>;
                      const s = getStatusObj(job.status);
                      const overdue = isOverdue(job);
                      return (
                        <td key={col.id} className="px-2 py-2 text-center">
                          <button onClick={() => onSelectJob(job.id)} className={`inline-flex w-full flex-col items-center justify-center rounded-lg border px-2 py-1.5 transition-all hover:shadow-sm ${overdue ? 'border-rose-300 bg-rose-50/70' : s.badgeClass}`}>
                            <span className={`flex items-center gap-1 font-semibold tabular-nums ${overdue ? 'text-rose-700' : ''}`}>
                              {formatDateShort(job.statutory_deadline)}
                              {job.is_deadline_overridden && <span className="rounded bg-amber-200/80 px-1 py-0 text-[9px] font-bold text-amber-900">Override</span>}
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
function JobBoardView({ jobs, clients, viewMode, setViewMode, filters, setFilters, onSelectJob, onStatusChange, onDeleteJob, onExportCsv, onOpenNewJob, onBulkUpdateJobs, showToast }) {
  const [sortBy, setSortBy] = useState('deadline');
  const [sortDir, setSortDir] = useState('asc');
  const [hideFiled, setHideFiled] = useState(false);
  const [includeArchivedClients, setIncludeArchivedClients] = useState(false);
  const [showFiledGroup, setShowFiledGroup] = useState(false);
  const [showAllKanbanFiled, setShowAllKanbanFiled] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAssignee, setBulkAssignee] = useState('u1');

  const toggleSort = (col) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const sortArrow = (col) => {
    if (sortBy !== col) return <ArrowUpDown className="inline h-3 w-3 opacity-40" />;
    return <span className="inline-block ml-0.5 text-indigo-600">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  const filteredJobs = useMemo(() => {
    const list = jobs.filter((j) => {
      const client = clients.find((c) => c.id === j.clientId);
      if (!includeArchivedClients && client?.isActive === false) return false;
      if (hideFiled && j.status === 'filed') return false;
      if (filters.search && !client?.name.toLowerCase().includes(filters.search.toLowerCase()) && !j.periodLabel.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.service !== 'all' && j.serviceType !== filters.service) return false;
      if (filters.assignee !== 'all' && j.assigneeId !== filters.assignee) return false;
      if (filters.status !== 'all' && j.status !== filters.status) return false;
      if (filters.overdueOnly && !isOverdue(j)) return false;
      return true;
    });
    const mult = sortDir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      let va = '', vb = '';
      if (sortBy === 'client') {
        va = clients.find((c) => c.id === a.clientId)?.name || '';
        vb = clients.find((c) => c.id === b.clientId)?.name || '';
      } else if (sortBy === 'status') {
        va = getStatusObj(a.status).label;
        vb = getStatusObj(b.status).label;
      } else if (sortBy === 'chase') {
        va = a.chaseDate || '9999-99-99';
        vb = b.chaseDate || '9999-99-99';
      } else if (sortBy === 'filed_at') {
        va = a.filed_at || '9999-99-99';
        vb = b.filed_at || '9999-99-99';
      } else {
        va = a.statutory_deadline || '9999-99-99';
        vb = b.statutory_deadline || '9999-99-99';
      }
      return va.localeCompare(vb) * mult;
    });
  }, [jobs, clients, filters, sortBy, sortDir, hideFiled, includeArchivedClients]);

  const urgencyGroups = useMemo(() => {
    const overdue = [];
    const next7 = [];
    const thisMonth = [];
    const later = [];
    const filed = [];
    filteredJobs.forEach((j) => {
      if (j.status === 'filed') {
        filed.push(j);
      } else if (isOverdue(j)) {
        overdue.push(j);
      } else {
        const diff = daysFromToday(j.statutory_deadline);
        if (diff >= 0 && diff <= 7) {
          next7.push(j);
        } else if (isDueThisMonth(j)) {
          thisMonth.push(j);
        } else {
          later.push(j);
        }
      }
    });
    return [
      { id: 'overdue', label: 'Overdue', jobs: overdue, headerClass: 'bg-rose-50/90 text-rose-800 border-y border-rose-200', dotClass: 'bg-rose-500', collapsible: false },
      { id: 'next7', label: 'Due in Next 7 Days', jobs: next7, headerClass: 'bg-amber-50/90 text-amber-900 border-y border-amber-200', dotClass: 'bg-amber-500', collapsible: false },
      { id: 'thisMonth', label: 'Due This Month', jobs: thisMonth, headerClass: 'bg-indigo-50/80 text-indigo-900 border-y border-indigo-200', dotClass: 'bg-indigo-500', collapsible: false },
      { id: 'later', label: 'Later', jobs: later, headerClass: 'bg-slate-100/80 text-slate-700 border-y border-slate-200', dotClass: 'bg-slate-400', collapsible: false },
      { id: 'filed', label: 'Filed / Completed', jobs: filed, headerClass: 'bg-emerald-50/80 text-emerald-900 border-y border-emerald-200 hover:bg-emerald-100/60 cursor-pointer', dotClass: 'bg-emerald-500', collapsible: true },
    ].filter((g) => g.jobs.length > 0);
  }, [filteredJobs]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[180px] flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search client or period..." value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none" />
          </div>
          <select value={filters.service} onChange={(e) => setFilters((f) => ({ ...f, service: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"><option value="all">All Services</option>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}</select>
          <select value={filters.assignee} onChange={(e) => setFilters((f) => ({ ...f, assignee: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"><option value="all">All Staff</option>{TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"><option value="all">All Statuses</option>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={filters.overdueOnly} onChange={(e) => setFilters((f) => ({ ...f, overdueOnly: e.target.checked }))} className="rounded border-slate-300 text-rose-600" /> Overdue only
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={hideFiled} onChange={(e) => setHideFiled(e.target.checked)} className="rounded border-slate-300 text-indigo-600" /> Hide Filed
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={includeArchivedClients} onChange={(e) => setIncludeArchivedClients(e.target.checked)} className="rounded border-slate-300 text-indigo-600" /> Archived clients
          </label>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onExportCsv(filteredJobs)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Download className="h-3.5 w-3.5" /> Export</button>
          <button onClick={onOpenNewJob} disabled={clients.length === 0} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"><Plus className="h-3.5 w-3.5" /> New Job</button>
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            <button onClick={() => setViewMode('list')} className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${viewMode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}><ListIcon className="h-3.5 w-3.5" /> List</button>
            <button onClick={() => setViewMode('kanban')} className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}><Kanban className="h-3.5 w-3.5" /> Kanban</button>
          </div>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs">
          <span className="font-semibold text-indigo-900">{selectedIds.length} job{selectedIds.length === 1 ? '' : 's'} selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <select value={bulkAssignee} onChange={(e) => setBulkAssignee(e.target.value)} className="rounded border border-indigo-200 bg-white px-2 py-1 text-xs">
              {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <button onClick={() => { onBulkUpdateJobs(selectedIds, { assigneeId: bulkAssignee }); setSelectedIds([]); }} className="rounded bg-indigo-600 px-2.5 py-1 font-semibold text-white">Reassign</button>
            <button onClick={() => { onBulkUpdateJobs(selectedIds, { status: 'chase_client' }); setSelectedIds([]); }} className="rounded border border-orange-300 bg-white px-2.5 py-1 font-semibold text-orange-700">Mark Chase Client</button>
            <button onClick={() => { onBulkUpdateJobs(selectedIds, { status: 'in_progress' }); setSelectedIds([]); }} className="rounded border border-indigo-300 bg-white px-2.5 py-1 font-semibold text-indigo-700">Mark In Progress</button>
            <button onClick={() => {
              const emails = Array.from(new Set(selectedIds.map((id) => { const j = jobs.find((x) => x.id === id); return clients.find((c) => c.id === j?.clientId)?.contactEmail; }).filter((e) => e && e !== '—')));
              if (!emails.length) { showToast('No valid emails found'); return; }
              try { navigator.clipboard.writeText(emails.join('; ')); } catch {}
              window.location.href = `mailto:?bcc=${encodeURIComponent(emails.join(','))}`;
              showToast(`Copied ${emails.length} BCC email${emails.length === 1 ? '' : 's'}`);
            }} className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700">Email BCC ({selectedIds.length})</button>
            <button onClick={() => setSelectedIds([])} className="text-slate-500 hover:text-slate-800 px-1">Clear</button>
          </div>
        </div>
      )}

      {filteredJobs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <EmptyState title="No jobs match your filters" description="Create a new job, sync a client with Companies House, or adjust your filters." onClear={jobs.length ? () => setFilters({ search: '', service: 'all', assignee: 'all', status: 'all', overdueOnly: false }) : undefined} />
        </div>
      ) : viewMode === 'list' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="w-8 px-3 py-3"><input type="checkbox" checked={filteredJobs.length > 0 && selectedIds.length === filteredJobs.length} onChange={(e) => setSelectedIds(e.target.checked ? filteredJobs.map((j) => j.id) : [])} /></th>
                  <th className="px-4 py-3 cursor-pointer hover:text-slate-800 select-none" onClick={() => toggleSort('client')}>Client / Period Covered {sortArrow('client')}</th>
                  <th className="px-3 py-3">Service</th>
                  <th className="px-3 py-3 cursor-pointer hover:text-slate-800 select-none" onClick={() => toggleSort('status')}>Status {sortArrow('status')}</th>
                  <th className="px-3 py-3 cursor-pointer hover:text-slate-800 select-none" onClick={() => toggleSort('chase')}>Chase {sortArrow('chase')}</th>
                  <th className="px-3 py-3 cursor-pointer hover:text-slate-800 select-none" onClick={() => toggleSort('deadline')}>Statutory Due {sortArrow('deadline')}</th>
                  <th className="px-3 py-3 cursor-pointer hover:text-slate-800 select-none" onClick={() => toggleSort('filed_at')}>Submitted {sortArrow('filed_at')}</th>
                  <th className="px-3 py-3">Assignee</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {urgencyGroups.map((group) => {
                  const isCollapsed = group.collapsible && !showFiledGroup;
                  return (
                    <React.Fragment key={group.id}>
                      <tr
                        onClick={group.collapsible ? () => setShowFiledGroup((v) => !v) : undefined}
                        className={`text-[11px] font-bold uppercase tracking-wider ${group.headerClass}`}
                      >
                        <td colSpan={9} className="px-4 py-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {group.collapsible && <span className="text-xs leading-none">{showFiledGroup ? '▾' : '▸'}</span>}
                              <span className={`h-2 w-2 rounded-full ${group.dotClass}`} />
                              <span>{group.label}</span>
                              <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold tabular-nums border border-black/10">{group.jobs.length}</span>
                            </div>
                            {group.collapsible && (
                              <span className="text-[10px] font-semibold normal-case tracking-normal opacity-80">
                                {showFiledGroup ? 'Click to collapse' : 'Click to expand'}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                      {!isCollapsed && group.jobs.map((job) => {
                        const client = clients.find((c) => c.id === job.clientId);
                        const overdue = isOverdue(job);
                        const covered = formatPeriodCovered(job.period_start, job.period_end);
                        const isFiledRow = job.status === 'filed';
                        return (
                          <tr key={job.id} onClick={() => onSelectJob(job.id)} className={`cursor-pointer hover:bg-slate-50 ${isFiledRow ? 'opacity-65 bg-slate-50/50' : ''}`}>
                            <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={selectedIds.includes(job.id)} onChange={(e) => setSelectedIds((prev) => e.target.checked ? [...prev, job.id] : prev.filter((id) => id !== job.id))} /></td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900">
                                {client?.client_ref && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">{client.client_ref}</span>}
                                {client?.name || 'Unknown client'}
                                {isSnoozed(job) && <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500"><BellOff className="h-2.5 w-2.5" /> Snoozed {formatDateShort(job.next_follow_up_date)}</span>}
                              </div>
                              <div className="text-[11px] text-slate-500">{job.periodLabel}{covered ? ` (${covered})` : ''}</div>
                            </td>
                            <td className="px-3 py-3"><ServiceBadge serviceId={job.serviceType} /></td>
                            <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                              <select value={job.status} onChange={(e) => onStatusChange(job.id, e.target.value)} className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${getStatusObj(job.status).badgeClass}`}>
                                {STATUSES.map((s) => <option key={s.id} value={s.id} className="bg-white text-slate-800">{s.label}</option>)}
                              </select>
                            </td>
                            <td className="px-3 py-3 tabular-nums text-slate-600">{formatDateShort(job.chaseDate)}</td>
                            <td className={`px-3 py-3 tabular-nums font-semibold ${overdue ? 'text-rose-600' : 'text-slate-800'}`}>
                              {formatDateShort(job.statutory_deadline)}
                              {job.is_deadline_overridden && <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800 border border-amber-200">Override</span>}
                            </td>
                            <td className="px-3 py-3 tabular-nums whitespace-nowrap">
                              {job.filed_at ? (
                                <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${job.statutory_deadline && job.filed_at > job.statutory_deadline ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                                  {formatDateShort(job.filed_at)}
                                  {job.statutory_deadline && job.filed_at > job.statutory_deadline ? ' (Late)' : ''}
                                </span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                            <td className="px-3 py-3"><div className="flex items-center gap-1.5"><Avatar userId={job.assigneeId} size="xs" /><span>{getUserObj(job.assigneeId).name}</span></div></td>
                            <td className="px-3 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                              <button onClick={() => onDeleteJob(job)} className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-600 hover:border-rose-200"><Trash2 className="h-3.5 w-3.5" /></button>
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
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
            const isFiledCol = status.id === 'filed';
            const visibleColJobs = isFiledCol && !showAllKanbanFiled ? colJobs.slice(0, 5) : colJobs;
            return (
              <div key={status.id} className={`flex w-72 shrink-0 flex-col rounded-xl border border-slate-200 border-t-4 bg-slate-100/70 ${status.headerBorder}`}>
                <div className="flex items-center justify-between px-3.5 py-2.5"><span className="text-xs font-bold text-slate-800">{status.label}</span><span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 border border-slate-200 tabular-nums">{colJobs.length}</span></div>
                <div className="flex flex-1 flex-col gap-2.5 p-2.5 pt-0 max-h-[68vh] overflow-y-auto">
                  {visibleColJobs.map((job) => (
                    <div key={job.id} onClick={() => onSelectJob(job.id)} className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3 shadow-sm hover:border-indigo-300">
                      <div className="flex items-start justify-between gap-2"><span className="text-xs font-semibold text-slate-900">{clients.find((c) => c.id === job.clientId)?.name || 'Unknown'}</span><ServiceBadge serviceId={job.serviceType} /></div>
                      <div className="mt-1 text-[11px] text-slate-500">{job.periodLabel}</div>
                      <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums">
                        <span className={`flex items-center gap-1 ${isOverdue(job) ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>Due {formatDateShort(job.statutory_deadline)}</span>
                        <Avatar userId={job.assigneeId} size="xs" />
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                        <select value={job.status} onChange={(e) => onStatusChange(job.id, e.target.value)} className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px]">
                          {STATUSES.map((s) => <option key={s.id} value={s.id}>Move to: {s.label}</option>)}
                        </select>
                      </div>
                    </div>
                  ))}
                  {isFiledCol && colJobs.length > 5 && (
                    <button
                      onClick={() => setShowAllKanbanFiled((v) => !v)}
                      className="mt-1 rounded-lg border border-slate-300 bg-white py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      {showAllKanbanFiled ? 'Show recent 5 only' : `Show all (${colJobs.length})`}
                    </button>
                  )}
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
// 4. CLIENTS DIRECTORY & DETAIL (WITH EL, DIRECTORS & CH LINK)
// ============================================================
function ClientsDirectoryView({ clients, jobs, invoices, search, setSearch, entityFilter, setEntityFilter, showArchived, setShowArchived, onSelectClient, onOpenCsvWizard, onExportCsv, onOpenNewClient }) {
  const filtered = clients.filter((c) => {
    if (!showArchived && c.isActive === false) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.contactName.toLowerCase().includes(search.toLowerCase()) && !c.companyNumber.toLowerCase().includes(search.toLowerCase())) return false;
    if (entityFilter !== 'all' && c.entityType !== entityFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search client, contact, or co. no..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none" />
          </div>
          <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Entities</option><option value="Limited Company">Limited Company</option><option value="Sole Trader">Sole Trader</option><option value="Partnership">Partnership</option>
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="rounded border-slate-300 text-indigo-600" /> Show archived ({clients.filter((c) => c.isActive === false).length})
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onExportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Download className="h-3.5 w-3.5" /> Export CSV</button>
          <button onClick={onOpenCsvWizard} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"><Upload className="h-3.5 w-3.5" /> Import CSV</button>
          <button onClick={onOpenNewClient} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm"><Plus className="h-3.5 w-3.5" /> New Client</button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState title="No clients found" description="Add your first client, import a CSV, or clear your filters." onClear={clients.length ? () => { setSearch(''); setEntityFilter('all'); setShowArchived(true); } : undefined} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-3 py-3">Entity / Services</th>
                  <th className="px-3 py-3">Engagement Letter</th>
                  <th className="px-3 py-3">AML</th>
                  <th className="px-3 py-3">Bio ID</th>
                  <th className="px-3 py-3 text-right">Outstanding (£)</th>
                  <th className="px-4 py-3 text-right">Open Jobs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((client) => {
                  const openCount = jobs.filter((j) => j.clientId === client.id && j.status !== 'filed').length;
                  const owed = invoices.filter((i) => i.client_id === client.id && i.status !== 'draft' && i.status !== 'credit_note' && i.status !== 'credited').reduce((sum, i) => sum + getInvoiceOutstanding(i), 0);
                  return (
                    <tr key={client.id} onClick={() => onSelectClient(client.id)} className={`cursor-pointer hover:bg-slate-50 ${client.isActive === false ? 'opacity-60 bg-slate-50/50' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">{client.client_ref && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">{client.client_ref}</span>}{client.name}{client.isActive === false && <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">Archived</span>}</div>
                        <div className="text-[11px] text-slate-500">{client.contactName} • YE {client.yearEnd}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-slate-600 mb-1">{client.entityType}</div>
                        <div className="flex flex-wrap gap-1">
                          {Array.isArray(client.el_scope) && client.el_scope.length > 0 ? (
                            client.el_scope.map((scopeId) => {
                              const badgeStyles = {
                                accounts: 'bg-blue-50 border-blue-200 text-blue-700',
                                cs01: 'bg-slate-100 border-slate-200 text-slate-600',
                                vat: 'bg-violet-50 border-violet-200 text-violet-700',
                                mtd: 'bg-teal-50 border-teal-200 text-teal-700',
                                payroll: 'bg-rose-50 border-rose-200 text-rose-700',
                                sa100: 'bg-purple-50 border-purple-200 text-purple-700',
                              };
                              const badgeLabels = {
                                accounts: 'Accounts',
                                cs01: 'CS01',
                                vat: 'VAT',
                                mtd: 'MTD',
                                payroll: 'Payroll',
                                sa100: 'SA100',
                              };
                              return (
                                <span key={scopeId} className={`rounded border px-1.5 text-[9px] font-semibold ${badgeStyles[scopeId] || 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                                  {badgeLabels[scopeId] || scopeId.toUpperCase()}
                                </span>
                              );
                            })
                          ) : (
                            <span className="rounded bg-slate-50 border border-slate-200 px-1.5 text-[9px] font-medium text-slate-400">No scope set</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3"><ElBadge statusId={client.el_status || 'not_sent'} /></td>
                      <td className="px-3 py-3"><AmlBadge statusId={client.aml_status} /></td>
                      <td className="px-3 py-3">
                        {client.bio_id_stored
                          ? <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[11px] font-semibold text-indigo-700"><Fingerprint className="h-3 w-3" /> Stored</span>
                          : <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-700">Missing</span>}
                      </td>
                      <td className={`px-3 py-3 text-right tabular-nums font-semibold ${owed > 0 ? 'text-rose-600' : 'text-slate-400'}`}>{owed > 0 ? formatGBP(owed) : '—'}</td>
                      <td className="px-4 py-3 text-right tabular-nums"><span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">{openCount}</span></td>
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
  onAddDirectorToSa,
}) {
  const amlRef = useRef(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [noteDraft, setNoteDraft] = useState(client.notes || '');
  const [editingNote, setEditingNote] = useState(false);
  const [isSyncingCh, setIsSyncingCh] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', role: '', email: '', phone: '' });
  const [showAddContact, setShowAddContact] = useState(false);

  const chUrl = getCompaniesHouseUrl(client.companyNumber);
  const totalRaised = invoices.filter((i) => i.status !== 'draft' && i.status !== 'credited').reduce((s, i) => s + Number(i.amount_gross || 0), 0);
  const totalPaid = invoices.reduce((s, i) => s + Number(i.amount_paid || 0), 0);
  const totalOutstanding = invoices.filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.status !== 'credit_note').reduce((s, i) => s + getInvoiceOutstanding(i), 0);

  const [amlForm, setAmlForm] = useState({
    aml_status: client.aml_status, aml_risk_level: client.aml_risk_level, aml_check_done_at: client.aml_check_done_at || '',
    aml_next_review_date: client.aml_next_review_date || '', bio_id_stored: !!client.bio_id_stored,
    bio_id_provider_or_ref: client.bio_id_provider_or_ref || '', aml_notes: client.aml_notes || '',
  });

  const [elForm, setElForm] = useState({
    el_status: client.el_status || 'not_sent', el_date_sent: client.el_date_sent || '',
    el_date_signed: client.el_date_signed || '', el_next_review_date: client.el_next_review_date || '',
    el_ref: client.el_ref || '', el_doc_url: client.el_doc_url || '',
    el_scope: Array.isArray(client.el_scope) ? client.el_scope : [],
  });

  useEffect(() => {
    setAmlForm({
      aml_status: client.aml_status, aml_risk_level: client.aml_risk_level, aml_check_done_at: client.aml_check_done_at || '',
      aml_next_review_date: client.aml_next_review_date || '', bio_id_stored: !!client.bio_id_stored,
      bio_id_provider_or_ref: client.bio_id_provider_or_ref || '', aml_notes: client.aml_notes || '',
    });
    setElForm({
      el_status: client.el_status || 'not_sent', el_date_sent: client.el_date_sent || '',
      el_date_signed: client.el_date_signed || '', el_next_review_date: client.el_next_review_date || '',
      el_ref: client.el_ref || '', el_doc_url: client.el_doc_url || '',
      el_scope: Array.isArray(client.el_scope) ? client.el_scope : [],
    });
    setNoteDraft(client.notes || '');
    if (focusAml && amlRef.current) amlRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [client.id, focusAml]);

  const handleChClick = async () => {
    setIsSyncingCh(true);
    try { await onSyncCompaniesHouse(client.companyNumber); } finally { setIsSyncingCh(false); }
  };

  const handleAddKeyContact = (e) => {
    e.preventDefault();
    if (!newContact.name.trim()) return;
    const updated = [...(client.key_contacts || []), { id: `kc-${Date.now()}`, ...newContact }];
    onUpdateClient({ key_contacts: updated }, `Added ${newContact.name}`);
    setNewContact({ name: '', role: '', email: '', phone: '' });
    setShowAddContact(false);
  };

  const toggleElScope = (id) => {
    setElForm((f) => ({
      ...f,
      el_scope: f.el_scope.includes(id) ? f.el_scope.filter((x) => x !== id) : [...f.el_scope, id],
    }));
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

      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{client.name}</h2>
              <ElBadge statusId={client.el_status || 'not_sent'} />
              <AmlBadge statusId={client.aml_status} />
              {client.isActive === false && <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">Archived</span>}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="flex items-center gap-1"><UserIcon className="h-3.5 w-3.5" /> {client.contactName}</span>
              <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {client.contactEmail}</span>
              <span className="flex items-center gap-1 tabular-nums"><PhoneCall className="h-3.5 w-3.5" /> {client.contactPhone}</span>
              {client.address && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {client.address}</span>}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"><Clock className="h-3 w-3" /> {getLastContactedLabel(client)}</span>
              {client.chLastSyncedAt && <span className="inline-flex items-center gap-1 rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-medium text-blue-700"><Building2 className="h-3 w-3" /> CH synced {formatDateShort(client.chLastSyncedAt)}</span>}
              {chUrl && (
                <a href={chUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100">
                  View on Companies House <ExternalLink className="h-3 w-3" />
                </a>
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
            <button onClick={() => setEditingDetails(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Edit3 className="h-3.5 w-3.5" /> Edit Details</button>
            <button onClick={() => onUpdateClient({ isActive: client.isActive === false }, client.isActive === false ? 'Client reactivated' : 'Client archived')} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${client.isActive !== false ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50' : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}>
              <Archive className="h-3.5 w-3.5" /> {client.isActive !== false ? 'Archive' : 'Reactivate'}
            </button>
            <button onClick={onDeleteClient} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {taxIds.map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <div><div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</div><div className="mt-0.5 text-xs font-semibold text-slate-900 tabular-nums">{item.value}</div></div>
              {item.value !== '—' && <button onClick={() => onCopy(item.value, item.label)} className="rounded p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600"><Copy className="h-3.5 w-3.5" /></button>}
            </div>
          ))}
        </div>
      </div>

      {/* DIRECTORS & KEY CONTACTS */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-indigo-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Directors & Key Contacts</h3>
              <p className="text-[11px] text-slate-500">Officers fetched from Companies House plus additional important contacts (bookkeeper, payroll, spouse).</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {chUrl && (
              <a href={`${chUrl}/officers`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
                CH Officers <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <button onClick={() => setShowAddContact((v) => !v)} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
              <UserPlus className="h-3.5 w-3.5" /> Add Contact
            </button>
          </div>
        </div>

        {showAddContact && (
          <form onSubmit={handleAddKeyContact} className="grid grid-cols-1 gap-2 sm:grid-cols-5 rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 text-xs">
            <input required placeholder="Full Name" value={newContact.name} onChange={(e) => setNewContact((p) => ({ ...p, name: e.target.value }))} className="rounded border border-slate-200 bg-white px-2.5 py-1.5" />
            <input placeholder="Role (e.g. Bookkeeper)" value={newContact.role} onChange={(e) => setNewContact((p) => ({ ...p, role: e.target.value }))} className="rounded border border-slate-200 bg-white px-2.5 py-1.5" />
            <input placeholder="Email" value={newContact.email} onChange={(e) => setNewContact((p) => ({ ...p, email: e.target.value }))} className="rounded border border-slate-200 bg-white px-2.5 py-1.5" />
            <input placeholder="Phone" value={newContact.phone} onChange={(e) => setNewContact((p) => ({ ...p, phone: e.target.value }))} className="rounded border border-slate-200 bg-white px-2.5 py-1.5" />
            <button type="submit" className="rounded bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700">Save</button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
          {/* CH Officers */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Companies House Officers ({(client.officers || []).length})</div>
            {(client.officers || []).length === 0 ? (
              <div className="text-slate-400 py-2">No officers fetched yet. Click <strong>Sync Companies House</strong> above.</div>
            ) : (
              (client.officers || []).map((o, idx) => (
                <div key={`${o.name}-${idx}`} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <div>
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      {o.name}
                      <span className={`rounded px-1.5 py-0 text-[9px] font-bold uppercase ${o.resigned_on ? 'bg-slate-200 text-slate-600' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>{o.resigned_on ? 'Resigned' : 'Active'}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">{o.officer_role || o.role || 'Director'}{o.appointed_on ? ` • Appointed ${formatDateShort(o.appointed_on)}` : ''}</div>
                  </div>
                  <button onClick={() => onAddDirectorToSa({ name: formatOfficerName(o.name), role: formatOfficerRole(o.officer_role || 'Director') })} className="shrink-0 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-100">
                    + Track SA100
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Additional Important Contacts */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Additional Important Contacts ({(client.key_contacts || []).length})</div>
            {(client.key_contacts || []).length === 0 ? (
              <div className="text-slate-400 py-2">No extra contacts added yet.</div>
            ) : (
              (client.key_contacts || []).map((kc) => (
                <div key={kc.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900">{kc.name} <span className="font-normal text-slate-500">• {kc.role || 'Contact'}</span></div>
                    <div className="text-[11px] text-slate-500 truncate">{[kc.email, kc.phone].filter(Boolean).join(' • ')}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => onAddDirectorToSa({ name: kc.name, role: kc.role || 'Contact', email: kc.email, phone: kc.phone })} className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-100">+ SA100</button>
                    <button onClick={() => onUpdateClient({ key_contacts: (client.key_contacts || []).filter((x) => x.id !== kc.id) }, `Removed ${kc.name}`)} className="rounded p-1 text-slate-400 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ENGAGEMENT LETTER PANEL */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200"><FileSignature className="h-5 w-5" /></div>
            <div><h3 className="text-sm font-bold text-slate-900">Engagement Letter</h3><p className="text-xs text-slate-500">Track status, signed PDF link, renewal date, and services in scope</p></div>
          </div>
          <button onClick={() => onUpdateClient(elForm, 'Engagement letter saved')} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"><Check className="h-3.5 w-3.5" /> Save Engagement Letter</button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Status</label>
            <select value={elForm.el_status} onChange={(e) => setElForm((f) => ({ ...f, el_status: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-medium">
              {EL_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Date Sent</label>
            <input type="date" value={elForm.el_date_sent} onChange={(e) => setElForm((f) => ({ ...f, el_date_sent: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Date Signed</label>
            <input type="date" value={elForm.el_date_signed} onChange={(e) => setElForm((f) => ({ ...f, el_date_signed: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Next Review / Renewal</label>
            <input type="date" value={elForm.el_next_review_date} onChange={(e) => setElForm((f) => ({ ...f, el_next_review_date: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Version / Reference</label>
            <input placeholder="e.g. EL-2026-v1" value={elForm.el_ref} onChange={(e) => setElForm((f) => ({ ...f, el_ref: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Signed Document URL (Drive / SharePoint / OneDrive)</label>
            <div className="flex gap-2">
              <input placeholder="https://..." value={elForm.el_doc_url} onChange={(e) => setElForm((f) => ({ ...f, el_doc_url: e.target.value }))} className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
              {elForm.el_doc_url && (
                <a href={elForm.el_doc_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-indigo-600 hover:bg-indigo-50">
                  Open <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="text-xs">
          <div className="mb-1.5 font-semibold text-slate-600">Services Covered in Scope</div>
          <div className="flex flex-wrap gap-2">
            {SCOPE_OPTIONS.map((opt) => (
              <label key={opt.id} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium ${elForm.el_scope.includes(opt.id) ? 'border-indigo-300 bg-indigo-50 text-indigo-800' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                <input type="checkbox" checked={elForm.el_scope.includes(opt.id)} onChange={() => toggleElScope(opt.id)} />
                {opt.label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* AML & BIOMETRIC / ID COMPLIANCE PANEL */}
      <div ref={amlRef} className={`rounded-xl border-2 bg-white p-5 shadow-sm transition-all ${focusAml ? 'border-orange-400 ring-4 ring-orange-100' : 'border-indigo-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-200"><Fingerprint className="h-5 w-5" /></div>
            <div><h3 className="text-sm font-bold text-slate-900">AML & Biometric / ID Compliance</h3><p className="text-xs text-slate-500">Auto-suggests +12m review for High Risk and +24m for Low/Medium Risk</p></div>
          </div>
          <button onClick={() => onUpdateClient(amlForm, 'AML record saved')} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"><Check className="h-3.5 w-3.5" /> Save AML Record</button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">AML Status</label>
            <select value={amlForm.aml_status} onChange={(e) => setAmlForm((f) => ({ ...f, aml_status: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-medium">{AML_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Risk Level</label>
            <select value={amlForm.aml_risk_level} onChange={(e) => { const risk = e.target.value; setAmlForm((f) => ({ ...f, aml_risk_level: risk, aml_next_review_date: f.aml_check_done_at ? addMonthsIso(f.aml_check_done_at, risk === 'high' ? 12 : 24) : f.aml_next_review_date })); }} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-medium">
              <option value="low">Low (+24m review)</option><option value="medium">Medium (+24m review)</option><option value="high">High (+12m annual review)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Last Check Completed</label>
            <input type="date" value={amlForm.aml_check_done_at} onChange={(e) => { const dt = e.target.value; setAmlForm((f) => ({ ...f, aml_check_done_at: dt, aml_next_review_date: dt ? addMonthsIso(dt, f.aml_risk_level === 'high' ? 12 : 24) : f.aml_next_review_date })); }} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Next Review Due</label>
            <input type="date" value={amlForm.aml_next_review_date} onChange={(e) => setAmlForm((f) => ({ ...f, aml_next_review_date: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div><div className="font-semibold text-slate-800">Biometric / Photo ID Stored?</div><div className="text-[11px] text-slate-500">Confirm verified ID is held securely</div></div>
            <label className="inline-flex cursor-pointer items-center gap-2"><input type="checkbox" checked={amlForm.bio_id_stored} onChange={(e) => setAmlForm((f) => ({ ...f, bio_id_stored: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-indigo-600" /><span className="font-bold text-slate-700">{amlForm.bio_id_stored ? 'Yes' : 'No'}</span></label>
          </div>
          <div><label className="mb-1 block font-semibold text-slate-600">Biometric ID Provider / Reference</label><input type="text" placeholder="e.g. Thirdfort #TF-4821" value={amlForm.bio_id_provider_or_ref} onChange={(e) => setAmlForm((f) => ({ ...f, bio_id_provider_or_ref: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
        </div>
        <div className="mt-4 text-xs"><label className="mb-1 block font-semibold text-slate-600">AML Compliance Notes</label><textarea rows={2} value={amlForm.aml_notes} onChange={(e) => setAmlForm((f) => ({ ...f, aml_notes: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5" /></div>
      </div>

      {/* Onboarding Checklist Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Client Onboarding Checklist</h3>
            <p className="text-[11px] text-slate-500">Day-one steps for new clients ({(client.onboarding_checklist || DEFAULT_ONBOARDING_CHECKLIST).filter((t) => t.done).length}/{(client.onboarding_checklist || DEFAULT_ONBOARDING_CHECKLIST).length} done)</p>
          </div>
          {client.client_ref && <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-mono font-semibold text-slate-700">Ref: {client.client_ref}</span>}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {(client.onboarding_checklist || DEFAULT_ONBOARDING_CHECKLIST).map((item) => (
            <label key={item.id} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 ${item.done ? 'border-emerald-200 bg-emerald-50/50 text-slate-400 line-through' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
              <input
                type="checkbox"
                checked={Boolean(item.done)}
                onChange={() => {
                  const list = (client.onboarding_checklist || DEFAULT_ONBOARDING_CHECKLIST).map((x) => (x.id === item.id ? { ...x, done: !x.done } : x));
                  onUpdateClient({ onboarding_checklist: list }, 'Onboarding updated');
                }}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Pinned Note */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900"><Pin className="h-3.5 w-3.5 text-amber-600" /> Pinned Internal Note</div>
          {!editingNote ? <button onClick={() => setEditingNote(true)} className="text-xs font-semibold text-amber-800 hover:underline">Edit</button> : (
            <div className="flex gap-2"><button onClick={() => setEditingNote(false)} className="text-xs text-slate-600">Cancel</button><button onClick={() => { onUpdateClient({ notes: noteDraft }, 'Note updated'); setEditingNote(false); }} className="rounded bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white">Save</button></div>
          )}
        </div>
        {editingNote ? <textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} rows={2} className="w-full rounded border border-amber-300 bg-white p-2 text-xs" /> : <p className="text-xs text-amber-900/90">{client.notes || 'No pinned note.'}</p>}
      </div>

      {/* Client Billing */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2"><Receipt className="h-4 w-4 text-indigo-600" /><h3 className="text-sm font-semibold text-slate-900">Billing & Fees ({invoices.length})</h3></div>
          <button onClick={onOpenNewInvoice} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"><Plus className="h-3.5 w-3.5" /> Log Fee / Invoice</button>
        </div>
        <div className="grid grid-cols-3 gap-3 border-b border-slate-100 bg-slate-50 p-4 text-xs">
          <div><div className="text-[11px] font-medium text-slate-500">Total Raised</div><div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">{formatGBP(totalRaised)}</div></div>
          <div><div className="text-[11px] font-medium text-slate-500">Total Paid</div><div className="mt-0.5 text-base font-bold text-emerald-700 tabular-nums">{formatGBP(totalPaid)}</div></div>
          <div><div className="text-[11px] font-medium text-slate-500">Outstanding</div><div className={`mt-0.5 text-base font-bold tabular-nums ${totalOutstanding > 0 ? 'text-rose-600' : 'text-slate-400'}`}>{formatGBP(totalOutstanding)}</div></div>
        </div>
        <div className="overflow-x-auto">
          {invoices.length === 0 ? <div className="px-5 py-6 text-center text-xs text-slate-400">No invoices logged yet.</div> : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500"><tr><th className="px-4 py-2.5">Ref / Description</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5 text-right">Gross (£)</th><th className="px-3 py-2.5 text-right">Outstanding</th><th className="px-4 py-2.5 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3"><div className="font-semibold text-slate-900">{inv.invoice_ref}</div><div className="text-[11px] text-slate-500">{inv.description}</div></td>
                    <td className="px-3 py-3"><InvoiceStatusBadge statusId={inv.status} /></td>
                    <td className="px-3 py-3 text-right tabular-nums font-medium">{formatGBP(inv.amount_gross)}</td>
                    <td className="px-3 py-3 text-right tabular-nums font-semibold">{formatGBP(getInvoiceOutstanding(inv))}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => onPreviewInvoice(inv)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">View / PDF</button>
                        {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid') && <button onClick={() => onMarkInvoicePaid(inv.id)} className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">Mark Paid</button>}
                        {(inv.status === 'paid' || inv.status === 'part_paid') && <button onClick={() => onRevertInvoicePayment(inv.id)} className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800">Undo Paid</button>}
                        {(inv.status === 'raised' || inv.status === 'part_paid' || inv.status === 'paid' || inv.status === 'overdue') && <button onClick={() => onIssueCreditNote(inv.id)} className="rounded-md border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-[11px] font-semibold text-fuchsia-700">Credit Note</button>}
                        {inv.status === 'draft' && <button onClick={() => onEditInvoice(inv)} className="rounded-md border border-slate-200 p-1" title="Edit draft"><Edit3 className="h-3.5 w-3.5" /></button>}
                          <button onClick={() => onDeleteInvoice(inv)} className="rounded-md border border-slate-200 p-1 text-rose-500 hover:bg-rose-50" title="Delete invoice (moves to Recently Deleted)"><Trash2 className="h-3.5 w-3.5" /></button>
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
        <div className="border-b border-slate-200 px-5 py-4"><h3 className="text-sm font-semibold text-slate-900">Linked Jobs ({jobs.length})</h3></div>
        <div className="overflow-x-auto">
          {jobs.length === 0 ? <div className="px-5 py-6 text-center text-xs text-slate-400">No jobs linked yet.</div> : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500"><tr><th className="px-4 py-3">Period</th><th className="px-3 py-3">Service</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Statutory Due</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} onClick={() => onSelectJob(job.id)} className="cursor-pointer hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{job.periodLabel}{formatPeriodCovered(job.period_start, job.period_end) && <div className="text-[10px] font-normal text-slate-400">{formatPeriodCovered(job.period_start, job.period_end)}</div>}</td>
                    <td className="px-3 py-3"><ServiceBadge serviceId={job.serviceType} /></td>
                    <td className="px-3 py-3"><StatusBadge statusId={job.status} size="xs" /></td>
                    <td className="px-3 py-3 tabular-nums font-semibold">{formatDateShort(job.statutory_deadline)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {editingDetails && <EditClientModal client={client} onClose={() => setEditingDetails(false)} onSave={(patch) => { onUpdateClient(patch, 'Client details updated'); setEditingDetails(false); }} />}
    </div>
  );
}

function EditClientModal({ client, onClose, onSave }) {
  const [form, setForm] = useState({
    client_ref: client.client_ref || '', name: client.name, entityType: client.entityType || 'Limited Company',
    companyNumber: client.companyNumber && client.companyNumber !== '—' ? client.companyNumber : '',
    utr: client.utr && client.utr !== '—' ? client.utr : '',
    vatNumber: client.vatNumber && client.vatNumber !== '—' ? client.vatNumber : '',
    payeRef: client.payeRef && client.payeRef !== '—' ? client.payeRef : '',
    address: client.address || '', yearEnd: client.yearEnd && client.yearEnd !== '—' ? client.yearEnd : '31 Mar',
    vatStagger: client.vatStagger || 'None', mtdEnabled: Boolean(client.mtdEnabled),
    payrollFrequency: client.payrollFrequency || 'None', accountManagerId: client.accountManagerId || 'u1',
    contactName: client.contactName && client.contactName !== '—' ? client.contactName : '',
    contactEmail: client.contactEmail && client.contactEmail !== '—' ? client.contactEmail : '',
    contactPhone: client.contactPhone && client.contactPhone !== '—' ? client.contactPhone : '',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form onSubmit={(e) => { e.preventDefault(); onSave({ ...form, companyNumber: form.companyNumber ? normalizeCompanyNumber(form.companyNumber) : '—', utr: form.utr || '—', vatNumber: form.vatNumber || '—', payeRef: form.payeRef || '—' }); }} className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs">
        <div className="flex items-center justify-between"><h3 className="text-base font-bold text-slate-900">Edit Client Details</h3><button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><label className="mb-1 block font-semibold text-slate-600">Client Ref</label><input value={form.client_ref} onChange={(e) => setForm((f) => ({ ...f, client_ref: e.target.value }))} placeholder="e.g. CL-001" className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Client Name</label><input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Entity Type</label><select value={form.entityType} onChange={(e) => setForm((f) => ({ ...f, entityType: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><option value="Limited Company">Limited Company</option><option value="Sole Trader">Sole Trader</option><option value="Partnership">Partnership</option></select></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Company Number</label><input value={form.companyNumber} onChange={(e) => setForm((f) => ({ ...f, companyNumber: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">UTR</label><input value={form.utr} onChange={(e) => setForm((f) => ({ ...f, utr: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">VAT Number</label><input value={form.vatNumber} onChange={(e) => setForm((f) => ({ ...f, vatNumber: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">PAYE Ref</label><input value={form.payeRef} onChange={(e) => setForm((f) => ({ ...f, payeRef: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Year-End</label><input value={form.yearEnd} onChange={(e) => setForm((f) => ({ ...f, yearEnd: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div className="sm:col-span-2"><label className="mb-1 block font-semibold text-slate-600">Address</label><input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">VAT Stagger</label><select value={form.vatStagger} onChange={(e) => setForm((f) => ({ ...f, vatStagger: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><option value="None">None</option><option value="Monthly">Monthly</option><option value="1 Mar/Jun/Sep/Dec">1 Mar/Jun/Sep/Dec</option><option value="2 Apr/Jul/Oct/Jan">2 Apr/Jul/Oct/Jan</option><option value="3 May/Aug/Nov/Feb">3 May/Aug/Nov/Feb</option></select></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Payroll Frequency</label><select value={form.payrollFrequency} onChange={(e) => setForm((f) => ({ ...f, payrollFrequency: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><option value="None">None</option><option value="Weekly">Weekly</option><option value="Monthly">Monthly</option></select></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Account Manager</label><select value={form.accountManagerId} onChange={(e) => setForm((f) => ({ ...f, accountManagerId: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">{TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
          <label className="flex items-center gap-2 pt-5 font-semibold text-slate-700 cursor-pointer"><input type="checkbox" checked={form.mtdEnabled} onChange={(e) => setForm((f) => ({ ...f, mtdEnabled: e.target.checked }))} /> MTD Enabled</label>
          <div><label className="mb-1 block font-semibold text-slate-600">Primary Contact</label><input value={form.contactName} onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Email</label><input type="email" value={form.contactEmail} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div className="sm:col-span-2"><label className="mb-1 block font-semibold text-slate-600">Phone</label><input value={form.contactPhone} onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button><button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">Save Details</button></div>
      </form>
    </div>
  );
}

function NewClientModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    client_ref: '',
    name: '',
    entityType: 'Limited Company',
    companyNumber: '',
    yearEnd: '31 Mar',
    contactName: '',
    contactEmail: '',
    address: '',
    vatStagger: 'None',
    mtdEnabled: false,
    payrollFrequency: 'None',
    aml_status: 'pending',
  });
  const [initialJobs, setInitialJobs] = useState({
    accounts: true,
    cs01: true,
    vat: false,
    mtd: false,
    payroll: false,
  });
  const [chResult, setChResult] = useState(null);
  const [chOfficers, setChOfficers] = useState([]);
  const [chLoading, setChLoading] = useState(false);

  const handleFetchCh = async () => {
    const normalized = normalizeCompanyNumber(form.companyNumber);
    if (!normalized) return;
    setChLoading(true);
    try {
      const res = await fetch(`/api/companies-house/${normalized}`);
      const ch = await res.json();
      if (res.ok && !ch.error) {
        const yearEndStr = ch.year_end_day && ch.year_end_month ? `${String(ch.year_end_day).padStart(2, '0')} ${MONTH_NAMES[(ch.year_end_month - 1) % 12]}` : form.yearEnd;
        const activeOfficers = filterActiveOfficers(ch.officers || ch.directors || []);
        setChResult({ ...ch, officers: activeOfficers });
        setChOfficers(activeOfficers);
        setForm((f) => ({
          ...f,
          name: ch.company_name || f.name,
          companyNumber: ch.company_number || normalized,
          address: ch.registered_address || f.address,
          yearEnd: yearEndStr,
          contactName: f.contactName || activeOfficers[0]?.name || '',
        }));
      }
    } finally { setChLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onCreate(
            {
              ...form,
              companyNumber: form.companyNumber ? normalizeCompanyNumber(form.companyNumber) : '—',
              vatStagger: initialJobs.vat ? (form.vatStagger === 'None' ? '1 Mar/Jun/Sep/Dec' : form.vatStagger) : 'None',
              mtdEnabled: Boolean(initialJobs.mtd),
              payrollFrequency: initialJobs.payroll ? (form.payrollFrequency === 'None' ? 'Monthly' : form.payrollFrequency) : 'None',
            },
            chResult,
            initialJobs
          );
        }}
        className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between"><h3 className="text-base font-bold text-slate-900">Add New Client</h3><button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button></div>
        <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3 space-y-2">
          <div className="font-semibold text-blue-900 flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> Live Companies House Lookup</div>
          <div className="flex gap-2">
            <input placeholder="e.g. 00445790 or SC684210" value={form.companyNumber} onChange={(e) => setForm((f) => ({ ...f, companyNumber: e.target.value }))} className="flex-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5" />
            <button type="button" onClick={handleFetchCh} disabled={chLoading} className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{chLoading ? 'Fetching...' : 'Fetch'}</button>
          </div>
          {chResult && <div className="text-[11px] text-blue-800">Matched <strong>{chResult.company_name}</strong> ({chResult.company_number}) — {chOfficers.length} active director{chOfficers.length === 1 ? '' : 's'} found.</div>}
          {chOfficers.length > 0 && (
            <div className="pt-1">
              <label className="mb-1 block text-[11px] font-semibold text-blue-900">Select Main Point of Contact (Active Directors)</label>
              <select
                value={form.contactName}
                onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
                className="w-full rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="">Choose a director...</option>
                {chOfficers.map((o, i) => (
                  <option key={`${o.name}-${i}`} value={o.name}>{o.name} ({o.officer_role})</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><label className="mb-1 block font-semibold text-slate-600">Client Ref</label><input value={form.client_ref} onChange={(e) => setForm((f) => ({ ...f, client_ref: e.target.value }))} placeholder="Optional (e.g. CL-001)" className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Entity Type</label><select value={form.entityType} onChange={(e) => setForm((f) => ({ ...f, entityType: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><option value="Limited Company">Limited Company</option><option value="Sole Trader">Sole Trader</option><option value="Partnership">Partnership</option></select></div>
          <div className="sm:col-span-2"><label className="mb-1 block font-semibold text-slate-600">Client Name</label><input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Year-End</label><input value={form.yearEnd} onChange={(e) => setForm((f) => ({ ...f, yearEnd: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Contact Name</label><input value={form.contactName} onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div className="sm:col-span-2"><label className="mb-1 block font-semibold text-slate-600">Contact Email</label><input type="email" value={form.contactEmail} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div className="sm:col-span-2"><label className="mb-1 block font-semibold text-slate-600">Address</label><input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
        </div>

        {/* Auto-Create Jobs on Save */}
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 space-y-2">
          <div className="font-semibold text-emerald-900">Automatically Set Up Jobs on Job Board</div>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={initialJobs.accounts} onChange={(e) => setInitialJobs((j) => ({ ...j, accounts: e.target.checked }))} /> Accounts & CT600</label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={initialJobs.cs01} onChange={(e) => setInitialJobs((j) => ({ ...j, cs01: e.target.checked }))} /> CS01</label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={initialJobs.vat} onChange={(e) => setInitialJobs((j) => ({ ...j, vat: e.target.checked }))} /> VAT Return</label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={initialJobs.mtd} onChange={(e) => setInitialJobs((j) => ({ ...j, mtd: e.target.checked }))} /> MTD Quarterly</label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={initialJobs.payroll} onChange={(e) => setInitialJobs((j) => ({ ...j, payroll: e.target.checked }))} /> Payroll</label>
          </div>
          {initialJobs.vat && (
            <div className="pt-1 flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-600">VAT Stagger:</span>
              <select value={form.vatStagger === 'None' ? '1 Mar/Jun/Sep/Dec' : form.vatStagger} onChange={(e) => setForm((f) => ({ ...f, vatStagger: e.target.value }))} className="rounded border border-emerald-200 bg-white px-2 py-1 text-[11px]">
                <option value="Monthly">Monthly</option>
                <option value="1 Mar/Jun/Sep/Dec">1 Mar/Jun/Sep/Dec</option>
                <option value="2 Apr/Jul/Oct/Jan">2 Apr/Jul/Oct/Jan</option>
                <option value="3 May/Aug/Nov/Feb">3 May/Aug/Nov/Feb</option>
              </select>
            </div>
          )}
          {initialJobs.payroll && (
            <div className="pt-1 flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-600">Payroll Freq:</span>
              <select value={form.payrollFrequency === 'None' ? 'Monthly' : form.payrollFrequency} onChange={(e) => setForm((f) => ({ ...f, payrollFrequency: e.target.value }))} className="rounded border border-emerald-200 bg-white px-2 py-1 text-[11px]">
                <option value="Monthly">Monthly</option>
                <option value="Weekly">Weekly</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button><button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">Save Client & Create Jobs</button></div>
      </form>
    </div>
  );
}

// ============================================================
// 5. BILLING & FEES VIEW
// ============================================================
function BillingView({ invoices, clients, filters, setFilters, onPreviewInvoice, onMarkPaid, onRevertPayment, onIssueCreditNote, onLogPartPayment, onEditInvoice, onDeleteInvoice, onExportCsv, onOpenNewInvoice, onSelectClient }) {
  const [partPayTarget, setPartPayTarget] = useState(null);
  const [partPayAmount, setPartPayAmount] = useState('');

  const billingKpis = useMemo(() => {
    const thisMonth = TODAY.slice(0, 7);
    return {
      totalOutstanding: invoices.filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.status !== 'credit_note').reduce((s, i) => s + getInvoiceOutstanding(i), 0),
      overdueTotal: invoices.filter((i) => i.status === 'overdue').reduce((s, i) => s + getInvoiceOutstanding(i), 0),
      raisedThisMonth: invoices.filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.date_raised?.startsWith(thisMonth)).reduce((s, i) => s + Number(i.amount_gross || 0), 0),
      receivedThisMonth: invoices.filter((i) => i.date_paid?.startsWith(thisMonth)).reduce((s, i) => s + Number(i.amount_paid || 0), 0),
    };
  }, [invoices]);

  const filtered = useMemo(() => invoices.filter((inv) => {
    const client = clients.find((c) => c.id === inv.client_id);
    if (filters.overdueOnly && inv.status !== 'overdue') return false;
    if (filters.status !== 'all' && inv.status !== filters.status) return false;
    if (filters.clientId !== 'all' && inv.client_id !== filters.clientId) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!(inv.invoice_ref || '').toLowerCase().includes(q) && !(inv.description || '').toLowerCase().includes(q) && !(client?.name || '').toLowerCase().includes(q)) return false;
    }
    return true;
  }), [invoices, clients, filters]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between text-xs font-medium text-slate-500"><span>Total Outstanding</span><PoundSterling className="h-4 w-4 text-indigo-600" /></div><div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{formatGBP(billingKpis.totalOutstanding)}</div></div>
        <button onClick={() => setFilters((f) => ({ ...f, overdueOnly: !f.overdueOnly }))} className="rounded-xl border border-rose-200 bg-white p-4 text-left shadow-sm hover:border-rose-300"><div className="flex items-center justify-between text-xs font-medium text-slate-500"><span>Overdue Invoices</span><AlertTriangle className="h-4 w-4 text-rose-600" /></div><div className="mt-2 text-2xl font-bold text-rose-600 tabular-nums">{formatGBP(billingKpis.overdueTotal)}</div></button>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between text-xs font-medium text-slate-500"><span>Raised This Month</span><Receipt className="h-4 w-4 text-blue-600" /></div><div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{formatGBP(billingKpis.raisedThisMonth)}</div></div>
        <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between text-xs font-medium text-slate-500"><span>Received This Month</span><CreditCard className="h-4 w-4 text-emerald-600" /></div><div className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">{formatGBP(billingKpis.receivedThisMonth)}</div></div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input type="text" placeholder="Search ref, client, description..." value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none" /></div>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"><option value="all">All Statuses</option>{INVOICE_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          <select value={filters.clientId} onChange={(e) => setFilters((f) => ({ ...f, clientId: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"><option value="all">All Clients</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"><input type="checkbox" checked={filters.overdueOnly} onChange={(e) => setFilters((f) => ({ ...f, overdueOnly: e.target.checked }))} /> Overdue only</label>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onExportCsv(filtered)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Download className="h-3.5 w-3.5" /> Export CSV</button>
          <button onClick={onOpenNewInvoice} disabled={clients.length === 0} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm disabled:opacity-40"><Plus className="h-3.5 w-3.5" /> New Invoice / Fee</button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? <EmptyState title="No invoices match your filters" description="Create your first invoice or try clearing your search." onClear={invoices.length ? () => setFilters({ search: '', status: 'all', clientId: 'all', overdueOnly: false }) : undefined} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><tr><th className="px-4 py-3">Ref / Client</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Net / VAT / Gross</th><th className="px-3 py-3 text-right">Paid</th><th className="px-3 py-3 text-right">Outstanding</th><th className="px-3 py-3">Due / Method</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inv) => {
                  const client = clients.find((c) => c.id === inv.client_id);
                  const outstanding = getInvoiceOutstanding(inv);
                  return (
                    <tr key={inv.id} className={`hover:bg-slate-50 ${inv.status === 'credit_note' ? 'bg-fuchsia-50/20' : ''}`}>
                      <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="font-bold text-slate-900">{inv.invoice_ref}</span><button onClick={() => onSelectClient(inv.client_id)} className="text-indigo-600 hover:underline font-medium">{client?.name}</button></div><div className="text-[11px] text-slate-500">{inv.description}</div></td>
                      <td className="px-3 py-3"><InvoiceStatusBadge statusId={inv.status} /></td>
                      <td className="px-3 py-3 text-right tabular-nums"><div className={`font-semibold ${inv.amount_gross < 0 ? 'text-fuchsia-700' : 'text-slate-900'}`}>{formatGBP(inv.amount_gross)}</div><div className="text-[10px] text-slate-400">{formatGBP(inv.amount_net)} + {formatGBP(inv.vat_amount)} VAT</div></td>
                      <td className="px-3 py-3 text-right tabular-nums text-emerald-700 font-medium">{formatGBP(inv.amount_paid)}</td>
                      <td className={`px-3 py-3 text-right tabular-nums font-bold ${outstanding > 0 ? 'text-rose-600' : 'text-slate-400'}`}>{formatGBP(outstanding)}</td>
                      <td className="px-3 py-3 tabular-nums"><div className="text-slate-700">{formatDateShort(inv.due_date)}</div><div className="text-[10px] text-slate-400">{getPaymentMethodLabel(inv.payment_method)}</div></td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end flex-wrap items-center gap-1.5">
                          <button onClick={() => onPreviewInvoice(inv)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">View / PDF</button>
                          {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid') && (
                            <><button onClick={() => { setPartPayTarget(inv); setPartPayAmount(String(outstanding)); }} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700">Part Pay</button><button onClick={() => onMarkPaid(inv.id)} className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">Mark Paid</button></>
                          )}
                          {(inv.status === 'paid' || inv.status === 'part_paid') && <button onClick={() => onRevertPayment(inv.id)} className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800">Undo Paid</button>}
                          {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid' || inv.status === 'paid') && <button onClick={() => onIssueCreditNote(inv.id)} className="inline-flex items-center gap-1 rounded-md border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-[11px] font-semibold text-fuchsia-700"><MinusCircle className="h-3 w-3" /> Credit Note</button>}
                          {inv.status === 'draft' && <button onClick={() => onEditInvoice(inv)} className="rounded-md border border-slate-200 p-1" title="Edit draft"><Edit3 className="h-3.5 w-3.5" /></button>}
                          <button onClick={() => onDeleteInvoice(inv)} className="rounded-md border border-slate-200 p-1 text-rose-500 hover:bg-rose-50" title="Delete invoice (moves to Recently Deleted)"><Trash2 className="h-3.5 w-3.5" /></button>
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
            <div className="flex justify-end gap-2"><button onClick={() => setPartPayTarget(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600">Cancel</button><button onClick={() => { onLogPartPayment(partPayTarget.id, partPayAmount); setPartPayTarget(null); }} className="rounded-lg bg-emerald-600 px-3.5 py-1.5 font-semibold text-white">Save Payment</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

function InvoiceModal({ clients, jobs, mode, preset, invoice, defaultPaymentTermsDays = 14, onClose, onSave }) {
  const isEdit = mode === 'edit' && Boolean(invoice);
  const [clientId, setClientId] = useState(isEdit ? invoice.client_id : preset?.client_id || clients[0]?.id || '');
  const [jobId, setJobId] = useState(isEdit ? invoice.job_id || '' : preset?.job_id || '');
  const [dueDate, setDueDate] = useState(isEdit ? invoice.due_date : addDaysIso(TODAY, defaultPaymentTermsDays));
  const [status, setStatus] = useState(isEdit ? invoice.status : 'raised');
  const [paymentMethod, setPaymentMethod] = useState(isEdit ? invoice.payment_method : 'bacs');
  const [lineItems, setLineItems] = useState(isEdit && invoice.line_items?.length ? invoice.line_items : [{ id: `li-${Date.now()}`, description: preset?.description || 'Accountancy Fee', qty: 1, unitPrice: 500, vatRate: 20 }]);

  const totals = calcLineItemsTotals(lineItems);
  const clientJobs = jobs.filter((j) => j.clientId === clientId);
  const updateLine = (id, patch) => setLineItems((prev) => prev.map((li) => (li.id === id ? { ...li, ...patch } : li)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form onSubmit={(e) => { e.preventDefault(); onSave({ ...(isEdit ? { invoice_ref: invoice.invoice_ref } : {}), client_id: clientId, job_id: jobId || null, description: lineItems[0]?.description || 'Accountancy Fee', line_items: lineItems, ...totals, amount_paid: status === 'paid' ? totals.amount_gross : 0, status, date_raised: isEdit ? invoice.date_raised : TODAY, due_date: dueDate, date_paid: status === 'paid' ? TODAY : '', payment_method: paymentMethod }, isEdit ? invoice.id : null); }} className="relative z-10 w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs">
        <div className="flex items-center justify-between"><h3 className="text-base font-bold text-slate-900">{isEdit ? `Edit Draft ${invoice.invoice_ref}` : 'New Invoice / Fee Note'}</h3><button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><label className="mb-1 block font-semibold text-slate-600">Client</label><select value={clientId} onChange={(e) => { setClientId(e.target.value); setJobId(''); }} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" required>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Link to Job (Optional)</label><select value={jobId} onChange={(e) => setJobId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><option value="">No linked job</option>{clientJobs.map((j) => <option key={j.id} value={j.id}>{getServiceObj(j.serviceType).short} — {j.periodLabel}</option>)}</select></div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-bold uppercase tracking-wider text-[11px] text-slate-500">Line Items</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setLineItems((prev) => [...prev, { id: `li-cs01-${Date.now()}`, description: 'Companies House CS01 Filing Fee (Disbursement)', qty: 1, unitPrice: 50, vatRate: 0 }])} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700">+ £50 CS01 Fee</button>
              <button type="button" onClick={() => setLineItems((prev) => [...prev, { id: `li-${Date.now()}`, description: '', qty: 1, unitPrice: 0, vatRate: 20 }])} className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700">+ Add Line</button>
            </div>
          </div>
          {lineItems.map((li) => (
            <div key={li.id} className="grid grid-cols-12 gap-2 items-center rounded-lg border border-slate-200 bg-slate-50 p-2">
              <input required placeholder="Description..." value={li.description} onChange={(e) => updateLine(li.id, { description: e.target.value })} className="col-span-5 rounded border border-slate-200 bg-white px-2.5 py-1.5" />
              <input type="number" min="1" value={li.qty} onChange={(e) => updateLine(li.id, { qty: e.target.value })} className="col-span-1 rounded border border-slate-200 bg-white px-1.5 py-1.5 text-center tabular-nums" />
              <input type="number" min="0" step="0.01" value={li.unitPrice} onChange={(e) => updateLine(li.id, { unitPrice: e.target.value })} className="col-span-2 rounded border border-slate-200 bg-white px-2 py-1.5 text-right tabular-nums" />
              <select value={li.vatRate} onChange={(e) => updateLine(li.id, { vatRate: Number(e.target.value) })} className="col-span-3 rounded border border-slate-200 bg-white px-2 py-1.5"><option value={20}>20% VAT</option><option value={0}>0% / Exempt</option></select>
              <button type="button" disabled={lineItems.length <= 1} onClick={() => setLineItems((prev) => prev.filter((item) => item.id !== li.id))} className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-2.5 font-semibold text-indigo-900 tabular-nums"><span>Net: {formatGBP(totals.amount_net)} • VAT: {formatGBP(totals.vat_amount)}</span><span className="text-sm font-black">Gross Total: {formatGBP(totals.amount_gross)}</span></div>
        <div className="grid grid-cols-3 gap-3">
          <div><label className="mb-1 block font-semibold text-slate-600">Due Date</label><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"><option value="draft">Draft</option><option value="raised">Raised</option><option value="paid">Paid</option></select></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Method</label><select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">{PAYMENT_METHODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></div>
        </div>
        <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button><button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">{isEdit ? 'Save Changes' : 'Save Invoice'}</button></div>
      </form>
    </div>
  );
}

// ============================================================
// 6. SETTINGS VIEW
// ============================================================
function SettingsView({ tab, setTab, templates, setTemplates, firmSettings, setFirmSettings, clients, onImportClients, onExportCsv, showToast, saveSettingToDb, onExportFullBackupJson, deletedClients, deletedJobs, deletedInvoices, deletedSa, onRestoreSoftDeleted, onPermanentDelete }) {
  const [step, setStep] = useState(1);
  const [csvText, setCsvText] = useState('');
  const [parsedRows, setParsedRows] = useState([]);
  const [committedCount, setCommittedCount] = useState(0);

  const handleValidate = () => {
    const rows = parseCsvText(csvText);
    const existingCoNums = new Set(clients.map((c) => c.companyNumber).filter((v) => v && v !== '—'));
    const validated = rows.map((r, i) => {
      const warnings = [];
      const normCo = r.company_number ? normalizeCompanyNumber(r.company_number) : '';
      const isDuplicate = Boolean(normCo && existingCoNums.has(normCo));
      if (!r.year_end) warnings.push('Missing Year-End');
      if (!r.aml_next_review_date) warnings.push('Missing AML review date');
      return { id: i, raw: r, status: isDuplicate ? 'duplicate' : warnings.length ? 'warning' : 'ready', warnings, include: !isDuplicate };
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
        <button onClick={() => setTab('general')} className={`rounded-lg px-4 py-2 text-xs font-semibold ${tab === 'general' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>Team & Templates</button>
        <button onClick={() => setTab('invoice')} className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${tab === 'invoice' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}><FileText className="h-3.5 w-3.5" /> Firm Invoice Settings</button>
        <button onClick={() => setTab('csv')} className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${tab === 'csv' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}><FileSpreadsheet className="h-3.5 w-3.5" /> CSV Import & Export</button>
        <button onClick={() => setTab('backups')} className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${tab === 'backups' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}><Download className="h-3.5 w-3.5" /> Backups</button>
        <button onClick={() => setTab('deleted')} className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${tab === 'deleted' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}><Trash2 className="h-3.5 w-3.5" /> Recently Deleted ({deletedClients.length + deletedJobs.length + deletedInvoices.length + deletedSa.length})</button>
      </div>

      {tab === 'general' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Team Members ({TEAM_MEMBERS.length} Active)</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TEAM_MEMBERS.map((u) => <div key={u.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"><Avatar userId={u.id} size="md" /><div><div className="text-sm font-semibold text-slate-900">{u.name}</div><div className="text-xs text-slate-500">{u.role}</div></div></div>)}
            </div>
          </div>
          <div className="space-y-4">
            {templates.map((tmpl) => (
              <div key={tmpl.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-3">
                  <div className="flex items-center gap-2"><ServiceBadge serviceId={tmpl.id} /><h3 className="text-sm font-bold text-slate-900">{tmpl.name}</h3></div>
                  <div className="flex items-center gap-2 text-xs"><span className="text-slate-500">Chase Lead:</span><input type="number" value={tmpl.chaseLeadDays} onChange={(e) => { const next = templates.map((t) => (t.id === tmpl.id ? { ...t, chaseLeadDays: Number(e.target.value) || 0 } : t)); setTemplates(next); saveSettingToDb('templates', next); showToast('Saved chase lead days to Supabase'); }} className="w-16 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-center font-semibold tabular-nums" /><span className="text-slate-500">days</span></div>
                </div>
                <ul className="space-y-1 text-xs text-slate-600">{tmpl.checklist.map((s, i) => <li key={i}>{i + 1}. {s}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'invoice' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3"><div><h2 className="text-base font-bold text-slate-900">Firm Invoice & PDF Settings</h2><p className="text-slate-500">Persisted locally and used on every PDF invoice and credit note.</p></div><button onClick={() => { saveSettingToDb('firm_settings', firmSettings); showToast('Firm invoice settings saved to Supabase'); }} className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Save Settings</button></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="mb-1 block font-semibold text-slate-600">Firm Name</label><input value={firmSettings.firmName} onChange={(e) => setFirmSettings((f) => ({ ...f, firmName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
            <div className="sm:col-span-2"><label className="mb-1 block font-semibold text-slate-600">Registered Address</label><input value={firmSettings.address} onChange={(e) => setFirmSettings((f) => ({ ...f, address: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
            <div><label className="mb-1 block font-semibold text-slate-600">Billing Email</label><input value={firmSettings.email} onChange={(e) => setFirmSettings((f) => ({ ...f, email: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
            <div><label className="mb-1 block font-semibold text-slate-600">Phone</label><input value={firmSettings.phone} onChange={(e) => setFirmSettings((f) => ({ ...f, phone: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
            <div><label className="mb-1 block font-semibold text-slate-600">VAT Number</label><input value={firmSettings.vatNumber} onChange={(e) => setFirmSettings((f) => ({ ...f, vatNumber: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
            <div><label className="mb-1 block font-semibold text-slate-600">Company Reg No.</label><input value={firmSettings.companyReg} onChange={(e) => setFirmSettings((f) => ({ ...f, companyReg: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
            <div><label className="mb-1 block font-semibold text-slate-600">Payment Terms (days)</label><input type="number" min="0" value={firmSettings.defaultPaymentTermsDays} onChange={(e) => setFirmSettings((f) => ({ ...f, defaultPaymentTermsDays: Number(e.target.value) || 0 }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          </div>
          <div className="border-t border-slate-100 pt-4">
            <h3 className="font-bold text-slate-800 mb-3">BACS Bank Details</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div><label className="mb-1 block font-semibold text-slate-600">Account Name</label><input value={firmSettings.bankAccountName} onChange={(e) => setFirmSettings((f) => ({ ...f, bankAccountName: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
              <div><label className="mb-1 block font-semibold text-slate-600">Sort Code</label><input value={firmSettings.sortCode} onChange={(e) => setFirmSettings((f) => ({ ...f, sortCode: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 tabular-nums" /></div>
              <div><label className="mb-1 block font-semibold text-slate-600">Account Number</label><input value={firmSettings.accountNumber} onChange={(e) => setFirmSettings((f) => ({ ...f, accountNumber: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 tabular-nums" /></div>
            </div>
          </div>
          <div><label className="mb-1 block font-semibold text-slate-600">Footer Text</label><textarea rows={2} value={firmSettings.footerText} onChange={(e) => setFirmSettings((f) => ({ ...f, footerText: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5" /></div>
        </div>
      )}

      {tab === 'csv' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4"><div><h2 className="text-base font-bold text-slate-900">CSV Import & Export Wizard</h2><p className="text-xs text-slate-500">Quote-aware CSV parser handles commas inside addresses and notes.</p></div><button onClick={onExportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"><Download className="h-3.5 w-3.5" /> Export All Clients ({clients.length})</button></div>
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => downloadCsvFile('practicepulse-import-template.csv', CSV_HEADERS, [])} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"><Download className="h-3.5 w-3.5" /> Blank Template</button>
                <button onClick={() => setCsvText(SAMPLE_CSV)} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700"><FileSpreadsheet className="h-3.5 w-3.5" /> Load Sample</button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"><Upload className="h-3.5 w-3.5" /> Upload .csv<input type="file" accept=".csv" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = (ev) => setCsvText(String(ev.target?.result || '')); r.readAsText(f); }} className="hidden" /></label>
              </div>
              <textarea rows={7} value={csvText} onChange={(e) => setCsvText(e.target.value)} placeholder="Paste CSV text here..." className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px]" />
              <div className="flex justify-end"><button disabled={!csvText.trim()} onClick={handleValidate} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Next: Validate →</button></div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500"><tr><th className="px-3 py-2.5">Import?</th><th className="px-3 py-2.5">Company Name</th><th className="px-3 py-2.5">Status</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">{parsedRows.map((row) => <tr key={row.id}><td className="px-3 py-2.5"><input type="checkbox" checked={row.include} onChange={() => setParsedRows((prev) => prev.map((p) => (p.id === row.id ? { ...p, include: !p.include } : p)))} /></td><td className="px-3 py-2.5 font-semibold">{row.raw.company_name}</td><td className="px-3 py-2.5">{row.status === 'ready' ? 'Ready' : row.status === 'duplicate' ? 'Duplicate' : `Warning: ${row.warnings.join(', ')}`}</td></tr>)}</tbody>
                </table>
              </div>
              <div className="flex justify-between"><button onClick={() => setStep(1)} className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold">← Back</button><button onClick={handleCommit} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">Commit {parsedRows.filter((r) => r.include).length} Clients</button></div>
            </div>
          )}
          {step === 3 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3"><CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" /><h3 className="text-base font-bold text-emerald-900">Imported {committedCount} clients!</h3><button onClick={() => { setStep(1); setCsvText(''); }} className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800">Import Another</button></div>
          )}
        </div>
      )}

      {tab === 'backups' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <h2 className="text-base font-bold text-slate-900">Off-Site Full Backup (JSON)</h2>
          <p className="text-slate-600">Downloads all 5 Supabase tables (clients, jobs, invoices, self assessments, and practice settings) into one timestamped JSON file you can store in encrypted Google Drive or OneDrive.</p>
          <button onClick={onExportFullBackupJson} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
            <Download className="h-4 w-4" /> Export Full Backup (JSON)
          </button>
        </div>
      )}

      {tab === 'deleted' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recently Deleted (30-Day Retention)</h2>
            <p className="text-slate-500">Soft-deleted records are hidden from daily views and can be restored anytime.</p>
          </div>
          {[
            { label: 'Clients', table: 'clients', rows: deletedClients, nameOf: (r) => r.name },
            { label: 'Jobs', table: 'jobs', rows: deletedJobs, nameOf: (r) => `${r.periodLabel} (${getServiceObj(r.serviceType).short})` },
            { label: 'Invoices', table: 'invoices', rows: deletedInvoices, nameOf: (r) => `${r.invoice_ref} (${formatGBP(r.amount_gross)})` },
            { label: 'Self Assessment', table: 'self_assessments', rows: deletedSa, nameOf: (r) => `${r.fullName} (${r.taxYear})` },
          ].map((group) => (
            <div key={group.table} className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">{group.label} ({group.rows.length})</div>
              {group.rows.length === 0 ? <div className="text-slate-400 py-1">None</div> : group.rows.map((row) => (
                <div key={row.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <div>
                    <span className="font-semibold text-slate-800">{group.nameOf(row)}</span>
                    <span className="ml-2 text-[10px] text-slate-500">~{daysLeftForSoftDelete(row.deleted_at)}d left</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onRestoreSoftDeleted(group.table, row.id)} className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">Restore</button>
                    <button onClick={() => onPermanentDelete(group.table, row.id)} className="rounded border border-rose-200 bg-white px-2.5 py-1 font-semibold text-rose-600">Delete Permanently</button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// JOB SLIDE-OVER DRAWER
// ============================================================
function JobDrawer({ job, client, linkedInvoice, onClose, onStatusChange, onUpdateJob, onDeleteJob, onToggleChecklist, onAddChecklistItem, onLogChase, onAddNote, onOpenClient, onRaiseFee, firmSettings, showToast }) {
  const [noteInput, setNoteInput] = useState('');
  const [customTaskInput, setCustomTaskInput] = useState('');
  const [overrideOpen, setOverrideOpen] = useState(job.is_deadline_overridden);
  const [overrideDate, setOverrideDate] = useState(job.statutory_deadline);
  const [overrideReason, setOverrideReason] = useState(job.override_reason || '');
  const [snoozeDate, setSnoozeDate] = useState(job.next_follow_up_date || '');
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState('records_request');
  const [missingInput, setMissingInput] = useState('');
  const [priorNoteDraft, setPriorNoteDraft] = useState(job.prior_period_note || '');

  useEffect(() => {
    setOverrideOpen(job.is_deadline_overridden);
    setOverrideDate(job.statutory_deadline);
    setOverrideReason(job.override_reason || '');
    setSnoozeDate(job.next_follow_up_date || '');
    setPriorNoteDraft(job.prior_period_note || '');
  }, [job.id, job.next_follow_up_date, job.statutory_deadline, job.is_deadline_overridden, job.override_reason]);

  const overdue = isOverdue(job);
  const covered = formatPeriodCovered(job.period_start, job.period_end);
  const doneCount = job.checklist.filter((t) => t.done).length;
  const pct = job.checklist.length ? Math.round((doneCount / job.checklist.length) * 100) : 0;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-900/30" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2"><ServiceBadge serviceId={job.serviceType} /><span className="text-xs font-medium text-slate-600">{job.periodLabel}</span></div>
            {covered && <div className="mt-1 text-[11px] text-slate-400">Period covered: {covered}</div>}
            <button onClick={onOpenClient} className="mt-1.5 flex items-center gap-1.5 text-lg font-bold text-slate-900 hover:text-indigo-600">{client?.name} <ExternalLink className="h-3.5 w-3.5 text-slate-400" /></button>
            <div className="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"><Clock className="h-3 w-3" /> {getLastContactedLabel(client)}</div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={onDeleteJob} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <button onClick={onLogChase} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 font-bold text-indigo-700"><PhoneCall className="h-3.5 w-3.5" /> Log Chase Today</button>
              <select value={selectedEmailTemplate} onChange={(e) => setSelectedEmailTemplate(e.target.value)} className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium">
                {EMAIL_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => {
                const tmpl = EMAIL_TEMPLATES.find((t) => t.id === selectedEmailTemplate) || EMAIL_TEMPLATES[0];
                try { navigator.clipboard.writeText(tmpl.body(client, job, firmSettings)); } catch {}
                showToast(`Copied "${tmpl.label}" template`);
              }} className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"><ClipboardCopy className="h-3.5 w-3.5" /> Copy Email</button>
              <button onClick={() => {
                const tmpl = EMAIL_TEMPLATES.find((t) => t.id === selectedEmailTemplate) || EMAIL_TEMPLATES[0];
                const to = client?.contactEmail && client.contactEmail !== '—' ? client.contactEmail : '';
                window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(tmpl.subject(client, job))}&body=${encodeURIComponent(tmpl.body(client, job, firmSettings))}`;
              }} className="flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 font-semibold text-white hover:bg-slate-800"><Mail className="h-3.5 w-3.5" /> Open in Mail</button>
            </div>
          </div>

          {/* Missing from Client */}
          <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-3 space-y-2 text-xs">
            <div className="font-bold text-orange-900">Missing from Client ({(job.missing_items || []).length})</div>
            {(job.missing_items || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {job.missing_items.map((item, idx) => (
                  <span key={`${item}-${idx}`} className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-orange-800">
                    {item}
                    <button onClick={() => onUpdateJob({ missing_items: job.missing_items.filter((_, i) => i !== idx) })} className="text-orange-400 hover:text-rose-600"><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input value={missingInput} onChange={(e) => setMissingInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && missingInput.trim()) { onUpdateJob({ missing_items: [...(job.missing_items || []), missingInput.trim()] }); setMissingInput(''); } }} placeholder="e.g. May bank statement..." className="flex-1 rounded border border-orange-200 bg-white px-2.5 py-1 text-[11px]" />
              <button onClick={() => { if (missingInput.trim()) { onUpdateJob({ missing_items: [...(job.missing_items || []), missingInput.trim()] }); setMissingInput(''); } }} className="rounded bg-orange-600 px-2.5 py-1 font-semibold text-white">+ Add</button>
            </div>
          </div>

          {/* Time Estimate vs Actual & Prior Period Note */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">Budgeted Hours</label>
              <input type="number" step="0.25" value={job.budgeted_hours ?? ''} onChange={(e) => onUpdateJob({ budgeted_hours: e.target.value })} placeholder="e.g. 4.0" className="w-full rounded border border-slate-200 bg-white px-2 py-1 tabular-nums" />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">Logged Hours</label>
              <input type="number" step="0.25" value={job.logged_hours ?? ''} onChange={(e) => onUpdateJob({ logged_hours: e.target.value })} placeholder="e.g. 3.5" className="w-full rounded border border-slate-200 bg-white px-2 py-1 tabular-nums" />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-900">Prior Period / Watch-out Note</span>
              <button onClick={() => { onUpdateJob({ prior_period_note: priorNoteDraft }); showToast('Watch-out note saved (carries forward)'); }} className="rounded bg-amber-600 px-2 py-0.5 text-[10px] font-semibold text-white">Save</button>
            </div>
            <textarea rows={2} value={priorNoteDraft} onChange={(e) => setPriorNoteDraft(e.target.value)} placeholder="e.g. Check HP schedule on van bought in Q2..." className="w-full rounded border border-amber-200 bg-white p-2 text-[11px]" />
          </div>

          <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-[11px] text-indigo-800 flex items-center gap-2">
            <Repeat className="h-3.5 w-3.5 shrink-0" />
            <span>Marking this job <strong>Filed</strong> automatically creates the next recurring period in the background (with Undo).</span>
          </div>

          {linkedInvoice ? (
            <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs"><span className="font-semibold text-emerald-800">Linked: {linkedInvoice.invoice_ref} ({formatGBP(linkedInvoice.amount_gross)})</span><InvoiceStatusBadge statusId={linkedInvoice.status} /></div>
          ) : (
            <button onClick={onRaiseFee} className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"><PoundSterling className="h-3.5 w-3.5" /> Link / Raise Fee</button>
          )}

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="col-span-2"><label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">Status</label><select value={job.status} onChange={(e) => onStatusChange(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-semibold">{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></div>
            <div><label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">Assignee</label><select value={job.assigneeId} onChange={(e) => onUpdateJob({ assigneeId: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">{TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
            <div><label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">Reviewer</label><select value={job.reviewerId} onChange={(e) => onUpdateJob({ reviewerId: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">{TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
            <div><label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">Chase Date</label><input type="date" value={job.chaseDate || ''} onChange={(e) => onUpdateJob({ chaseDate: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5" /></div>
            <div><label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">Submitted / Filed Date</label><input type="date" value={job.filed_at || ''} onChange={(e) => onUpdateJob({ filed_at: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5" /></div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between"><span className="flex items-center gap-1.5 font-bold text-slate-700"><BellOff className="h-3.5 w-3.5 text-slate-500" /> Snooze Chase Reminder</span>{job.next_follow_up_date && <button onClick={() => { onUpdateJob({ next_follow_up_date: '' }); setSnoozeDate(''); }} className="text-[11px] font-semibold text-rose-600">Clear</button>}</div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => { const d = addDaysIso(TODAY, 7); onUpdateJob({ next_follow_up_date: d }); setSnoozeDate(d); showToast(`Snoozed until ${formatDateShort(d)}`); }} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold">+7 days</button>
              <button onClick={() => { const d = addDaysIso(TODAY, 14); onUpdateJob({ next_follow_up_date: d }); setSnoozeDate(d); showToast(`Snoozed until ${formatDateShort(d)}`); }} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold">+14 days</button>
              <input type="date" value={snoozeDate} onChange={(e) => { onUpdateJob({ next_follow_up_date: e.target.value }); setSnoozeDate(e.target.value); }} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px]" />
            </div>
          </div>

          <div className={`rounded-xl border p-4 space-y-3 ${job.is_deadline_overridden ? 'border-amber-300 bg-amber-50/50' : 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center justify-between">
              <div><div className="flex items-center gap-2"><span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Statutory Deadline</span>{job.is_deadline_overridden && <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">Override</span>}</div><div className={`mt-0.5 text-base font-bold tabular-nums ${overdue ? 'text-rose-600' : 'text-slate-900'}`}>{formatDateShort(job.statutory_deadline)}</div><div className="text-[11px] text-slate-500 tabular-nums">Original: {formatDateShort(job.original_calculated_deadline)}</div></div>
              <button onClick={() => setOverrideOpen((v) => !v)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold"><Edit3 className="h-3 w-3" /> Override</button>
            </div>
            {overrideOpen && (
              <div className="space-y-2.5 border-t border-slate-200 pt-3 text-xs">
                <input type="date" value={overrideDate} onChange={(e) => setOverrideDate(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5" />
                <input type="text" placeholder="Reason for override..." value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5" />
                <div className="flex justify-between">
                  {job.is_deadline_overridden ? <button onClick={() => { onUpdateJob({ statutory_deadline: job.original_calculated_deadline, is_deadline_overridden: false, override_reason: '' }); setOverrideOpen(false); showToast('Reverted deadline'); }} className="text-[11px] font-semibold text-slate-600">Revert</button> : <span />}
                  <button onClick={() => { onUpdateJob({ statutory_deadline: overrideDate, is_deadline_overridden: true, override_reason: overrideReason }); showToast('Deadline override saved'); }} className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white">Apply Override</button>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2"><h3 className="text-xs font-bold uppercase text-slate-500">Checklist ({doneCount}/{job.checklist.length})</h3><span className="text-xs font-semibold text-indigo-600 tabular-nums">{pct}%</span></div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 mb-3"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} /></div>
            <div className="space-y-1.5 mb-2.5">{job.checklist.map((task) => <label key={task.id} className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs ${task.done ? 'border-emerald-200 bg-emerald-50/40 text-slate-400 line-through' : 'border-slate-200 bg-white text-slate-700'}`}><input type="checkbox" checked={task.done} onChange={() => onToggleChecklist(task.id)} className="mt-0.5 rounded border-slate-300 text-indigo-600" /><span className="flex-1">{task.title}</span></label>)}</div>
            <div className="flex gap-2"><input type="text" placeholder="Add custom task..." value={customTaskInput} onChange={(e) => setCustomTaskInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && customTaskInput.trim()) { onAddChecklistItem(customTaskInput); setCustomTaskInput(''); } }} className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs" /><button onClick={() => { if (customTaskInput.trim()) { onAddChecklistItem(customTaskInput); setCustomTaskInput(''); } }} className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">+ Add</button></div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase text-slate-500 mb-3">Activity Log</h3>
            <div className="flex gap-2 mb-3"><input type="text" placeholder="Add internal note..." value={noteInput} onChange={(e) => setNoteInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && noteInput.trim()) { onAddNote(noteInput); setNoteInput(''); } }} className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs" /><button onClick={() => { onAddNote(noteInput); setNoteInput(''); }} className="rounded-lg bg-slate-900 px-3 py-2 text-white"><Send className="h-3.5 w-3.5" /></button></div>
            <div className="space-y-2">{job.activityLog.length === 0 ? <div className="text-xs text-slate-400">No activity yet.</div> : job.activityLog.map((entry) => <div key={entry.id} className="flex gap-2 text-xs"><Avatar userId={entry.userId} size="xs" /><div className="flex-1 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"><div className="flex justify-between text-[10px] text-slate-400 mb-0.5"><span className="font-semibold text-slate-700">{getUserObj(entry.userId).name}</span><span>{entry.date}</span></div><p className="text-slate-700">{entry.message}</p></div></div>)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// NEW JOB MODAL (SMART AUTO-CALC FOR VAT / ACCOUNTS / CS01 / MTD)
// ============================================================
function NewJobModal({ clients, onClose, onCreate }) {
  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [serviceType, setServiceType] = useState('vat');
  const initialClient = clients[0];
  const initialDefaults = suggestNewJobDefaults(initialClient, 'vat');

  const [periodStart, setPeriodStart] = useState(initialDefaults.period_start);
  const [periodEnd, setPeriodEnd] = useState(initialDefaults.period_end);
  const [periodLabel, setPeriodLabel] = useState(initialDefaults.periodLabel);
  const [statutoryDeadline, setStatutoryDeadline] = useState(initialDefaults.statutory_deadline);
  const [chaseDate, setChaseDate] = useState('');
  const [assigneeId, setAssigneeId] = useState('u1');
  const [reviewerId, setReviewerId] = useState('u2');

  const applyDefaults = (cid, svc) => {
    const cl = clients.find((c) => c.id === cid);
    const defs = suggestNewJobDefaults(cl, svc);
    setPeriodStart(defs.period_start);
    setPeriodEnd(defs.period_end);
    setPeriodLabel(defs.periodLabel);
    setStatutoryDeadline(defs.statutory_deadline);
  };

  const recalcDeadlineFromEnd = (endIso, svc) => {
    if (!endIso) return;
    if (svc === 'vat') setStatutoryDeadline(calcVatDeadline(endIso));
    else if (svc === 'accounts') setStatutoryDeadline(calcCompaniesHouseAccountsDeadline(endIso));
    else if (svc === 'cs01') setStatutoryDeadline(calcCs01Deadline(endIso));
    else if (svc === 'mtd') setStatutoryDeadline(calcMtdDeadline(endIso));
    else setStatutoryDeadline(endIso);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!clientId) return;
          onCreate({ clientId, serviceType, period_start: periodStart, period_end: periodEnd, periodLabel, chaseDate, statutory_deadline: statutoryDeadline, status: 'not_started', assigneeId, reviewerId });
        }}
        className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between"><h3 className="text-base font-bold text-slate-900">Create New Job</h3><button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button></div>
        <select value={clientId} onChange={(e) => { setClientId(e.target.value); applyDefaults(e.target.value, serviceType); }} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" required>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <div className="grid grid-cols-2 gap-3">
          <select value={serviceType} onChange={(e) => { setServiceType(e.target.value); applyDefaults(clientId, e.target.value); }} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}</select>
          <input value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} placeholder="Period label" required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="mb-1 block font-semibold text-slate-600">Period Start</label><input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Period End</label><input type="date" value={periodEnd} onChange={(e) => { setPeriodEnd(e.target.value); recalcDeadlineFromEnd(e.target.value, serviceType); }} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="mb-1 block font-semibold text-slate-600">Chase Date (optional)</label><input type="date" value={chaseDate} onChange={(e) => setChaseDate(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Statutory Due (Auto)</label><input type="date" value={statutoryDeadline} onChange={(e) => setStatutoryDeadline(e.target.value)} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-semibold" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="mb-1 block font-semibold text-slate-600">Assignee</label><select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">{TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
          <div><label className="mb-1 block font-semibold text-slate-600">Reviewer</label><select value={reviewerId} onChange={(e) => setReviewerId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">{TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        </div>
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-500">
          {serviceType === 'vat' && 'VAT auto-calculates to the 7th (+1 month & 7 days after period end).'}
          {serviceType === 'accounts' && 'Accounts auto-calculates to the Companies House filing deadline (9 months after period end).'}
          {serviceType === 'cs01' && 'CS01 auto-calculates to 14 days after made-up-to date.'}
          {serviceType === 'mtd' && 'MTD Quarterly auto-calculates to 1 month + 7 days (e.g. 30 Jun → 7 Aug; 5 Jul → 7 Aug).'}
          {serviceType === 'payroll' && 'Payroll due date defaults to the period end date.'}
        </div>
        <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-600">Cancel</button><button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Create Job</button></div>
      </form>
    </div>
  );
}
