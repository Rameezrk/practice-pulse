'use client';

import { useEffect } from 'react'; // add to your existing react import
import { supabase } from '../lib/supabase';

import React, { useState, useMemo, useEffect, useRef } from 'react';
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
const TODAY = '2026-12-18';
const TODAY_DISPLAY = 'Fri, 18 Dec 2026';

const TEAM_MEMBERS = [
  { id: 'u1', name: 'Alex Turner', role: 'Partner', initials: 'AT', color: 'bg-indigo-600 text-white' },
  { id: 'u2', name: 'Samira Patel', role: 'Senior Accountant', initials: 'SP', color: 'bg-purple-600 text-white' },
  { id: 'u3', name: 'Liam Evans', role: 'Semi-Senior', initials: 'LE', color: 'bg-sky-600 text-white' },
  { id: 'u4', name: 'Chloe Davies', role: 'VAT & Payroll', initials: 'CD', color: 'bg-emerald-600 text-white' },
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
  firmName: 'Turner & Patel Chartered Accountants Ltd',
  address: '2nd Floor, 18 Cheapside, Bradford BD1 4JA',
  email: 'billing@turnerpatel.co.uk',
  phone: '01274 550 880',
  vatNumber: 'GB 312 8840 19',
  companyReg: '10492811',
  bankAccountName: 'Turner & Patel Accountants Ltd',
  sortCode: '04-00-75',
  accountNumber: '88291044',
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
Wharfedale Bakery Ltd,Limited Company,11928374,55102 93847,GB 309 1122 33,120/WB99210,31 Mar,1 Mar/Jun/Sep/Dec,false,Monthly,Claire Foster,claire@wharfedalebakery.co.uk,01943 881022,12 Kirkgate Otley LS21 3HJ,low,2026-06-15,2028-06-15,true,Thirdfort #TF-9102,Uses Xero + Dext
Saltaire Electricals Ltd,Limited Company,09482716,44019 28374,GB 284 9102 34,475/SE11223,31 Dec,2 Apr/Jul/Oct/Jan,false,Monthly,Dan Morris,dan@saltaireelec.co.uk,07711 229933,8 Victoria Rd Saltaire BD18 3LA,medium,2025-11-01,2026-12-28,true,SmartSearch #SS-441,Duplicate company_number test row
Keighley Landscaping,Sole Trader,,88291 00192,,,05 Apr,None,true,None,Gary Shaw,gary@keighleylandscapes.uk,07800 554433,44 Cavendish St Keighley BD21 3RG,medium,2025-02-10,,false,,Missing AML review date warning
Airedale Physio Clinic LLP,Partnership,OC449102,77281 99201,,120/AP44109,,None,false,Monthly,Dr. Mia Wood,mia@airedalephysio.co.uk,01274 661099,22 High St Skipton BD23 1JZ,high,2026-10-01,2027-10-01,true,Thirdfort #TF-9410,Missing Year-End warning`;

// --- Seed 14 Realistic UK Clients ---
const INITIAL_CLIENTS = [
  {
    id: 'c1',
    name: 'Acme Builders Ltd',
    entityType: 'Limited Company',
    companyNumber: '09482716',
    incorporationDate: '2015-03-10',
    utr: '48291 03948',
    vatNumber: 'GB 284 9102 34',
    payeRef: '120/AB49201',
    yearEnd: '31 Mar',
    vatStagger: '1 Mar/Jun/Sep/Dec',
    mtdEnabled: false,
    payrollFrequency: 'Monthly',
    contactName: 'John Smith',
    contactEmail: 'john@acmebuilders.co.uk',
    contactPhone: '07700 900123',
    address: '14 Mill Lane, Bradford BD1 2AB',
    accountManagerId: 'u1',
    isActive: true,
    notes: 'Prefers phone call for VAT chase. Director travels frequently mid-month.',
    aml_status: 'expired',
    aml_risk_level: 'high',
    aml_check_done_at: '2025-11-10',
    aml_next_review_date: '2026-11-10',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'Thirdfort #TF-4821',
    aml_notes: 'Annual high-risk review overdue (construction / cash subcontractor exposure).',
    lastContactedAt: '2026-12-10',
    lastContactedById: 'u1',
    chLastSyncedAt: '2026-11-02',
  },
  {
    id: 'c2',
    name: 'Northgate Dental LLP',
    entityType: 'Partnership',
    companyNumber: 'OC419283',
    incorporationDate: '2017-09-18',
    utr: '91827 46501',
    vatNumber: '—',
    payeRef: '475/ND88120',
    yearEnd: '31 Mar',
    vatStagger: 'None',
    mtdEnabled: false,
    payrollFrequency: 'Monthly',
    contactName: 'Dr. Priya Nair',
    contactEmail: 'priya@northgatedental.co.uk',
    contactPhone: '01274 550192',
    address: '5 Northgate, Leeds LS1 6BY',
    accountManagerId: 'u2',
    isActive: true,
    notes: 'Exempt VAT supply (dental). Send P30 summary to practice manager by the 24th.',
    aml_status: 'verified',
    aml_risk_level: 'low',
    aml_check_done_at: '2026-04-20',
    aml_next_review_date: '2028-04-20',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'SmartSearch #SS-8820',
    aml_notes: 'All 3 LLP partners ID-verified and stored in SmartSearch.',
    lastContactedAt: '2026-12-15',
    lastContactedById: 'u2',
    chLastSyncedAt: null,
  },
  {
    id: 'c3',
    name: 'Jane Doe Consulting',
    entityType: 'Sole Trader',
    companyNumber: '—',
    incorporationDate: '',
    utr: '73619 28405',
    vatNumber: 'GB 391 0482 11',
    payeRef: '—',
    yearEnd: '05 Apr',
    vatStagger: '2 Apr/Jul/Oct/Jan',
    mtdEnabled: true,
    payrollFrequency: 'None',
    contactName: 'Jane Doe',
    contactEmail: 'jane@janedoeconsulting.co.uk',
    contactPhone: '07811 234908',
    address: '29 Grove Rd, Ilkley LS29 9PH',
    accountManagerId: 'u2',
    isActive: true,
    notes: 'Uses FreeAgent. Responsive on email, uploads receipts weekly.',
    aml_status: 'due_soon',
    aml_risk_level: 'medium',
    aml_check_done_at: '2026-01-05',
    aml_next_review_date: '2027-01-05',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'Thirdfort #TF-5109',
    aml_notes: 'Review coming up in Jan 2027 — refresh proof of address.',
    lastContactedAt: '2026-12-12',
    lastContactedById: 'u2',
    chLastSyncedAt: null,
  },
  {
    id: 'c4',
    name: 'Yorkshire Roast Coffee Ltd',
    entityType: 'Limited Company',
    companyNumber: '11294857',
    incorporationDate: '2018-04-06',
    utr: '60192 84736',
    vatNumber: 'GB 402 1938 55',
    payeRef: '120/YR99210',
    yearEnd: '31 Dec',
    vatStagger: 'Monthly',
    mtdEnabled: false,
    payrollFrequency: 'Weekly',
    contactName: 'Ben Gallagher',
    contactEmail: 'ben@yorkshireroast.co.uk',
    contactPhone: '07900 441298',
    address: 'Unit 4, Albion Wharf, Leeds LS1 4BG',
    accountManagerId: 'u4',
    isActive: true,
    notes: 'Monthly VAT repayment trader. Chase weekly payroll hours every Tuesday 10am.',
    aml_status: 'verified',
    aml_risk_level: 'low',
    aml_check_done_at: '2026-02-14',
    aml_next_review_date: '2028-02-14',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'Thirdfort #TF-6034',
    aml_notes: 'Passport valid to 2031.',
    lastContactedAt: '2026-12-16',
    lastContactedById: 'u4',
    chLastSyncedAt: null,
  },
  {
    id: 'c5',
    name: 'Bingley Plumbing & Heating',
    entityType: 'Sole Trader',
    companyNumber: '—',
    incorporationDate: '',
    utr: '33910 29384',
    vatNumber: 'GB 198 4729 01',
    payeRef: '—',
    yearEnd: '05 Apr',
    vatStagger: '3 May/Aug/Nov/Feb',
    mtdEnabled: true,
    payrollFrequency: 'None',
    contactName: 'Dave Hartley',
    contactEmail: 'dave@bingleyplumbing.co.uk',
    contactPhone: '07722 881034',
    address: '82 Main St, Bingley BD16 2JH',
    accountManagerId: 'u3',
    isActive: true,
    notes: 'Sends paper receipts — book drop-off 2 weeks before VAT deadline.',
    aml_status: 'pending',
    aml_risk_level: 'medium',
    aml_check_done_at: '',
    aml_next_review_date: '2026-12-22',
    bio_id_stored: false,
    bio_id_provider_or_ref: '',
    aml_notes: 'Biometric ID link sent 12 Dec — awaiting client completion.',
    lastContactedAt: '2026-12-17',
    lastContactedById: 'u3',
    chLastSyncedAt: null,
  },
  {
    id: 'c6',
    name: 'Apex Digital Media Ltd',
    entityType: 'Limited Company',
    companyNumber: '12847561',
    incorporationDate: '2020-08-31',
    utr: '55401 92837',
    vatNumber: 'GB 334 8192 40',
    payeRef: '475/AD11290',
    yearEnd: '30 Jun',
    vatStagger: '1 Mar/Jun/Sep/Dec',
    mtdEnabled: false,
    payrollFrequency: 'Monthly',
    contactName: 'Sophie Lin',
    contactEmail: 'sophie@apexdigital.co.uk',
    contactPhone: '07555 129384',
    address: 'Suite 3B, Little Germany, Bradford BD1 5PT',
    accountManagerId: 'u1',
    isActive: true,
    notes: 'Tech client using Xero + Dext. Interested in R&D tax credit review for FY26.',
    aml_status: 'verified',
    aml_risk_level: 'low',
    aml_check_done_at: '2026-08-01',
    aml_next_review_date: '2028-08-01',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'SmartSearch #SS-9120',
    aml_notes: 'Director verified via NFC passport check.',
    lastContactedAt: '2026-12-09',
    lastContactedById: 'u3',
    chLastSyncedAt: null,
  },
  {
    id: 'c7',
    name: 'Pennine Logistics Ltd',
    entityType: 'Limited Company',
    companyNumber: '08391029',
    incorporationDate: '2013-02-01',
    utr: '22918 37461',
    vatNumber: 'GB 110 2938 47',
    payeRef: '120/PL00912',
    yearEnd: '30 Sep',
    vatStagger: '3 May/Aug/Nov/Feb',
    mtdEnabled: false,
    payrollFrequency: 'Weekly',
    contactName: 'Mark Briggs',
    contactEmail: 'accounts@penninelogistics.co.uk',
    contactPhone: '01274 720911',
    address: 'Unit 9, Euroway Industrial, Bradford BD4 6SE',
    accountManagerId: 'u4',
    isActive: true,
    notes: '18 drivers on weekly payroll. Bookkeeper Sarah sends CSV every Wednesday.',
    aml_status: 'due_soon',
    aml_risk_level: 'high',
    aml_check_done_at: '2025-12-30',
    aml_next_review_date: '2026-12-30',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'Thirdfort #TF-3391',
    aml_notes: 'High-risk annual refresh due before year-end.',
    lastContactedAt: '2026-12-15',
    lastContactedById: 'u4',
    chLastSyncedAt: null,
  },
  {
    id: 'c8',
    name: 'Ilkley Architecture Studio Ltd',
    entityType: 'Limited Company',
    companyNumber: '13920184',
    incorporationDate: '2022-02-15',
    utr: '77182 93045',
    vatNumber: 'GB 445 9201 18',
    payeRef: '475/IA39201',
    yearEnd: '31 Mar',
    vatStagger: '1 Mar/Jun/Sep/Dec',
    mtdEnabled: false,
    payrollFrequency: 'Monthly',
    contactName: 'Hannah Brooks',
    contactEmail: 'hannah@ilkleyarch.co.uk',
    contactPhone: '01943 601288',
    address: '11 Brook St, Ilkley LS29 8AA',
    accountManagerId: 'u2',
    isActive: true,
    notes: 'Always likes a 20-minute Teams call to walk through draft accounts before signing.',
    aml_status: 'verified',
    aml_risk_level: 'low',
    aml_check_done_at: '2026-05-12',
    aml_next_review_date: '2028-05-12',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'Thirdfort #TF-7002',
    aml_notes: 'No issues noted.',
    lastContactedAt: '2026-12-12',
    lastContactedById: 'u2',
    chLastSyncedAt: null,
  },
  {
    id: 'c9',
    name: 'Brighouse Motors Ltd',
    entityType: 'Limited Company',
    companyNumber: '07812394',
    incorporationDate: '2011-10-18',
    utr: '44910 88271',
    vatNumber: 'GB 291 3340 99',
    payeRef: '120/BM22019',
    yearEnd: '31 Dec',
    vatStagger: '2 Apr/Jul/Oct/Jan',
    mtdEnabled: false,
    payrollFrequency: 'Monthly',
    contactName: 'Craig Dawson',
    contactEmail: 'craig@brighousemotors.co.uk',
    contactPhone: '01484 712098',
    address: '45 Huddersfield Rd, Brighouse HD6 1AA',
    accountManagerId: 'u1',
    isActive: true,
    notes: 'Margin scheme used for second-hand car sales. Double-check stock book quarterly.',
    aml_status: 'verified',
    aml_risk_level: 'medium',
    aml_check_done_at: '2026-03-01',
    aml_next_review_date: '2027-03-01',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'SmartSearch #SS-7104',
    aml_notes: 'ID refreshed March 2026.',
    lastContactedAt: '2026-12-08',
    lastContactedById: 'u1',
    chLastSyncedAt: null,
  },
  {
    id: 'c10',
    name: 'Skipton Artisan Bakery Ltd',
    entityType: 'Limited Company',
    companyNumber: '14502918',
    incorporationDate: '2022-11-22',
    utr: '66291 00482',
    vatNumber: 'GB 501 2291 84',
    payeRef: '475/SA55102',
    yearEnd: '30 Jun',
    vatStagger: '1 Mar/Jun/Sep/Dec',
    mtdEnabled: false,
    payrollFrequency: 'Weekly',
    contactName: 'Oliver Grant',
    contactEmail: 'oliver@skiptonbakery.co.uk',
    contactPhone: '01756 790211',
    address: '19 Sheep St, Skipton BD23 1JH',
    accountManagerId: 'u4',
    isActive: true,
    notes: 'Zero-rated retail bread + standard-rated cafe seating split required.',
    aml_status: 'verified',
    aml_risk_level: 'low',
    aml_check_done_at: '2026-09-10',
    aml_next_review_date: '2028-09-10',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'Thirdfort #TF-8840',
    aml_notes: 'All good.',
    lastContactedAt: '2026-12-14',
    lastContactedById: 'u4',
    chLastSyncedAt: null,
  },
  {
    id: 'c11',
    name: 'Harrogate Physio & Wellness',
    entityType: 'Sole Trader',
    companyNumber: '—',
    incorporationDate: '',
    utr: '81920 38471',
    vatNumber: '—',
    payeRef: '—',
    yearEnd: '05 Apr',
    vatStagger: 'None',
    mtdEnabled: true,
    payrollFrequency: 'None',
    contactName: 'Lucy Bennett',
    contactEmail: 'lucy@harrogatephysio.uk',
    contactPhone: '07899 112033',
    address: '3 Cold Bath Rd, Harrogate HG2 0NL',
    accountManagerId: 'u3',
    isActive: true,
    notes: 'Uses QuickBooks Simple Start. Exempt health services.',
    aml_status: 'verified',
    aml_risk_level: 'low',
    aml_check_done_at: '2026-04-02',
    aml_next_review_date: '2028-04-02',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'Thirdfort #TF-6501',
    aml_notes: 'Verified via Thirdfort.',
    lastContactedAt: '2026-11-28',
    lastContactedById: 'u3',
    chLastSyncedAt: null,
  },
  {
    id: 'c12',
    name: 'Calderdale Haulage LLP',
    entityType: 'Partnership',
    companyNumber: 'OC428190',
    incorporationDate: '2019-07-04',
    utr: '19283 74650',
    vatNumber: 'GB 388 1920 44',
    payeRef: '120/CH88102',
    yearEnd: '31 Mar',
    vatStagger: '3 May/Aug/Nov/Feb',
    mtdEnabled: false,
    payrollFrequency: 'Monthly',
    contactName: 'Trevor Kaye',
    contactEmail: 'trevor@calderdalehaulage.co.uk',
    contactPhone: '01422 330192',
    address: 'Unit 2, Calder Park, Halifax HX1 4AA',
    accountManagerId: 'u1',
    isActive: true,
    notes: 'Heavy HP agreements on 4 lorries — always request finance schedules at YE.',
    aml_status: 'due_soon',
    aml_risk_level: 'medium',
    aml_check_done_at: '2025-12-20',
    aml_next_review_date: '2027-01-10',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'SmartSearch #SS-5519',
    aml_notes: 'Annual review scheduled Jan 2027.',
    lastContactedAt: '2026-12-11',
    lastContactedById: 'u1',
    chLastSyncedAt: null,
  },
  {
    id: 'c13',
    name: 'Shipley IT Solutions Ltd',
    entityType: 'Limited Company',
    companyNumber: 'SC684210',
    incorporationDate: '2020-12-14',
    utr: '90281 73645',
    vatNumber: 'GB 412 0098 76',
    payeRef: '475/SI99201',
    yearEnd: '30 Sep',
    vatStagger: '2 Apr/Jul/Oct/Jan',
    mtdEnabled: false,
    payrollFrequency: 'Monthly',
    contactName: 'Rajiv Mehta',
    contactEmail: 'rajiv@shipleyit.co.uk',
    contactPhone: '07744 901283',
    address: '10 Briggate, Shipley BD17 7BT',
    accountManagerId: 'u2',
    isActive: true,
    notes: 'Scottish registered company (SC prefix). Monitor IR35 determinations.',
    aml_status: 'verified',
    aml_risk_level: 'low',
    aml_check_done_at: '2026-07-18',
    aml_next_review_date: '2028-07-18',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'Thirdfort #TF-8129',
    aml_notes: 'No issues.',
    lastContactedAt: '2026-12-03',
    lastContactedById: 'u2',
    chLastSyncedAt: null,
  },
  {
    id: 'c14',
    name: 'Old Mill Antiques (Dormant)',
    entityType: 'Limited Company',
    companyNumber: '06492011',
    incorporationDate: '2008-01-29',
    utr: '30192 48576',
    vatNumber: '—',
    payeRef: '—',
    yearEnd: '31 Dec',
    vatStagger: 'None',
    mtdEnabled: false,
    payrollFrequency: 'None',
    contactName: 'Eleanor Ward',
    contactEmail: 'eleanor@oldmillantiques.co.uk',
    contactPhone: '01274 881092',
    address: '2 Mill Yard, Haworth BD22 8NL',
    accountManagerId: 'u3',
    isActive: false,
    notes: 'Client retired and ceased trading Oct 2026. Archived to preserve filing history.',
    aml_status: 'verified',
    aml_risk_level: 'low',
    aml_check_done_at: '2025-05-01',
    aml_next_review_date: '2027-05-01',
    bio_id_stored: true,
    bio_id_provider_or_ref: 'On file SharePoint',
    aml_notes: 'Disengagement letter signed Nov 2026.',
    lastContactedAt: '2026-11-12',
    lastContactedById: 'u3',
    chLastSyncedAt: null,
  },
];

const makeChecklist = (templateId, completedCount = 0) => {
  const tmpl = DEFAULT_TEMPLATES.find((t) => t.id === templateId) || DEFAULT_TEMPLATES[0];
  return tmpl.checklist.map((title, idx) => ({
    id: `${templateId}-t-${idx}`,
    title,
    done: idx < completedCount,
  }));
};

const INITIAL_JOBS = [
  {
    id: 'j1',
    clientId: 'c1',
    serviceType: 'accounts',
    periodLabel: 'YE 31 Mar 2026 (Extended)',
    chaseDate: '2026-10-01',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-31',
    statutory_deadline: '2027-01-31',
    is_deadline_overridden: true,
    override_reason: 'HMRC/Companies House 1-month extension granted',
    status: 'waiting_on_client',
    assigneeId: 'u1',
    reviewerId: 'u2',
    lastChasedAt: '2026-12-10',
    checklist: makeChecklist('accounts', 3),
    activityLog: [
      { id: 'a1', type: 'status', userId: 'u1', message: 'Status set to Waiting on Client', date: '2026-12-10 09:42' },
      { id: 'a2', type: 'chase', userId: 'u1', message: 'Called John Smith regarding missing van loan agreement & bank statements.', date: '2026-12-10 09:45' },
    ],
  },
  {
    id: 'j2',
    clientId: 'c4',
    serviceType: 'vat',
    periodLabel: 'VAT Nov 2026 (Monthly)',
    chaseDate: '2026-12-01',
    next_follow_up_date: '',
    original_calculated_deadline: '2027-01-07',
    statutory_deadline: '2027-01-07',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'chase_client',
    assigneeId: 'u4',
    reviewerId: 'u2',
    lastChasedAt: null,
    checklist: makeChecklist('vat', 0),
    activityLog: [
      { id: 'a3', type: 'note', userId: 'u4', message: 'Need Square & Shopify settlement CSVs for November.', date: '2026-12-14 11:20' },
    ],
  },
  {
    id: 'j3',
    clientId: 'c5',
    serviceType: 'vat',
    periodLabel: 'VAT Q4 Nov 2026',
    chaseDate: '2026-12-10',
    next_follow_up_date: '',
    original_calculated_deadline: '2027-01-07',
    statutory_deadline: '2027-01-07',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'chase_client',
    assigneeId: 'u3',
    reviewerId: 'u4',
    lastChasedAt: null,
    checklist: makeChecklist('vat', 0),
    activityLog: [
      { id: 'a4', type: 'note', userId: 'u3', message: 'Paper receipts not dropped off yet. Needs urgent phone call.', date: '2026-12-17 15:05' },
    ],
  },
  {
    id: 'j4',
    clientId: 'c7',
    serviceType: 'payroll',
    periodLabel: 'Wk 37 (18 Dec 2026)',
    chaseDate: '2026-12-14',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-18',
    statutory_deadline: '2026-12-18',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'in_review',
    assigneeId: 'u4',
    reviewerId: 'u1',
    lastChasedAt: '2026-12-15',
    checklist: makeChecklist('payroll', 3),
    activityLog: [
      { id: 'a5', type: 'note', userId: 'u4', message: 'Overtime hours checked. Ready for Alex sign-off before FPS.', date: '2026-12-18 09:10' },
    ],
  },
  {
    id: 'j5',
    clientId: 'c6',
    serviceType: 'cs01',
    periodLabel: 'CS01 2026',
    chaseDate: '2026-11-12',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-12',
    statutory_deadline: '2026-12-12',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'waiting_on_client',
    assigneeId: 'u3',
    reviewerId: 'u2',
    lastChasedAt: '2026-12-09',
    checklist: makeChecklist('cs01', 1),
    activityLog: [
      { id: 'a6', type: 'chase', userId: 'u3', message: 'Emailed Sophie to confirm no shareholding changes (OVERDUE).', date: '2026-12-09 14:12' },
    ],
  },
  {
    id: 'j6',
    clientId: 'c8',
    serviceType: 'accounts',
    periodLabel: 'YE 31 Mar 2026',
    chaseDate: '2026-10-01',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-31',
    statutory_deadline: '2026-12-31',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'waiting_approval',
    assigneeId: 'u2',
    reviewerId: 'u1',
    lastChasedAt: '2026-12-12',
    checklist: makeChecklist('accounts', 6),
    activityLog: [],
  },
  {
    id: 'j7',
    clientId: 'c2',
    serviceType: 'accounts',
    periodLabel: 'YE 31 Mar 2026',
    chaseDate: '2026-10-15',
    next_follow_up_date: '',
    original_calculated_deadline: '2027-01-31',
    statutory_deadline: '2027-01-31',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'in_review',
    assigneeId: 'u2',
    reviewerId: 'u1',
    lastChasedAt: null,
    checklist: makeChecklist('accounts', 5),
    activityLog: [],
  },
  {
    id: 'j8',
    clientId: 'c3',
    serviceType: 'mtd',
    periodLabel: 'MTD Q3 (Oct–Jan 2027)',
    chaseDate: '2026-12-18',
    next_follow_up_date: '',
    original_calculated_deadline: '2027-02-05',
    statutory_deadline: '2027-02-05',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'not_started',
    assigneeId: 'u2',
    reviewerId: 'u1',
    lastChasedAt: null,
    checklist: makeChecklist('mtd', 0),
    activityLog: [],
  },
  {
    id: 'j9',
    clientId: 'c5',
    serviceType: 'mtd',
    periodLabel: 'MTD Q3 (Oct–Jan 2027)',
    chaseDate: '2026-12-15',
    next_follow_up_date: '',
    original_calculated_deadline: '2027-02-05',
    statutory_deadline: '2027-02-05',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'chase_client',
    assigneeId: 'u3',
    reviewerId: 'u2',
    lastChasedAt: null,
    checklist: makeChecklist('mtd', 0),
    activityLog: [],
  },
  {
    id: 'j10',
    clientId: 'c1',
    serviceType: 'vat',
    periodLabel: 'VAT Q3 Sep 2026',
    chaseDate: '2026-10-15',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-11-07',
    statutory_deadline: '2026-11-07',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'filed',
    assigneeId: 'u4',
    reviewerId: 'u2',
    lastChasedAt: null,
    checklist: makeChecklist('vat', 6),
    activityLog: [],
  },
  {
    id: 'j11',
    clientId: 'c1',
    serviceType: 'payroll',
    periodLabel: 'Dec 2026 Payroll',
    chaseDate: '2026-12-16',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-24',
    statutory_deadline: '2026-12-24',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'in_progress',
    assigneeId: 'u4',
    reviewerId: 'u2',
    lastChasedAt: null,
    checklist: makeChecklist('payroll', 2),
    activityLog: [],
  },
  {
    id: 'j12',
    clientId: 'c6',
    serviceType: 'accounts',
    periodLabel: 'YE 30 Jun 2026',
    chaseDate: '2026-12-31',
    next_follow_up_date: '',
    original_calculated_deadline: '2027-03-31',
    statutory_deadline: '2027-03-31',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'not_started',
    assigneeId: 'u1',
    reviewerId: 'u2',
    lastChasedAt: null,
    checklist: makeChecklist('accounts', 0),
    activityLog: [],
  },
  {
    id: 'j13',
    clientId: 'c7',
    serviceType: 'cs01',
    periodLabel: 'CS01 2026',
    chaseDate: '2026-12-01',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-30',
    statutory_deadline: '2026-12-30',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'in_review',
    assigneeId: 'u3',
    reviewerId: 'u1',
    lastChasedAt: null,
    checklist: makeChecklist('cs01', 2),
    activityLog: [],
  },
  {
    id: 'j14',
    clientId: 'c4',
    serviceType: 'accounts',
    periodLabel: 'YE 31 Dec 2025',
    chaseDate: '2026-07-01',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-09-30',
    statutory_deadline: '2026-09-30',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'filed',
    assigneeId: 'u2',
    reviewerId: 'u1',
    lastChasedAt: null,
    checklist: makeChecklist('accounts', 7),
    activityLog: [],
  },
  {
    id: 'j15',
    clientId: 'c9',
    serviceType: 'vat',
    periodLabel: 'VAT Q4 Oct 2026',
    chaseDate: '2026-11-15',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-07',
    statutory_deadline: '2026-12-07',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'in_progress',
    assigneeId: 'u4',
    reviewerId: 'u1',
    lastChasedAt: '2026-12-08',
    checklist: makeChecklist('vat', 3),
    activityLog: [],
  },
  {
    id: 'j16',
    clientId: 'c10',
    serviceType: 'payroll',
    periodLabel: 'Wk 37 (18 Dec 2026)',
    chaseDate: '2026-12-15',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-18',
    statutory_deadline: '2026-12-18',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'filed',
    assigneeId: 'u4',
    reviewerId: 'u2',
    lastChasedAt: null,
    checklist: makeChecklist('payroll', 4),
    activityLog: [],
  },
  {
    id: 'j17',
    clientId: 'c11',
    serviceType: 'mtd',
    periodLabel: 'MTD Q3 (Oct–Jan 2027)',
    chaseDate: '2026-12-18',
    next_follow_up_date: '',
    original_calculated_deadline: '2027-02-05',
    statutory_deadline: '2027-02-05',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'chase_client',
    assigneeId: 'u3',
    reviewerId: 'u2',
    lastChasedAt: null,
    checklist: makeChecklist('mtd', 0),
    activityLog: [],
  },
  {
    id: 'j18',
    clientId: 'c12',
    serviceType: 'accounts',
    periodLabel: 'YE 31 Mar 2026',
    chaseDate: '2026-10-01',
    next_follow_up_date: '',
    original_calculated_deadline: '2026-12-31',
    statutory_deadline: '2026-12-31',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'in_progress',
    assigneeId: 'u1',
    reviewerId: 'u2',
    lastChasedAt: '2026-12-11',
    checklist: makeChecklist('accounts', 4),
    activityLog: [],
  },
  {
    id: 'j19',
    clientId: 'c13',
    serviceType: 'accounts',
    periodLabel: 'YE 30 Sep 2026',
    chaseDate: '2027-03-31',
    next_follow_up_date: '',
    original_calculated_deadline: '2027-06-30',
    statutory_deadline: '2027-06-30',
    is_deadline_overridden: false,
    override_reason: '',
    status: 'not_started',
    assigneeId: 'u2',
    reviewerId: 'u1',
    lastChasedAt: null,
    checklist: makeChecklist('accounts', 0),
    activityLog: [],
  },
];

// Helper to compute totals from line items
const calcLineItemsTotals = (items) => {
  let net = 0;
  let vat = 0;
  items.forEach((item) => {
    const qty = Number(item.qty) || 1;
    const unit = Number(item.unitPrice) || 0;
    const lineNet = qty * unit;
    net += lineNet;
    if (item.vatRate === 20) {
      vat += lineNet * 0.2;
    }
  });
  net = Math.round(net * 100) / 100;
  vat = Math.round(vat * 100) / 100;
  return { amount_net: net, vat_amount: vat, amount_gross: Math.round((net + vat) * 100) / 100 };
};

const INITIAL_INVOICES = [
  {
    id: 'inv1',
    invoice_ref: 'INV-2026-0401',
    client_id: 'c1',
    job_id: null,
    description: 'Monthly Accounting & Payroll Retainer — Dec 2026',
    line_items: [
      { id: 'li-1', description: 'Monthly Accounting & Payroll Retainer — Dec 2026', qty: 1, unitPrice: 450, vatRate: 20 },
    ],
    amount_net: 450,
    vat_amount: 90,
    amount_gross: 540,
    amount_paid: 0,
    status: 'overdue',
    date_raised: '2026-11-15',
    due_date: '2026-12-01',
    date_paid: '',
    payment_method: 'direct_debit',
    related_invoice_ref: null,
  },
  {
    id: 'inv2',
    invoice_ref: 'INV-2026-0405',
    client_id: 'c2',
    job_id: 'j7',
    description: 'Annual Accounts & Partnership Return YE 31 Mar 2026',
    line_items: [
      { id: 'li-2', description: 'Annual Accounts & Partnership Return YE 31 Mar 2026', qty: 1, unitPrice: 1200, vatRate: 20 },
    ],
    amount_net: 1200,
    vat_amount: 240,
    amount_gross: 1440,
    amount_paid: 720,
    status: 'part_paid',
    date_raised: '2026-12-01',
    due_date: '2026-12-31',
    date_paid: '2026-12-10',
    payment_method: 'bacs',
    related_invoice_ref: null,
  },
  {
    id: 'inv3',
    invoice_ref: 'INV-2026-0408',
    client_id: 'c3',
    job_id: null,
    description: 'MTD Quarterly & Bookkeeping Retainer — Dec 2026',
    line_items: [
      { id: 'li-3', description: 'MTD Quarterly & Bookkeeping Retainer — Dec 2026', qty: 1, unitPrice: 180, vatRate: 20 },
    ],
    amount_net: 180,
    vat_amount: 36,
    amount_gross: 216,
    amount_paid: 216,
    status: 'paid',
    date_raised: '2026-12-01',
    due_date: '2026-12-15',
    date_paid: '2026-12-12',
    payment_method: 'standing_order',
    related_invoice_ref: null,
  },
  {
    id: 'inv4',
    invoice_ref: 'INV-2026-0411',
    client_id: 'c6',
    job_id: null,
    description: 'Xero Advisory & Management Accounts — Q4 2026',
    line_items: [
      { id: 'li-4', description: 'Xero Advisory & Management Accounts — Q4 2026', qty: 1, unitPrice: 600, vatRate: 20 },
      { id: 'li-4b', description: 'Companies House CS01 Filing Fee (Disbursement)', qty: 1, unitPrice: 50, vatRate: 0 },
    ],
    amount_net: 650,
    vat_amount: 120,
    amount_gross: 770,
    amount_paid: 0,
    status: 'raised',
    date_raised: '2026-12-05',
    due_date: '2027-01-04',
    date_paid: '',
    payment_method: 'bacs',
    related_invoice_ref: null,
  },
  {
    id: 'inv5',
    invoice_ref: 'INV-2026-0412',
    client_id: 'c7',
    job_id: 'j4',
    description: 'Weekly Payroll Processing — Dec 2026',
    line_items: [
      { id: 'li-5', description: 'Weekly Payroll Processing — 4 weeks @ £80', qty: 4, unitPrice: 80, vatRate: 20 },
    ],
    amount_net: 320,
    vat_amount: 64,
    amount_gross: 384,
    amount_paid: 384,
    status: 'paid',
    date_raised: '2026-12-02',
    due_date: '2026-12-16',
    date_paid: '2026-12-14',
    payment_method: 'direct_debit',
    related_invoice_ref: null,
  },
  {
    id: 'inv6',
    invoice_ref: 'INV-2026-0414',
    client_id: 'c8',
    job_id: 'j6',
    description: 'Annual Accounts & CT600 YE 31 Mar 2026',
    line_items: [
      { id: 'li-6', description: 'Annual Accounts & CT600 YE 31 Mar 2026', qty: 1, unitPrice: 1500, vatRate: 20 },
    ],
    amount_net: 1500,
    vat_amount: 300,
    amount_gross: 1800,
    amount_paid: 0,
    status: 'draft',
    date_raised: '2026-12-18',
    due_date: '2027-01-01',
    date_paid: '',
    payment_method: 'bacs',
    related_invoice_ref: null,
  },
  {
    id: 'inv7',
    invoice_ref: 'INV-2026-0415',
    client_id: 'c9',
    job_id: null,
    description: 'Quarterly Margin Scheme VAT Review',
    line_items: [
      { id: 'li-7', description: 'Quarterly Margin Scheme VAT Review', qty: 1, unitPrice: 275, vatRate: 20 },
    ],
    amount_net: 275,
    vat_amount: 55,
    amount_gross: 330,
    amount_paid: 0,
    status: 'overdue',
    date_raised: '2026-11-10',
    due_date: '2026-12-05',
    date_paid: '',
    payment_method: 'bacs',
    related_invoice_ref: null,
  },
];

// --- Helpers ---
const formatGBP = (amount) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(Number(amount) || 0);

const getInvoiceOutstanding = (inv) => {
  if (inv.status === 'paid' || inv.status === 'credited' || inv.status === 'credit_note' || inv.status === 'draft') return 0;
  return Math.max(0, Number(inv.amount_gross || 0) - Number(inv.amount_paid || 0));
};

const getInvoiceStatusObj = (id) => INVOICE_STATUSES.find((s) => s.id === id) || INVOICE_STATUSES[0];
const getPaymentMethodLabel = (id) => PAYMENT_METHODS.find((m) => m.id === id)?.label || id;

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
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const [y, m, d] = parts;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[m - 1]} ${String(y).slice(-2)}`;
};

const daysFromToday = (isoDate) => {
  if (!isoDate) return 9999;
  return Math.round((new Date(isoDate) - new Date(TODAY)) / (1000 * 60 * 60 * 24));
};

const isOverdue = (job) => job.status !== 'filed' && job.statutory_deadline < TODAY;
const isDueThisMonth = (job) => job.status !== 'filed' && job.statutory_deadline?.startsWith(TODAY.slice(0, 7));
const isSnoozed = (job) => Boolean(job.next_follow_up_date && job.next_follow_up_date > TODAY);

const isAmlDueOrOverdue = (client) => {
  if (!client.isActive) return false;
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
  const byName = getUserObj(client.lastContactedById).name.split(' ')[0];
  if (diff <= 0) return `Last contacted today by ${byName}`;
  if (diff === 1) return `Last contacted 1d ago by ${byName}`;
  return `Last contacted ${diff}d ago by ${byName}`;
};

// Zero-pad 6/7-digit UK company numbers to 8 chars, preserving prefixes like SC, NI, OC
const normalizeCompanyNumber = (raw) => {
  const cleaned = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!cleaned || cleaned === '—') return '';
  const match = cleaned.match(/^([A-Z]{2})?(\d+)$/);
  if (!match) return cleaned;
  const prefix = match[1] || '';
  const digits = match[2];
  const targetLen = 8 - prefix.length;
  return prefix + digits.padStart(Math.max(0, targetLen), '0');
};

const simulateCompaniesHouseFetch = (rawNumber, fallbackName = 'Example UK Company Ltd') => {
  const normalized = normalizeCompanyNumber(rawNumber);
  // Realistic simulated response mapped to known clients or generated deterministically
  const presets = {
    '09482716': {
      company_name: 'Acme Builders Ltd',
      registered_office_address: '14 Mill Lane, Bradford BD1 2AB',
      date_of_creation: '2015-03-10',
      year_end: '31 Mar',
      accounts_period_label: 'YE 31 Mar 2026',
      accounts_next_due: '2026-12-31',
      cs01_next_made_up_to: '2027-03-10',
      cs01_next_due: '2027-03-24',
    },
    '12847561': {
      company_name: 'Apex Digital Media Ltd',
      registered_office_address: 'Suite 3B, Little Germany, Bradford BD1 5PT',
      date_of_creation: '2020-08-31',
      year_end: '30 Jun',
      accounts_period_label: 'YE 30 Jun 2026',
      accounts_next_due: '2027-03-31',
      cs01_next_made_up_to: '2026-11-28',
      cs01_next_due: '2026-12-12',
    },
    'SC684210': {
      company_name: 'Shipley IT Solutions Ltd',
      registered_office_address: '10 Briggate, Shipley BD17 7BT',
      date_of_creation: '2020-12-14',
      year_end: '30 Sep',
      accounts_period_label: 'YE 30 Sep 2026',
      accounts_next_due: '2027-06-30',
      cs01_next_made_up_to: '2026-12-14',
      cs01_next_due: '2026-12-28',
    },
  };

  if (presets[normalized]) {
    return { company_number: normalized, ...presets[normalized] };
  }

  return {
    company_name: fallbackName,
    company_number: normalized,
    registered_office_address: '42 Market Street, Leeds LS1 6DE',
    date_of_creation: '2021-02-10',
    year_end: '31 Mar',
    accounts_period_label: 'YE 31 Mar 2026',
    accounts_next_due: '2026-12-31',
    cs01_next_made_up_to: '2027-02-10',
    cs01_next_due: '2027-02-24',
  };
};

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
  const [clients, setClients] = useState(INITIAL_CLIENTS);
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
  const [firmSettings, setFirmSettings] = useState(DEFAULT_FIRM_SETTINGS);

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [focusAmlOnClient, setFocusAmlOnClient] = useState(false);

  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [invoiceModalState, setInvoiceModalState] = useState(null); // null | { mode, preset?, invoice? }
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

  const currentUser = getUserObj(currentUserId);
  const selectedJob = jobs.find((j) => j.id === selectedJobId) || null;
  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;
  const activeClientIds = useMemo(() => new Set(clients.filter((c) => c.isActive).map((c) => c.id)), [clients]);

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

  // --- Companies House Fetch & Auto-Create/Update Accounts + CS01 Jobs ---
  const handleSyncCompaniesHouse = (clientId, rawCompanyNumber) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    const ch = simulateCompaniesHouseFetch(rawCompanyNumber || client.companyNumber, client.name);

    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              name: ch.company_name,
              companyNumber: ch.company_number,
              address: ch.registered_office_address,
              incorporationDate: ch.date_of_creation,
              yearEnd: ch.year_end,
              chLastSyncedAt: TODAY,
            }
          : c
      )
    );

    const accountsTmpl = templates.find((t) => t.id === 'accounts') || DEFAULT_TEMPLATES[0];
    const cs01Tmpl = templates.find((t) => t.id === 'cs01') || DEFAULT_TEMPLATES[1];
    let skippedOverrideCount = 0;

    setJobs((prev) => {
      let next = [...prev];

      // 1. Accounts & CT600 Job
      const accIdx = next.findIndex((j) => j.clientId === clientId && j.serviceType === 'accounts' && j.status !== 'filed');
      if (accIdx >= 0) {
        if (next[accIdx].is_deadline_overridden) {
          skippedOverrideCount += 1;
        } else {
          next[accIdx] = {
            ...next[accIdx],
            original_calculated_deadline: ch.accounts_next_due,
            statutory_deadline: ch.accounts_next_due,
            chaseDate: addDaysIso(ch.accounts_next_due, -accountsTmpl.chaseLeadDays),
          };
        }
      } else {
        next.unshift({
          id: `j-ch-acc-${Date.now()}`,
          clientId,
          serviceType: 'accounts',
          periodLabel: ch.accounts_period_label,
          chaseDate: addDaysIso(ch.accounts_next_due, -accountsTmpl.chaseLeadDays),
          next_follow_up_date: '',
          original_calculated_deadline: ch.accounts_next_due,
          statutory_deadline: ch.accounts_next_due,
          is_deadline_overridden: false,
          override_reason: '',
          status: 'not_started',
          assigneeId: client.accountManagerId || currentUserId,
          reviewerId: 'u1',
          lastChasedAt: null,
          checklist: accountsTmpl.checklist.map((title, idx) => ({ id: `acc-ch-${idx}`, title, done: false })),
          activityLog: [
            { id: `act-ch1-${Date.now()}`, type: 'note', userId: currentUserId, message: `Auto-created via Companies House sync (${ch.company_number}).`, date: `${TODAY} 09:00` },
          ],
        });
      }

      // 2. CS01 Job
      const csIdx = next.findIndex((j) => j.clientId === clientId && j.serviceType === 'cs01' && j.status !== 'filed');
      if (csIdx >= 0) {
        if (next[csIdx].is_deadline_overridden) {
          skippedOverrideCount += 1;
        } else {
          next[csIdx] = {
            ...next[csIdx],
            original_calculated_deadline: ch.cs01_next_due,
            statutory_deadline: ch.cs01_next_due,
            chaseDate: addDaysIso(ch.cs01_next_due, -cs01Tmpl.chaseLeadDays),
          };
        }
      } else {
        next.unshift({
          id: `j-ch-cs-${Date.now() + 1}`,
          clientId,
          serviceType: 'cs01',
          periodLabel: `CS01 (Made up to ${formatDateShort(ch.cs01_next_made_up_to)})`,
          chaseDate: addDaysIso(ch.cs01_next_due, -cs01Tmpl.chaseLeadDays),
          next_follow_up_date: '',
          original_calculated_deadline: ch.cs01_next_due,
          statutory_deadline: ch.cs01_next_due,
          is_deadline_overridden: false,
          override_reason: '',
          status: 'not_started',
          assigneeId: client.accountManagerId || currentUserId,
          reviewerId: 'u2',
          lastChasedAt: null,
          checklist: cs01Tmpl.checklist.map((title, idx) => ({ id: `cs-ch-${idx}`, title, done: false })),
          activityLog: [
            { id: `act-ch2-${Date.now()}`, type: 'note', userId: currentUserId, message: `Auto-created CS01 via Companies House sync (${ch.company_number}).`, date: `${TODAY} 09:00` },
          ],
        });
      }

      return next;
    });

    const overrideMsg = skippedOverrideCount > 0 ? ` (${skippedOverrideCount} overridden job preserved)` : '';
    showToast(`Synced ${ch.company_number}: Accounts & CS01 updated${overrideMsg}`);
  };

  // --- Billing Actions with Undo & Credit Notes ---
  const handleMarkInvoicePaid = (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target) return;
    const snapshot = { ...target };
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId ? { ...inv, status: 'paid', amount_paid: inv.amount_gross, date_paid: TODAY } : inv
      )
    );
    showToast(`Marked ${target.invoice_ref} as Paid`, () => {
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleRevertInvoicePayment = (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target) return;
    const snapshot = { ...target };
    const nextStatus = target.due_date && target.due_date < TODAY ? 'overdue' : 'raised';
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId ? { ...inv, status: nextStatus, amount_paid: 0, date_paid: '' } : inv
      )
    );
    showToast(`Reverted ${target.invoice_ref} to ${nextStatus === 'overdue' ? 'Overdue' : 'Raised'}`, () => {
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleIssueCreditNote = (invId) => {
    const target = invoices.find((i) => i.id === invId);
    if (!target || target.status === 'credit_note' || target.status === 'credited') return;
    const snapshot = [...invoices];
    const cnCount = invoices.filter((i) => i.status === 'credit_note').length + 1;
    const cnRef = `CN-2026-${String(cnCount).padStart(4, '0')}`;
    const creditNote = {
      id: `cn-${Date.now()}`,
      invoice_ref: cnRef,
      client_id: target.client_id,
      job_id: target.job_id,
      description: `Credit Note reversing ${target.invoice_ref}`,
      line_items: (target.line_items || [{ id: 'li-cn', description: target.description, qty: 1, unitPrice: target.amount_net, vatRate: 20 }]).map((li, i) => ({
        ...li,
        id: `li-cn-${i}`,
        unitPrice: -Math.abs(Number(li.unitPrice) || 0),
      })),
      amount_net: -Math.abs(Number(target.amount_net) || 0),
      vat_amount: -Math.abs(Number(target.vat_amount) || 0),
      amount_gross: -Math.abs(Number(target.amount_gross) || 0),
      amount_paid: 0,
      status: 'credit_note',
      date_raised: TODAY,
      due_date: TODAY,
      date_paid: '',
      payment_method: target.payment_method,
      related_invoice_ref: target.invoice_ref,
    };

    setInvoices((prev) => [
      creditNote,
      ...prev.map((inv) => (inv.id === invId ? { ...inv, status: 'credited', related_invoice_ref: cnRef } : inv)),
    ]);
    showToast(`Issued ${cnRef} against ${target.invoice_ref}`, () => setInvoices(snapshot));
  };

  const handleLogPartPayment = (invId, amount) => {
    const add = Number(amount);
    if (!add || add <= 0) return;
    const target = invoices.find((i) => i.id === invId);
    if (!target) return;
    const snapshot = { ...target };
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invId) return inv;
        const newPaid = Math.min(inv.amount_gross, Number(inv.amount_paid || 0) + add);
        const isPaid = newPaid >= inv.amount_gross;
        return {
          ...inv,
          amount_paid: newPaid,
          status: isPaid ? 'paid' : 'part_paid',
          date_paid: isPaid ? TODAY : inv.date_paid || TODAY,
        };
      })
    );
    showToast(`Logged payment of ${formatGBP(add)} on ${target.invoice_ref}`, () => {
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? snapshot : inv)));
    });
  };

  const handleSaveInvoice = (data, editingId = null) => {
    if (editingId) {
      setInvoices((prev) => prev.map((inv) => (inv.id === editingId ? { ...inv, ...data } : inv)));
      showToast(`Updated invoice ${data.invoice_ref || ''}`);
    } else {
      const nextNum = 416 + invoices.filter((i) => i.status !== 'credit_note').length;
      const inv = {
        id: `inv-${Date.now()}`,
        invoice_ref: `INV-2026-0${nextNum}`,
        related_invoice_ref: null,
        ...data,
      };
      setInvoices((prev) => [inv, ...prev]);
      showToast(`Created ${inv.invoice_ref} (${formatGBP(inv.amount_gross)})`);
    }
    setInvoiceModalState(null);
  };

  const requestDeleteInvoice = (inv) => {
    setConfirmDelete({
      title: `Delete Draft ${inv.invoice_ref}?`,
      message: `This will permanently delete the draft invoice for ${formatGBP(inv.amount_gross)}.`,
      onConfirm: () => {
        const snapshot = [...invoices];
        setInvoices((prev) => prev.filter((i) => i.id !== inv.id));
        setConfirmDelete(null);
        showToast(`Deleted ${inv.invoice_ref}`, () => setInvoices(snapshot));
      },
    });
  };

  // --- Job Actions with Undo ---
  const updateJob = (jobId, patch) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...patch } : j)));
  };

  const updateClient = (clientId, patch) => {
    setClients((prev) => prev.map((c) => (c.id === clientId ? { ...c, ...patch } : c)));
  };

  const handleStatusChange = (jobId, newStatus) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target || target.status === newStatus) return;
    const snapshot = { ...target };
    const sLabel = getStatusObj(newStatus).label;
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: newStatus,
              activityLog: [
                { id: `act-${Date.now()}`, type: 'status', userId: currentUserId, message: `Changed status to ${sLabel}`, date: `${TODAY} ${nowTime}` },
                ...j.activityLog,
              ],
            }
          : j
      )
    );
    const shouldOfferUndo = newStatus === 'filed' || target.status === 'filed';
    showToast(
      `Status updated to ${sLabel}`,
      shouldOfferUndo ? () => setJobs((prev) => prev.map((j) => (j.id === jobId ? snapshot : j))) : null
    );
  };

  const handleLogChase = (jobId, e) => {
    if (e) e.stopPropagation();
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    const client = clients.find((c) => c.id === job.clientId);
    const jobSnapshot = { ...job };
    const clientSnapshot = client ? { ...client } : null;
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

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
                ...j.activityLog,
              ],
            }
          : j
      )
    );
    if (client) {
      updateClient(client.id, { lastContactedAt: TODAY, lastContactedById: currentUserId });
    }
    showToast(`Chase logged for ${client?.name || 'client'}`, () => {
      setJobs((prev) => prev.map((j) => (j.id === jobId ? jobSnapshot : j)));
      if (clientSnapshot) {
        setClients((prev) => prev.map((c) => (c.id === clientSnapshot.id ? clientSnapshot : c)));
      }
    });
  };

  const handleToggleChecklist = (jobId, taskId) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, checklist: j.checklist.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
          : j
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
                ...j.activityLog,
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

  const handleImportClients = (newRows) => {
    const added = newRows.map((r, idx) => ({
      id: `c-imp-${Date.now()}-${idx}`,
      name: r.company_name,
      entityType: r.entity_type || 'Limited Company',
      companyNumber: r.company_number ? normalizeCompanyNumber(r.company_number) : '—',
      incorporationDate: '',
      utr: r.utr || '—',
      vatNumber: r.vat_number || '—',
      payeRef: r.paye_ref || '—',
      yearEnd: r.year_end || '31 Mar',
      vatStagger: r.vat_stagger || 'None',
      mtdEnabled: String(r.mtd_enabled).toLowerCase() === 'true',
      payrollFrequency: r.payroll_frequency || 'None',
      contactName: r.contact_name || '—',
      contactEmail: r.contact_email || '—',
      contactPhone: r.contact_phone || '—',
      address: r.address || '',
      accountManagerId: currentUserId,
      isActive: true,
      notes: r.notes || '',
      aml_status: !r.aml_check_done_at
        ? 'pending'
        : r.aml_next_review_date && daysFromToday(r.aml_next_review_date) < 0
        ? 'expired'
        : r.aml_next_review_date && daysFromToday(r.aml_next_review_date) <= 30
        ? 'due_soon'
        : 'verified',
      aml_risk_level: r.aml_risk_level || 'low',
      aml_check_done_at: r.aml_check_done_at || '',
      aml_next_review_date: r.aml_next_review_date || '',
      bio_id_stored: String(r.bio_id_stored).toLowerCase() === 'true',
      bio_id_provider_or_ref: r.bio_id_provider_or_ref || '',
      aml_notes: 'Imported via CSV Wizard.',
      lastContactedAt: null,
      lastContactedById: currentUserId,
      chLastSyncedAt: null,
    }));
    setClients((prev) => [...added, ...prev]);
    showToast(`Imported ${added.length} client${added.length === 1 ? '' : 's'}`);
  };

  const handleExportClientsCsv = () => {
    const rows = clients.map((c) => [
      c.name, c.entityType, c.companyNumber === '—' ? '' : c.companyNumber, c.utr === '—' ? '' : c.utr,
      c.vatNumber === '—' ? '' : c.vatNumber, c.payeRef === '—' ? '' : c.payeRef, c.yearEnd, c.vatStagger,
      c.mtdEnabled, c.payrollFrequency, c.contactName, c.contactEmail, c.contactPhone, c.address || '',
      c.aml_risk_level, c.aml_check_done_at, c.aml_next_review_date, c.bio_id_stored, c.bio_id_provider_or_ref,
      c.notes || '',
    ]);
    downloadCsvFile(`practicepulse-clients-${TODAY}.csv`, CSV_HEADERS, rows);
    showToast(`Exported ${clients.length} clients to CSV`);
  };

  const handleExportBillingCsv = (rowsToExport) => {
    const headers = ['invoice_ref', 'client', 'description', 'status', 'net', 'vat', 'gross', 'paid', 'outstanding', 'due_date', 'payment_method', 'related_ref'];
    const rows = rowsToExport.map((inv) => [
      inv.invoice_ref,
      clients.find((c) => c.id === inv.client_id)?.name || '',
      inv.description,
      inv.status,
      inv.amount_net,
      inv.vat_amount,
      inv.amount_gross,
      inv.amount_paid,
      getInvoiceOutstanding(inv),
      inv.due_date,
      getPaymentMethodLabel(inv.payment_method),
      inv.related_invoice_ref || '',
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
      j.chaseDate,
      j.statutory_deadline,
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
    { id: 'clients', label: 'Clients', icon: Users, badge: clients.filter((c) => c.isActive).length },
    { id: 'billing', label: 'Billing & Fees', icon: Receipt, badge: invoices.filter((i) => i.status === 'overdue').length || null },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Print-only CSS for crisp A4 PDF invoices */}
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
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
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
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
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
              4-Person Team • {clients.filter((c) => c.isActive).length} Active Clients
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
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
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                ⌘K
              </kbd>
            </button>
            <button
              onClick={() => setShowNewJobModal(true)}
              className="hidden items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              New Job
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
          {activeNav === 'dashboard' && (
            <DashboardView
              jobs={jobs.filter((j) => activeClientIds.has(j.clientId))}
              clients={clients.filter((c) => c.isActive)}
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
            />
          )}

          {activeNav === 'matrix' && (
            <DeadlineMatrixView
              jobs={jobs}
              clients={clients.filter((c) => c.isActive)}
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
                onOpenNewInvoice={() =>
                  setInvoiceModalState({
                    mode: 'create',
                    preset: { client_id: selectedClient.id, job_id: null, description: `Accountancy Fee — ${selectedClient.name}` },
                  })
                }
                onUpdateClient={(patch, msg) => {
                  updateClient(selectedClient.id, patch);
                  showToast(msg || 'Client record updated');
                }}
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
                setInvoiceModalState({ mode: 'create', preset: { client_id: clients[0]?.id || 'c1', job_id: null, description: '' } })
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

      {/* New Client Modal with Companies House Lookup */}
      {showNewClientModal && (
        <NewClientModal
          onClose={() => setShowNewClientModal(false)}
          onCreate={(clientData, chData) => {
            const newClientId = `c-${Date.now()}`;
            const newClient = {
              id: newClientId,
              isActive: true,
              lastContactedAt: null,
              lastContactedById: currentUserId,
              chLastSyncedAt: chData ? TODAY : null,
              ...clientData,
            };
            setClients((prev) => [newClient, ...prev]);
            if (chData) {
              setTimeout(() => handleSyncCompaniesHouse(newClientId, chData.company_number), 50);
            } else {
              showToast(`Added client ${newClient.name}`);
            }
            setShowNewClientModal(false);
          }}
        />
      )}

      {/* New Job Modal */}
      {showNewJobModal && (
        <NewJobModal
          clients={clients.filter((c) => c.isActive)}
          onClose={() => setShowNewJobModal(false)}
          onCreate={(data) => {
            const job = {
              id: `j-${Date.now()}`,
              ...data,
              next_follow_up_date: '',
              original_calculated_deadline: data.statutory_deadline,
              is_deadline_overridden: false,
              override_reason: '',
              lastChasedAt: null,
              checklist: makeChecklist(data.serviceType, 0),
              activityLog: [{ id: `act-${Date.now()}`, type: 'note', userId: currentUserId, message: 'Job created manually.', date: `${TODAY} 09:00` }],
            };
            setJobs((prev) => [job, ...prev]);
            setShowNewJobModal(false);
            showToast(`Added ${job.periodLabel}`);
          }}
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
// INVOICE PDF / PRINT PREVIEW MODAL (WITH PAID STAMP)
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
        {/* Toolbar */}
        <div className="no-print flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <FileText className="h-4 w-4 text-indigo-600" />
            <span>{isCreditNote ? 'Credit Note' : 'Invoice / Fee Note'} Preview — {invoice.invoice_ref}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" /> Download PDF / Print
            </button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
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
              <div className="mt-1 text-xs text-slate-500 whitespace-pre-line">{firmSettings.address}</div>
              <div className="mt-1 text-xs text-slate-500">
                {firmSettings.email} • {firmSettings.phone}
              </div>
              {firmSettings.vatNumber && (
                <div className="mt-1 text-[11px] font-semibold text-slate-600">VAT No: {firmSettings.vatNumber}</div>
              )}
              {firmSettings.companyReg && (
                <div className="text-[11px] text-slate-500">Company Reg: {firmSettings.companyReg}</div>
              )}
            </div>
            <div className="text-right">
              <div className="text-2xl font-black uppercase tracking-tight text-slate-900">
                {isCreditNote ? 'CREDIT NOTE' : 'INVOICE'}
              </div>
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
              {client?.contactName && <div className="text-slate-600">Attn: {client.contactName}</div>}
              {client?.address && <div className="text-slate-500">{client.address}</div>}
              {client?.contactEmail && <div className="text-slate-500">{client.contactEmail}</div>}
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
                    <td className="py-3 px-2 text-right tabular-nums text-slate-500">{li.vatRate === 20 ? '20%' : '0% / Exempt'}</td>
                    <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-900">{formatGBP(lineNet)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (Net)</span>
                <span>{formatGBP(invoice.amount_net)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>VAT</span>
                <span>{formatGBP(invoice.vat_amount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                <span>Total (Gross)</span>
                <span>{formatGBP(invoice.amount_gross)}</span>
              </div>
              {!isCreditNote && (
                <>
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Amount Paid</span>
                    <span>{formatGBP(invoice.amount_paid)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-black text-indigo-700">
                    <span>Balance Due</span>
                    <span>{formatGBP(balanceDue)}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bank Details (BACS)</div>
              <div className="mt-1 font-semibold text-slate-800">{firmSettings.bankAccountName}</div>
              <div className="tabular-nums text-slate-600">Sort Code: {firmSettings.sortCode} • Account: {firmSettings.accountNumber}</div>
            </div>
            <div className="text-[11px] text-slate-500">
              {firmSettings.footerText}
            </div>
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
          return inv.invoice_ref.toLowerCase().includes(q) || inv.description.toLowerCase().includes(q) || cName.toLowerCase().includes(q);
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
          <button onClick={onClose} className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3 text-xs">
          <div>
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Clients</div>
            {matchedClients.length === 0 ? (
              <div className="px-3 py-2 text-slate-400">No clients match.</div>
            ) : (
              matchedClients.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectClient(c.id)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50"
                >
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
                  <button
                    key={j.id}
                    onClick={() => onSelectJob(j.id)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50"
                  >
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
                  <button
                    key={inv.id}
                    onClick={() => onSelectInvoice(inv)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-indigo-50"
                  >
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
function DashboardView({ jobs, clients, invoices, kpis, currentUser, onSelectJob, onOpenClientAml, onLogChase, onRaiseFee, onJumpToBilling, onJumpToJobs }) {
  const needsChasing = useMemo(
    () =>
      jobs
        .filter((j) => !isSnoozed(j) && (j.status === 'chase_client' || (j.status === 'waiting_on_client' && (isOverdue(j) || daysFromToday(j.statutory_deadline) <= 14))))
        .sort((a, b) => a.statutory_deadline.localeCompare(b.statutory_deadline)),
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
        .sort((a, b) => a.statutory_deadline.localeCompare(b.statutory_deadline)),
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
    { label: 'Due This Month', value: kpis.dueThisMonth, sub: 'Dec 2026 deadlines', icon: Calendar, accent: 'text-indigo-600 bg-indigo-50 border-indigo-200', onClick: () => onJumpToJobs({}) },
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
                <span className={`rounded-lg border p-1 ${card.accent}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className={`mt-2.5 font-bold tracking-tight text-slate-900 tabular-nums ${card.isCurrency ? 'text-xl' : 'text-2xl'}`}>
                {card.value}
              </div>
              <div className="mt-0.5 text-[10px] text-slate-400">{card.sub}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-6">
          {/* Needs Chasing Today */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Needs Chasing Today</h2>
                <p className="text-xs text-slate-500">Snoozed jobs are hidden automatically. Check Last Contacted before calling.</p>
              </div>
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 border border-orange-200 tabular-nums">
                {needsChasing.length}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {needsChasing.length === 0 ? (
                <div className="px-5 py-6 text-center text-xs text-slate-500">Nothing urgently needing a chase right now.</div>
              ) : (
                needsChasing.map((job) => {
                  const client = clients.find((c) => c.id === job.clientId);
                  const overdue = isOverdue(job);
                  return (
                    <div
                      key={job.id}
                      onClick={() => onSelectJob(job.id)}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{client?.name}</span>
                          <ServiceBadge serviceId={job.serviceType} />
                          {job.is_deadline_overridden && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                              Override
                            </span>
                          )}
                          {overdue && <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-700 border border-rose-200">Overdue</span>}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                          <span>{job.periodLabel} • Due <span className={overdue ? 'text-rose-600 font-semibold' : ''}>{formatDateShort(job.statutory_deadline)}</span></span>
                          <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            <Clock className="h-2.5 w-2.5" />
                            {getLastContactedLabel(client)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge statusId={job.status} size="xs" />
                        <button
                          onClick={(e) => onLogChase(job.id, e)}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <PhoneCall className="h-3.5 w-3.5" />
                          Log Chase
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Filed — Not Yet Billed */}
          <div className="rounded-xl border border-emerald-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/70 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <PoundSterling className="h-4 w-4 text-emerald-700" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Filed — Not Yet Billed</h2>
                  <p className="text-[11px] text-slate-500">Completed jobs without a linked invoice</p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 tabular-nums">
                {filedUnbilled.length}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {filedUnbilled.length === 0 ? (
                <div className="px-5 py-4 text-xs text-slate-500">All filed jobs have been billed. Nice work!</div>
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
                      <button
                        onClick={() => onRaiseFee(job)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm"
                      >
                        <Plus className="h-3.5 w-3.5" /> Raise Fee
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Team Workload */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Team Workload (Open Jobs)</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {teamWorkload.map((member) => (
                <button
                  key={member.id}
                  onClick={() => onJumpToJobs({ assignee: member.id })}
                  className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-3 text-left hover:border-indigo-300 hover:bg-white transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Avatar userId={member.id} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900">{member.name.split(' ')[0]}</div>
                      <div className="truncate text-[10px] text-slate-400">{member.role}</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-lg font-bold text-slate-900 tabular-nums">{member.openCount} <span className="text-[11px] font-normal text-slate-500">open</span></span>
                    {member.overdueCount > 0 && (
                      <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                        {member.overdueCount} overdue
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AML Renewals + My Active Jobs */}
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
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-800 tabular-nums">
                {amlRenewals.length}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {amlRenewals.map((c) => {
                const diff = daysFromToday(c.aml_next_review_date);
                return (
                  <button
                    key={c.id}
                    onClick={() => onOpenClientAml(c.id)}
                    className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left hover:bg-orange-50/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900">{c.name}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                        <span className={diff < 0 ? 'font-semibold text-rose-600' : 'text-amber-700'}>
                          Review: {c.aml_next_review_date ? formatDateShort(c.aml_next_review_date) : 'Not set'}
                        </span>
                        {!c.bio_id_stored && (
                          <span className="text-rose-600 font-medium">• No Bio ID</span>
                        )}
                      </div>
                    </div>
                    <AmlBadge statusId={c.aml_status} />
                  </button>
                );
              })}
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
                    <button
                      key={job.id}
                      onClick={() => onSelectJob(job.id)}
                      className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-900">{client?.name}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {getServiceObj(job.serviceType).short} • Due {formatDateShort(job.statutory_deadline)}
                        </div>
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
    </div>
  );
}

// ============================================================
// 2. MASTER DEADLINE MATRIX (STICKY HEADERS + EXPORT CSV)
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
    const open = matches.filter((j) => j.status !== 'filed').sort((a, b) => a.statutory_deadline.localeCompare(b.statutory_deadline));
    return open.length ? open[0] : matches.sort((a, b) => b.statutory_deadline.localeCompare(a.statutory_deadline))[0];
  };

  const visibleColumns = filters.service === 'all' ? columns : columns.filter((c) => c.id === filters.service);

  const filteredClients = clients.filter((c) => {
    if (filters.search && !c.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.assignee !== 'all' && c.accountManagerId !== filters.assignee) return false;
    if (filters.dueMonth !== 'all' || filters.status !== 'all') {
      const clientJobs = jobs.filter((j) => j.clientId === c.id);
      const matchMonth = filters.dueMonth === 'all' || clientJobs.some((j) => j.statutory_deadline.startsWith(filters.dueMonth));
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
            <option value="2026-12">Dec 2026</option>
            <option value="2027-01">Jan 2027</option>
            <option value="2027-02">Feb 2027</option>
            <option value="2027-03">Mar 2027</option>
          </select>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>

        <button
          onClick={() => onExportCsv(filteredClients)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filteredClients.length === 0 ? (
          <EmptyState title="No clients match these filters" description="Try clearing your search or status filters to see all active clients." onClear={clearFilters} />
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
                            className={`inline-flex w-full flex-col items-center justify-center rounded-lg border px-2 py-1.5 transition-all hover:shadow-sm ${
                              overdue ? 'border-rose-300 bg-rose-50/70' : s.badgeClass
                            }`}
                          >
                            <span className={`flex items-center gap-1 font-semibold tabular-nums ${overdue ? 'text-rose-700' : ''}`}>
                              {formatDateShort(job.statutory_deadline)}
                              {job.is_deadline_overridden && (
                                <span className="rounded bg-amber-200/80 px-1 py-0 text-[9px] font-bold text-amber-900">
                                  Override
                                </span>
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
// 3. JOB BOARD (INLINE QUICK STATUS + KANBAN + EXPORT)
// ============================================================
function JobBoardView({ jobs, clients, viewMode, setViewMode, filters, setFilters, onSelectJob, onStatusChange, onExportCsv, onOpenNewJob }) {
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
    return list.sort((a, b) => (sortBy === 'chase' ? a.chaseDate.localeCompare(b.chaseDate) : a.statutory_deadline.localeCompare(b.statutory_deadline)));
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
          <button onClick={onOpenNewJob} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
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
          <EmptyState title="No jobs match your filters" description="Adjust your search, service, status, or staff filter to see jobs." onClear={clearFilters} />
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
                          {client?.name}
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
                          {STATUSES.map((s) => (
                            <option key={s.id} value={s.id} className="bg-white text-slate-800">{s.label}</option>
                          ))}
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
                          <span>{getUserObj(job.assigneeId).name.split(' ')[0]}</span>
                        </div>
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
                          <span className="text-xs font-semibold text-slate-900">{client?.name}</span>
                          <ServiceBadge serviceId={job.serviceType} />
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">{job.periodLabel}</div>
                        <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums">
                          <span className={`flex items-center gap-1 ${isOverdue(job) ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>
                            Due {formatDateShort(job.statutory_deadline)}
                            {job.is_deadline_overridden && (
                              <span className="rounded bg-amber-100 px-1 text-[9px] font-bold text-amber-800">Override</span>
                            )}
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
// 4. CLIENTS DIRECTORY & DETAIL (WITH COMPANIES HOUSE FETCH)
// ============================================================
function ClientsDirectoryView({ clients, jobs, invoices, search, setSearch, entityFilter, setEntityFilter, showArchived, setShowArchived, onSelectClient, onOpenCsvWizard, onExportCsv, onOpenNewClient }) {
  const filtered = clients.filter((c) => {
    if (!showArchived && !c.isActive) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.contactName.toLowerCase().includes(search.toLowerCase())) return false;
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
              placeholder="Search client or contact..."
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
            Show archived ({clients.filter((c) => !c.isActive).length})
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
          <EmptyState title="No clients found" description="Try clearing your search or enabling archived clients." onClear={clearFilters} />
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
                    <tr key={client.id} onClick={() => onSelectClient(client.id)} className={`cursor-pointer hover:bg-slate-50 ${!client.isActive ? 'opacity-60 bg-slate-50/50' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          {client.name}
                          {!client.isActive && <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">Archived</span>}
                        </div>
                        <div className="text-[11px] text-slate-500">{client.contactName} • YE {client.yearEnd}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-slate-600 mb-1">{client.entityType}</div>
                        <div className="flex flex-wrap gap-1">
                          {client.vatStagger !== 'None' && <span className="rounded bg-violet-50 border border-violet-200 px-1.5 py-0.2 text-[9px] font-semibold text-violet-700">VAT</span>}
                          {client.mtdEnabled && <span className="rounded bg-teal-50 border border-teal-200 px-1.5 py-0.2 text-[9px] font-semibold text-teal-700">MTD</span>}
                          {client.payrollFrequency !== 'None' && <span className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.2 text-[9px] font-semibold text-rose-700">Payroll</span>}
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
  onOpenNewInvoice,
  onUpdateClient,
}) {
  const amlRef = useRef(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [noteDraft, setNoteDraft] = useState(client.notes || '');
  const [editingNote, setEditingNote] = useState(false);
  const [isSyncingCh, setIsSyncingCh] = useState(false);

  const totalRaised = invoices
    .filter((i) => i.status !== 'draft' && i.status !== 'credited')
    .reduce((s, i) => s + Number(i.amount_gross || 0), 0);
  const totalPaid = invoices.reduce((s, i) => s + Number(i.amount_paid || 0), 0);
  const totalOutstanding = invoices
    .filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.status !== 'credit_note')
    .reduce((s, i) => s + getInvoiceOutstanding(i), 0);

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
    if (focusAml && amlRef.current) {
      amlRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [client.id, focusAml]);

  const handleChClick = () => {
    setIsSyncingCh(true);
    setTimeout(() => {
      onSyncCompaniesHouse(client.companyNumber);
      setIsSyncingCh(false);
    }, 350);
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
      <button onClick={onBack} className="text-xs font-semibold text-indigo-600 hover:underline">
        ← Back to Clients Directory
      </button>

      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{client.name}</h2>
              <AmlBadge statusId={client.aml_status} />
              {!client.isActive && (
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">Archived / Inactive</span>
              )}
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
              <button
                onClick={handleChClick}
                disabled={isSyncingCh}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncingCh ? 'animate-spin' : ''}`} />
                {isSyncingCh ? 'Fetching...' : 'Fetch from Companies House'}
              </button>
            )}
            <button
              onClick={() => setEditingDetails(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Edit3 className="h-3.5 w-3.5" /> Edit Details
            </button>
            <button
              onClick={() => onUpdateClient({ isActive: !client.isActive }, client.isActive ? 'Client archived' : 'Client reactivated')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                client.isActive ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50' : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              <Archive className="h-3.5 w-3.5" /> {client.isActive ? 'Archive' : 'Reactivate'}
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
      <div
        ref={amlRef}
        className={`rounded-xl border-2 bg-white p-5 shadow-sm transition-all ${
          focusAml ? 'border-orange-400 ring-4 ring-orange-100' : 'border-indigo-200'
        }`}
      >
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
          <button
            onClick={() => onUpdateClient(amlForm, 'AML record saved')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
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

      {/* CLIENT BILLING & FEES PANEL */}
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
          <div>
            <div className="text-[11px] font-medium text-slate-500">Total Raised (Net of CN)</div>
            <div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">{formatGBP(totalRaised)}</div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Total Paid</div>
            <div className="mt-0.5 text-base font-bold text-emerald-700 tabular-nums">{formatGBP(totalPaid)}</div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">Outstanding</div>
            <div className={`mt-0.5 text-base font-bold tabular-nums ${totalOutstanding > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
              {formatGBP(totalOutstanding)}
            </div>
          </div>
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
                    <td className={`px-3 py-3 text-right tabular-nums font-semibold ${getInvoiceOutstanding(inv) > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                      {formatGBP(getInvoiceOutstanding(inv))}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => onPreviewInvoice(inv)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
                          View / PDF
                        </button>
                        {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid') && (
                          <button onClick={() => onMarkInvoicePaid(inv.id)} className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100">
                            Mark Paid
                          </button>
                        )}
                        {(inv.status === 'paid' || inv.status === 'part_paid') && (
                          <button onClick={() => onRevertInvoicePayment(inv.id)} className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100">
                            Undo Paid
                          </button>
                        )}
                        {(inv.status === 'raised' || inv.status === 'part_paid' || inv.status === 'paid' || inv.status === 'overdue') && (
                          <button onClick={() => onIssueCreditNote(inv.id)} className="rounded-md border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-[11px] font-semibold text-fuchsia-700 hover:bg-fuchsia-100">
                            Credit Note
                          </button>
                        )}
                        {inv.status === 'draft' && (
                          <>
                            <button onClick={() => onEditInvoice(inv)} className="rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-indigo-600" title="Edit draft">
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => onDeleteInvoice(inv)} className="rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-rose-600" title="Delete draft">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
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
    companyNumber: client.companyNumber || '',
    address: client.address || '',
    yearEnd: client.yearEnd,
    vatStagger: client.vatStagger,
    accountManagerId: client.accountManagerId,
    contactName: client.contactName,
    contactEmail: client.contactEmail,
    contactPhone: client.contactPhone,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            ...form,
            companyNumber: form.companyNumber ? normalizeCompanyNumber(form.companyNumber) : '—',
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
            <label className="mb-1 block font-semibold text-slate-600">Company Number</label>
            <input value={form.companyNumber} onChange={(e) => setForm((f) => ({ ...f, companyNumber: e.target.value }))} placeholder="e.g. 09482716 or SC684210" className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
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
            <label className="mb-1 block font-semibold text-slate-600">Account Manager</label>
            <select value={form.accountManagerId} onChange={(e) => setForm((f) => ({ ...f, accountManagerId: e.target.value }))} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              {TEAM_MEMBERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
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
    incorporationDate: '',
    utr: '—',
    vatNumber: '—',
    payeRef: '—',
    yearEnd: '31 Mar',
    vatStagger: 'None',
    mtdEnabled: false,
    payrollFrequency: 'None',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    address: '',
    accountManagerId: 'u1',
    notes: '',
    aml_status: 'pending',
    aml_risk_level: 'low',
    aml_check_done_at: '',
    aml_next_review_date: addDaysIso(TODAY, 14),
    bio_id_stored: false,
    bio_id_provider_or_ref: '',
    aml_notes: '',
  });
  const [chResult, setChResult] = useState(null);

  const handleFetchCh = () => {
    if (!form.companyNumber.trim()) return;
    const ch = simulateCompaniesHouseFetch(form.companyNumber, form.name || 'New UK Limited Company');
    setChResult(ch);
    setForm((f) => ({
      ...f,
      name: ch.company_name,
      companyNumber: ch.company_number,
      address: ch.registered_office_address,
      incorporationDate: ch.date_of_creation,
      yearEnd: ch.year_end,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onCreate(
            { ...form, companyNumber: form.companyNumber ? normalizeCompanyNumber(form.companyNumber) : '—' },
            chResult
          );
        }}
        className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Add New Client</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>

        <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3 space-y-2">
          <div className="font-semibold text-blue-900 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" /> Companies House Quick Lookup
          </div>
          <div className="flex gap-2">
            <input
              placeholder="Enter 6–8 digit Co. No (e.g. 9482716 or SC684210)"
              value={form.companyNumber}
              onChange={(e) => setForm((f) => ({ ...f, companyNumber: e.target.value }))}
              className="flex-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5"
            />
            <button
              type="button"
              onClick={handleFetchCh}
              className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
            >
              Fetch
            </button>
          </div>
          {chResult && (
            <div className="text-[11px] text-blue-800">
              Matched <strong>{chResult.company_name}</strong> ({chResult.company_number}) — Accounts & CS01 jobs will be auto-created on save.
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
// 5. FIRM-WIDE BILLING & FEES VIEW (WITH PDF, CREDIT NOTES, UNDO PAID)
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
    const totalOutstanding = invoices
      .filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.status !== 'credit_note')
      .reduce((s, i) => s + getInvoiceOutstanding(i), 0);
    const overdueTotal = invoices.filter((i) => i.status === 'overdue').reduce((s, i) => s + getInvoiceOutstanding(i), 0);
    const raisedThisMonth = invoices
      .filter((i) => i.status !== 'draft' && i.status !== 'credited' && i.date_raised?.startsWith(thisMonth))
      .reduce((s, i) => s + Number(i.amount_gross || 0), 0);
    const receivedThisMonth = invoices
      .filter((i) => i.date_paid?.startsWith(thisMonth))
      .reduce((s, i) => s + Number(i.amount_paid || 0), 0);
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
          inv.invoice_ref.toLowerCase().includes(q) ||
          inv.description.toLowerCase().includes(q) ||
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
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Outstanding</span>
            <PoundSterling className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{formatGBP(billingKpis.totalOutstanding)}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">Excludes drafts & credited</div>
        </div>
        <button
          onClick={() => setFilters((f) => ({ ...f, overdueOnly: !f.overdueOnly }))}
          className="rounded-xl border border-rose-200 bg-white p-4 text-left shadow-sm hover:border-rose-300"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Overdue Invoices</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-600 tabular-nums">{formatGBP(billingKpis.overdueTotal)}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">Click to filter overdue</div>
        </button>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Raised This Month (Net of CN)</span>
            <Receipt className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{formatGBP(billingKpis.raisedThisMonth)}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">Dec 2026</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Received This Month</span>
            <CreditCard className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">{formatGBP(billingKpis.receivedThisMonth)}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">Dec 2026</div>
        </div>
      </div>

      {/* Filter bar */}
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
          <button onClick={onOpenNewInvoice} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm">
            <Plus className="h-3.5 w-3.5" /> New Invoice / Fee
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState title="No invoices match your filters" description="Try clearing your search or status filter." onClear={clearFilters} />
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
                          <button onClick={() => onSelectClient(inv.client_id)} className="text-indigo-600 hover:underline font-medium">
                            {client?.name}
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500">{inv.description}</div>
                      </td>
                      <td className="px-3 py-3"><InvoiceStatusBadge statusId={inv.status} /></td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        <div className={`font-semibold ${inv.amount_gross < 0 ? 'text-fuchsia-700' : 'text-slate-900'}`}>{formatGBP(inv.amount_gross)}</div>
                        <div className="text-[10px] text-slate-400">
                          {formatGBP(inv.amount_net)} + {formatGBP(inv.vat_amount)} VAT
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-emerald-700 font-medium">{formatGBP(inv.amount_paid)}</td>
                      <td className={`px-3 py-3 text-right tabular-nums font-bold ${outstanding > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                        {formatGBP(outstanding)}
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        <div className="text-slate-700">{formatDateShort(inv.due_date)}</div>
                        <div className="text-[10px] text-slate-400">{getPaymentMethodLabel(inv.payment_method)}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end flex-wrap items-center gap-1.5">
                          <button
                            onClick={() => onPreviewInvoice(inv)}
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            View / PDF
                          </button>
                          {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid') && (
                            <>
                              <button
                                onClick={() => {
                                  setPartPayTarget(inv);
                                  setPartPayAmount(String(outstanding));
                                }}
                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Part Pay
                              </button>
                              <button
                                onClick={() => onMarkPaid(inv.id)}
                                className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                              >
                                Mark Paid
                              </button>
                            </>
                          )}
                          {(inv.status === 'paid' || inv.status === 'part_paid') && (
                            <button
                              onClick={() => onRevertPayment(inv.id)}
                              className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                            >
                              Undo Paid
                            </button>
                          )}
                          {(inv.status === 'raised' || inv.status === 'overdue' || inv.status === 'part_paid' || inv.status === 'paid') && (
                            <button
                              onClick={() => onIssueCreditNote(inv.id)}
                              className="inline-flex items-center gap-1 rounded-md border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-[11px] font-semibold text-fuchsia-700 hover:bg-fuchsia-100"
                            >
                              <MinusCircle className="h-3 w-3" /> Credit Note
                            </button>
                          )}
                          {inv.status === 'draft' && (
                            <>
                              <button onClick={() => onEditInvoice(inv)} className="rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-indigo-600" title="Edit draft">
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button onClick={() => onDeleteInvoice(inv)} className="rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:text-rose-600" title="Delete draft">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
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
            <input
              type="number"
              step="0.01"
              value={partPayAmount}
              onChange={(e) => setPartPayAmount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setPartPayTarget(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600">Cancel</button>
              <button
                onClick={() => {
                  onLogPartPayment(partPayTarget.id, partPayAmount);
                  setPartPayTarget(null);
                }}
                className="rounded-lg bg-emerald-600 px-3.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
              >
                Save Payment
              </button>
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
  const [clientId, setClientId] = useState(isEdit ? invoice.client_id : preset?.client_id || clients[0]?.id || 'c1');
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
            <select value={clientId} onChange={(e) => { setClientId(e.target.value); setJobId(''); }} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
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

        {/* Multi-Line Items */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-bold uppercase tracking-wider text-[11px] text-slate-500">Line Items & Disbursements</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLineItems((prev) => [...prev, { id: `li-cs01-${Date.now()}`, description: 'Companies House CS01 Filing Fee (Disbursement)', qty: 1, unitPrice: 50, vatRate: 0 }])}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                + £50 CS01 Fee (0% VAT)
              </button>
              <button
                type="button"
                onClick={() => setLineItems((prev) => [...prev, { id: `li-${Date.now()}`, description: '', qty: 1, unitPrice: 0, vatRate: 20 }])}
                className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                + Add Line
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {lineItems.map((li) => (
              <div key={li.id} className="grid grid-cols-12 gap-2 items-center rounded-lg border border-slate-200 bg-slate-50 p-2">
                <input
                  required
                  placeholder="Description..."
                  value={li.description}
                  onChange={(e) => updateLine(li.id, { description: e.target.value })}
                  className="col-span-5 rounded border border-slate-200 bg-white px-2.5 py-1.5"
                />
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={li.qty}
                  onChange={(e) => updateLine(li.id, { qty: e.target.value })}
                  className="col-span-1 rounded border border-slate-200 bg-white px-1.5 py-1.5 text-center tabular-nums"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={li.unitPrice}
                  onChange={(e) => updateLine(li.id, { unitPrice: e.target.value })}
                  className="col-span-2 rounded border border-slate-200 bg-white px-2 py-1.5 text-right tabular-nums"
                />
                <select
                  value={li.vatRate}
                  onChange={(e) => updateLine(li.id, { vatRate: Number(e.target.value) })}
                  className="col-span-3 rounded border border-slate-200 bg-white px-2 py-1.5"
                >
                  <option value={20}>20% VAT</option>
                  <option value={0}>0% / Exempt</option>
                </select>
                <button
                  type="button"
                  disabled={lineItems.length <= 1}
                  onClick={() => setLineItems((prev) => prev.filter((item) => item.id !== li.id))}
                  className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30"
                >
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
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
            {isEdit ? 'Save Changes' : 'Save Invoice'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ============================================================
// 6. SETTINGS (TEAM & TEMPLATES, FIRM INVOICE SETTINGS, CSV WIZARD)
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

  const handleCommit = () => {
    const toImport = parsedRows.filter((r) => r.include && r.raw.company_name).map((r) => r.raw);
    onImportClients(toImport);
    setCommittedCount(toImport.length);
    setStep(3);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setTab('general')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'general' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Team & Templates
        </button>
        <button
          onClick={() => setTab('invoice')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'invoice' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          Firm Invoice Settings
        </button>
        <button
          onClick={() => setTab('csv')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'csv' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          CSV Import & Export
        </button>
      </div>

      {tab === 'general' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Team Members (4 Active)</h2>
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
                        showToast('Updated chase lead days');
                      }}
                      className="w-16 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-center font-semibold tabular-nums"
                    />
                    <span className="text-slate-500">days</span>
                  </div>
                </div>
                <ul className="space-y-1 text-xs text-slate-600">
                  {tmpl.checklist.map((s, i) => (
                    <li key={i}>{i + 1}. {s}</li>
                  ))}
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
              <p className="text-slate-500">These details appear automatically on every downloadable PDF invoice and credit note.</p>
            </div>
            <button
              onClick={() => showToast('Firm invoice settings saved')}
              className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
            >
              Save Settings
            </button>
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
              <p className="text-xs text-slate-500">Bulk load clients with AML & Bio ID metadata, preview warnings, and export a backup anytime.</p>
            </div>
            <button onClick={onExportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <Download className="h-3.5 w-3.5" /> Export All Clients ({clients.length})
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            {[
              { n: 1, label: '1. Upload / Paste CSV' },
              { n: 2, label: '2. Validation Preview' },
              { n: 3, label: '3. Complete' },
            ].map((s) => (
              <div
                key={s.n}
                className={`rounded-full px-3 py-1 border ${
                  step === s.n ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : step > s.n ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-400'
                }`}
              >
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
                <button
                  onClick={() => {
                    setCsvText(SAMPLE_CSV);
                    showToast('Loaded 4-row sample CSV (1 duplicate & 2 warnings)');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Load Sample CSV
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                  <Upload className="h-3.5 w-3.5" /> Upload .csv File
                  <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              <textarea
                rows={7}
                placeholder="Paste CSV text here or click 'Load Sample CSV' above..."
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />

              <div className="flex justify-end">
                <button disabled={!csvText.trim()} onClick={handleValidate} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">
                  Next: Validate CSV →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                  <div className="text-xl font-bold text-emerald-700">{parsedRows.filter((r) => r.status === 'ready').length}</div>
                  <div className="font-semibold text-emerald-800">Ready</div>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <div className="text-xl font-bold text-amber-700">{parsedRows.filter((r) => r.status === 'warning').length}</div>
                  <div className="font-semibold text-amber-800">Warnings</div>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
                  <div className="text-xl font-bold text-rose-700">{parsedRows.filter((r) => r.status === 'duplicate').length}</div>
                  <div className="font-semibold text-rose-800">Duplicates</div>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Import?</th>
                      <th className="px-3 py-2.5">Company Name</th>
                      <th className="px-3 py-2.5">Co. No / UTR</th>
                      <th className="px-3 py-2.5">Validation Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedRows.map((row) => (
                      <tr key={row.id}>
                        <td className="px-3 py-2.5">
                          <input
                            type="checkbox"
                            checked={row.include}
                            onChange={() => setParsedRows((prev) => prev.map((p) => (p.id === row.id ? { ...p, include: !p.include } : p)))}
                            className="rounded border-slate-300 text-indigo-600"
                          />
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
                <button onClick={() => setStep(1)} className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                  ← Back
                </button>
                <button onClick={handleCommit} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                  Commit {parsedRows.filter((r) => r.include).length} Clients
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="text-base font-bold text-emerald-900">Import Complete!</h3>
              <p className="text-xs text-emerald-800">
                Successfully added <strong>{committedCount}</strong> clients to the live Clients Directory.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <button onClick={() => { setStep(1); setCsvText(''); }} className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
                  Import Another File
                </button>
                <button onClick={onExportCsv} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                  <Download className="h-3.5 w-3.5" /> Export Backup CSV
                </button>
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
  }, [job.id, job.next_follow_up_date]);

  const overdue = isOverdue(job);
  const doneCount = job.checklist.filter((t) => t.done).length;
  const pct = job.checklist.length ? Math.round((doneCount / job.checklist.length) * 100) : 0;

  const handleCopyChaseSummary = () => {
    const blurb = `Hi ${client?.contactName?.split(' ')[0] || 'there'},\n\nJust a quick reminder regarding your ${getServiceObj(job.serviceType).label} (${job.periodLabel}) for ${client?.name}. The statutory deadline is ${formatDateShort(job.statutory_deadline)}.\n\nCould you please send over the remaining records when you have a moment so we can keep everything on track?\n\nThanks!`;
    try {
      navigator.clipboard.writeText(blurb);
    } catch {
      // ignore sandbox restriction
    }
    showToast('Copied ready-to-send chase summary');
  };

  const applySnooze = (targetDate) => {
    onUpdateJob({ next_follow_up_date: targetDate });
    setSnoozeDate(targetDate);
    showToast(targetDate ? `Snoozed chase until ${formatDateShort(targetDate)}` : 'Cleared snooze');
  };

  const saveOverride = () => {
    onUpdateJob({
      statutory_deadline: overrideDate,
      is_deadline_overridden: true,
      override_reason: overrideReason,
    });
    showToast('Manual deadline override saved');
  };

  const resetOverride = () => {
    onUpdateJob({
      statutory_deadline: job.original_calculated_deadline,
      is_deadline_overridden: false,
      override_reason: '',
    });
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
              {client?.name}
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </button>
            <div className="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
              <Clock className="h-3 w-3" /> {getLastContactedLabel(client)}
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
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
              <button
                onClick={() => onStatusChange('in_review')}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2.5 py-1 font-semibold text-emerald-800 hover:bg-emerald-100"
              >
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
              <span className="flex items-center gap-1.5 font-bold text-slate-700">
                <BellOff className="h-3.5 w-3.5 text-slate-500" /> Snooze Chase Reminder
              </span>
              {job.next_follow_up_date && (
                <button onClick={() => applySnooze('')} className="text-[11px] font-semibold text-rose-600 hover:underline">
                  Clear snooze
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => applySnooze(addDaysIso(TODAY, 7))} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">
                +7 days
              </button>
              <button onClick={() => applySnooze(addDaysIso(TODAY, 14))} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">
                +14 days
              </button>
              <input
                type="date"
                value={snoozeDate}
                onChange={(e) => applySnooze(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px]"
              />
            </div>
          </div>

          <div className={`rounded-xl border p-4 space-y-3 ${job.is_deadline_overridden ? 'border-amber-300 bg-amber-50/50' : 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Statutory Deadline</span>
                  {job.is_deadline_overridden && (
                    <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">Override</span>
                  )}
                </div>
                <div className={`mt-0.5 text-base font-bold tabular-nums ${overdue ? 'text-rose-600' : 'text-slate-900'}`}>
                  {formatDateShort(job.statutory_deadline)}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  Original calculated: {formatDateShort(job.original_calculated_deadline)}
                </div>
              </div>
              <button
                onClick={() => setOverrideOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
              >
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
                    <button onClick={resetOverride} className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-rose-600">
                      <RotateCcw className="h-3 w-3" /> Revert to Original
                    </button>
                  ) : <span />}
                  <button onClick={saveOverride} className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700">
                    Apply Override
                  </button>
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
              <button
                onClick={() => {
                  if (customTaskInput.trim()) {
                    onAddChecklistItem(customTaskInput);
                    setCustomTaskInput('');
                  }
                }}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                + Add
              </button>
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
              <button onClick={() => { onAddNote(noteInput); setNoteInput(''); }} className="rounded-lg bg-slate-900 px-3 py-2 text-white">
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-2">
              {job.activityLog.map((entry) => (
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
              ))}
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
  const [clientId, setClientId] = useState(clients[0]?.id || 'c1');
  const [serviceType, setServiceType] = useState('vat');
  const [periodLabel, setPeriodLabel] = useState('VAT Q1 2027');
  const [chaseDate, setChaseDate] = useState('2027-01-10');
  const [statutoryDeadline, setStatutoryDeadline] = useState('2027-02-07');
  const [assigneeId, setAssigneeId] = useState('u4');
  const [reviewerId, setReviewerId] = useState('u2');

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onCreate({ clientId, serviceType, periodLabel, chaseDate, statutory_deadline: statutoryDeadline, status: 'not_started', assigneeId, reviewerId });
        }}
        className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Create New Job</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>
        <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}
          </select>
          <input value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">Chase Date</label>
            <input type="date" value={chaseDate} onChange={(e) => setChaseDate(e.target.value)} required className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2" />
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
