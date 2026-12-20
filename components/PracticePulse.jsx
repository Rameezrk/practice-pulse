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
  MinusCircle
} from 'lucide-react';

// --- Constants ---
const TODAY = new Date().toISOString().slice(0, 10);
const TODAY_DISPLAY = new Date().toLocaleDateString('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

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
      '
