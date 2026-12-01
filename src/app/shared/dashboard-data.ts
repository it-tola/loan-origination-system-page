import { Injectable } from '@angular/core';
import {
  AuditEntry, Disbursement, Kpi, KycReview, NavSection, ProductSegment, QueueTab,
  RecentApplication, SelectOption, StatusSlice, UnderwritingItem,
} from '.././models/models';

/**
 * Mock data provider. To wire a backend, inject HttpClient and return Observables
 * (or use httpResource) from these members instead of static values.
 */
@Injectable({ providedIn: 'root' })
export class DashboardData {
  readonly user = { name: 'Sarah Jenkins', initials: 'SJ', branch: 'HQ Branch #001' };
  readonly unreadCount = 3;

  readonly links = {
    dashboard: '../dashboard/Dashboard.html',
    queue: '../loan-applications/AllApplications.html',
    newApp: '../new-application/NewApplicationWizard.html',
    detail: '../loan-application-detail/ApplicationDetail.html',
  };

  readonly nav: NavSection[] = [
    {
      title: 'Loan Management',
      rbac: ['SALE', 'USER', 'SUPERVISOR', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
      items: [
        { label: 'All Applications', icon: 'folder_open', href: '../loan-applications/AllApplications.html', count: 1482, emphasis: true },
        { label: 'New Application', icon: 'add_circle', href: '../new-application/NewApplicationWizard.html', rbac: ['SALE', 'USER', 'ADMIN', 'SUPER_ADMIN'], emphasis: true },
        { label: 'Draft Applications', icon: 'edit_note', href: '../loan-applications/AllApplications.html?status=DRAFT' },
        { label: 'Pending Applications', icon: 'hourglass_top', href: '../loan-applications/AllApplications.html?status=PENDING', count: 184 },
        { label: 'Approved Applications', icon: 'check_circle', href: '../loan-applications/AllApplications.html?status=APPROVED' },
        { label: 'Rejected Applications', icon: 'cancel', href: '../loan-applications/AllApplications.html?status=REJECTED' },
      ],
    },
    {
      title: 'Customers',
      rbac: ['SALE', 'USER', 'SUPERVISOR', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
      items: [
        { label: 'Customer Directory', icon: 'group', href: '#customers-directory' },
        { label: 'KYC Verification', icon: 'verified_user', href: '#kyc-verification', count: 12, badge: 'warning' },
      ],
    },
    {
      title: 'Credit & Underwriting',
      rbac: ['SALE', 'USER', 'SUPERVISOR', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
      items: [
        { label: 'Loan Products', icon: 'inventory_2', href: '#loan-products' },
        { label: 'Credit Assessment', icon: 'analytics', href: '#credit-assessment' },
        { label: 'Underwriting Queue', icon: 'gavel', href: '#underwriting', rbac: ['SUPERVISOR', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'], count: 14, badge: 'secondary' },
        { label: 'Loan Offers', icon: 'contract', href: '#loan-offers' },
        { label: 'Disbursement', icon: 'payments', href: '#disbursement', rbac: ['MANAGER', 'ADMIN', 'SUPER_ADMIN'] },
        { label: 'Documents', icon: 'description', href: '#documents' },
      ],
    },
    {
      title: 'Governance & Ops',
      items: [
        { label: 'Audit Logs', icon: 'policy', href: '#audit-logs', rbac: ['AUDIT', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'] },
        { label: 'System Administration', icon: 'hub', href: '#outbox-monitoring', rbac: ['DBA', 'ADMIN', 'SUPER_ADMIN'] },
        { label: 'Settings', icon: 'settings', href: '#settings', rbac: ['ADMIN', 'SUPER_ADMIN'] },
      ],
    },
  ];

  readonly options = {
    dateRanges: ['Last 30 Days (Nov 2026)', 'Quarter to Date (Q4 2026)', 'Year to Date (2026)'],
    branches: ['All Branches (12)', 'HQ Commercial #001', 'Midtown Retail #004', 'Westside Microfinance #009'],
    products: [
      { value: '', label: 'All Products' },
      { value: 'MORTGAGE', label: 'MORTGAGE — Home Mortgage' },
      { value: 'PERSONAL', label: 'PERSONAL — Personal Loan' },
    ] as SelectOption[],
    statuses: [
      { value: '', label: 'All Statuses' },
      { value: 'UNDERWRITING', label: 'UNDERWRITING' },
      { value: 'KYC_REVIEW', label: 'KYC_REVIEW' },
      { value: 'APPROVED', label: 'APPROVED' },
      { value: 'DISBURSED', label: 'DISBURSED' },
      { value: 'REJECTED', label: 'REJECTED' },
    ] as SelectOption[],
  };

  readonly kpis: Kpi[] = [
    { label: 'Total Loan Applications', icon: 'folder_open', iconClass: 'text-light-secondary', value: '1,482', delta: '+8.4%', deltaClass: 'text-success' },
    { label: 'Pending Applications', icon: 'hourglass_top', iconClass: 'text-warning', value: '184', delta: '26 SLA due', deltaClass: 'text-warning' },
    { label: 'Approved Loans', icon: 'check_circle', iconClass: 'text-success', value: '912', delta: '+11.2%', deltaClass: 'text-success' },
    { label: 'Rejected Applications', icon: 'cancel', iconClass: 'text-danger', value: '164', delta: '11.1% rate', deltaClass: 'text-light-on-surface-variant' },
    { label: 'Total Requested Amount', icon: 'request_quote', iconClass: 'text-light-primary', value: '$142.85M', delta: '+6.1%', deltaClass: 'text-success' },
    { label: 'Total Disbursed Amount', icon: 'payments', iconClass: 'text-success', value: '$98.40M', delta: '+9.7%', deltaClass: 'text-success' },
    { label: 'Approval Rate', icon: 'trending_up', iconClass: 'text-light-secondary', value: '74.2%', delta: '+1.8%', deltaClass: 'text-success' },
    { label: 'Avg. Processing Time', icon: 'schedule', iconClass: 'text-light-primary', value: '3.4 Days', delta: '-0.6d faster', deltaClass: 'text-success' },
  ];

  /* Chart series (mock; back-calculated from the original static SVG). */
  readonly months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  readonly applicationsByMonth = [131, 165, 180, 221, 251, 298];
  readonly disbursedByMonth = [11.0, 13.3, 12.6, 15.6, 17.1, 19.4]; // USD millions
  readonly approvedByMonth = [78, 84, 86, 92, 96, 102];
  readonly rejectedByMonth = [24, 22, 26, 20, 22, 18];

  readonly statusDistribution: StatusSlice[] = [
    { label: 'DISBURSED', pct: 61.5, barClass: 'bg-success' },
    { label: 'UNDERWRITING', pct: 12.4, barClass: 'bg-light-secondary' },
    { label: 'KYC_REVIEW / CREDIT', pct: 9.8, barClass: 'bg-warning' },
    { label: 'OFFER_ISSUED', pct: 5.2, barClass: 'bg-light-primary' },
    { label: 'REJECTED', pct: 11.1, barClass: 'bg-danger' },
  ];

  readonly productMix = {
    total: 1482,
    segments: [
      { label: 'MORTGAGE', pct: 68, amount: '97.1', strokeClass: 'stroke-light-primary', dotClass: 'bg-light-primary' },
      { label: 'PERSONAL', pct: 32, amount: '45.7', strokeClass: 'stroke-light-secondary', dotClass: 'bg-light-secondary' },
    ] as ProductSegment[],
  };

  readonly tabs: QueueTab[] = [
    { id: 'recent-apps', label: 'Recent Applications' },
    { id: 'pending-kyc', label: 'Pending KYC Reviews' },
    { id: 'pending-uw', label: 'Pending Underwriting' },
    { id: 'recent-disb', label: 'Recent Disbursements' },
    { id: 'recent-audit', label: 'Recent Audit Activities' },
  ];

  readonly recentApps: RecentApplication[] = [
    { no: 'LN-2026-00412', customer: 'Elena Vance', cif: 'CIF-882910', product: 'MORTGAGE', amount: 320000, status: 'UNDERWRITING', officer: 'Marcus Chen' },
    { no: 'LN-2026-00411', customer: 'David K. Okafor', cif: 'CIF-774102', product: 'PERSONAL', amount: 28500, status: 'KYC_REVIEW', officer: 'Priya Nair' },
    { no: 'LN-2026-00410', customer: 'Sophia Morales', cif: 'CIF-619044', product: 'MORTGAGE', amount: 485000, status: 'APPROVED', officer: 'Marcus Chen' },
    { no: 'LN-2026-00409', customer: 'Robert Lindqvist', cif: 'CIF-502318', product: 'PERSONAL', amount: 15000, status: 'DISBURSED', officer: 'Hannah Brooks' },
    { no: 'LN-2026-00408', customer: 'Amir Al-Mansoor', cif: 'CIF-449811', product: 'PERSONAL', amount: 42000, status: 'REJECTED', officer: 'Priya Nair' },
  ];

  readonly kyc: KycReview[] = [
    { cif: 'CIF-774102', name: 'David K. Okafor', nationalId: '***-**-9104', status: 'PENDING', submitted: '2026-11-30' },
    { cif: 'CIF-890312', name: 'claire.dubois@meridian.org', nationalId: '***-**-3319', status: 'PENDING', submitted: '2026-11-29' },
  ];

  readonly underwriting: UnderwritingItem[] = [
    { no: 'LN-2026-00412', customer: 'Elena Vance', score: 768, grade: 'A', amount: 320000 },
    { no: 'LN-2026-00405', customer: 'Thomas Gallagher', score: 692, grade: 'B', amount: 195000 },
  ];

  readonly disbursements: Disbursement[] = [
    { ref: 'TXN-992014-ACH', no: 'LN-2026-00409', channel: 'ACH_WIRE', amount: 15000, status: 'POSTED' },
  ];

  readonly audit: AuditEntry[] = [
    { entity: 'loan_applications', action: 'STATUS_TRANSITION (UNDERWRITING)', actor: 'marcus.chen@meridianbank.com', timestamp: '2026-11-30T18:42:10Z' },
  ];
}
