import { NextRequest, NextResponse } from 'next/server';

function normalizeCompanyNumber(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '');
  // Preserve 2-letter prefixes (e.g., SC, NI, OC) and pad digits to 8 chars total
  const prefixMatch = cleaned.match(/^([A-Z]{2})(\d+)$/);
  if (prefixMatch) {
    return `${prefixMatch[1]}${prefixMatch[2].padStart(6, '0')}`;
  }
  return /^\d+$/.test(cleaned) ? cleaned.padStart(8, '0') : cleaned;
}

const toTitleCase = (s: string) =>
  s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());

const formatOfficerName = (raw: string) => {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.includes(',')) {
    const [last, ...rest] = s.split(',');
    const first = rest.join(' ').trim();
    return `${toTitleCase(first)} ${toTitleCase(last.trim())}`.trim();
  }
  return toTitleCase(s);
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ number: string }> }
) {
  const { number } = await context.params;
  const apiKey = process.env.COMPANIES_HOUSE_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'COMPANIES_HOUSE_API_KEY is not configured' },
      { status: 500 }
    );
  }

  const companyNumber = normalizeCompanyNumber(number);
  const authHeader = `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`;
  const baseUrl = `https://api.company-information.service.gov.uk/company/${encodeURIComponent(companyNumber)}`;
  const fetchOptions: RequestInit = {
    headers: { Authorization: authHeader, Accept: 'application/json' },
    cache: 'no-store',
  };

  // Fetch company profile and officers in parallel
  const [res, officersRes] = await Promise.all([
    fetch(baseUrl, fetchOptions),
    fetch(`${baseUrl}/officers?items_per_page=100`, fetchOptions),
  ]);

  if (res.status === 404) {
    return NextResponse.json(
      { error: `Company ${companyNumber} not found` },
      { status: 404 }
    );
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: 'Companies House API request failed' },
      { status: res.status }
    );
  }

  const data = await res.json();
  const officersData = officersRes.ok ? await officersRes.json() : { items: [] };

  // Keep only active (non-resigned) officers, format names as Firstname Lastname, and capitalise roles
  const officers = (officersData.items || [])
    .filter((o: any) => !o.resigned_on)
    .map((o: any) => ({
      name: formatOfficerName(o.name),
      officer_role: toTitleCase((o.officer_role || 'director').replace(/[-_]+/g, ' ')),
      appointed_on: o.appointed_on || null,
      resigned_on: null,
    }));

  const addr = data.registered_office_address || {};
  const formattedAddress = [
    addr.address_line_1,
    addr.address_line_2,
    addr.locality,
    addr.region,
    addr.postal_code,
  ]
    .filter(Boolean)
    .join(', ');

  return NextResponse.json({
    company_number: data.company_number,
    company_name: data.company_name,
    company_status: data.company_status,
    incorporation_date: data.date_of_creation || null,
    registered_address: formattedAddress,
    year_end_day: data.accounts?.accounting_reference_date?.day
      ? Number(data.accounts.accounting_reference_date.day)
      : null,
    year_end_month: data.accounts?.accounting_reference_date?.month
      ? Number(data.accounts.accounting_reference_date.month)
      : null,
    accounts_next_period_end: data.accounts?.next_accounts?.period_end_on || null,
    accounts_next_due: data.accounts?.next_accounts?.due_on || null,
    accounts_overdue: Boolean(data.accounts?.next_accounts?.overdue),
    cs01_last_made_up_to: data.confirmation_statement?.last_made_up_to || null,
    cs01_next_made_up_to: data.confirmation_statement?.next_made_up_to || null,
    cs01_next_due: data.confirmation_statement?.next_due || null,
    cs01_overdue: Boolean(data.confirmation_statement?.overdue),
    officers,
  });
}
