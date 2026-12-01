export type Role =
    | 'SALE' | 'USER' | 'SUPERVISOR' | 'MANAGER' | 'ADMIN' | 'SUPER_ADMIN' | 'AUDIT' | 'DBA';

export interface RoleOption { value: Role; label: string; }

export interface NavItem {
    label: string;
    icon: string;
    href: string;
    rbac?: readonly Role[];
    count?: number;
    badge?: 'warning' | 'secondary';
    emphasis?: boolean;
}

export interface NavSection {
    title: string;
    rbac?: readonly Role[];
    items: NavItem[];
}

export interface Kpi {
    label: string;
    icon: string;
    iconClass: string;
    value: string;
    delta: string;
    deltaClass: string;
}

export interface StatusSlice { label: string; pct: number; barClass: string; }

export interface ProductSegment {
    label: string;
    pct: number;
    /** USD millions, display string */
    amount: string;
    /** Tailwind stroke utility, e.g. 'stroke-light-primary' */
    strokeClass: string;
    dotClass: string;
}

export interface SelectOption { value: string; label: string; }

export interface RecentApplication {
    no: string;
    customer: string;
    cif: string;
    product: 'MORTGAGE' | 'PERSONAL';
    amount: number;
    status: string;
    officer: string;
}

export interface KycReview { cif: string; name: string; nationalId: string; status: string; submitted: string; }
export interface UnderwritingItem { no: string; customer: string; score: number; grade: string; amount: number; }
export interface Disbursement { ref: string; no: string; channel: string; amount: number; status: string; }
export interface AuditEntry { entity: string; action: string; actor: string; timestamp: string; }

export type QueueTabId = 'recent-apps' | 'pending-kyc' | 'pending-uw' | 'recent-disb' | 'recent-audit';
export interface QueueTab { id: QueueTabId; label: string; }