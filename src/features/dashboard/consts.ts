import {
  Banknote,
  Bike,
  Car,
  ChartNoAxesColumn,
  Landmark,
  ShieldCheck,
} from 'lucide-react';

export const DASHBOARD_ROUTES = {
  netWorth: '/net-worth',
  survival: '/financial-independence',
  transactions: '/transactions',
  investments: '/investments/portfolio',
  vehicles: '/vehicles',
  sports: '/sports',
} as const;

export const DOMAIN_CARD_CONFIG = {
  netWorth: {
    icon: Landmark,
    colorClass: 'text-violet-500 dark:text-violet-400',
    bgClass: 'bg-violet-500/10 dark:bg-violet-400/10',
    borderHoverClass: 'hover:border-violet-500/50',
    route: DASHBOARD_ROUTES.netWorth,
  },
  survival: {
    icon: ShieldCheck,
    colorClass: 'text-teal-500 dark:text-teal-400',
    bgClass: 'bg-teal-500/10 dark:bg-teal-400/10',
    borderHoverClass: 'hover:border-teal-500/50',
    route: DASHBOARD_ROUTES.survival,
  },
  transactions: {
    icon: Banknote,
    colorClass: 'text-emerald-500 dark:text-emerald-400',
    bgClass: 'bg-emerald-500/10 dark:bg-emerald-400/10',
    borderHoverClass: 'hover:border-emerald-500/50',
    route: DASHBOARD_ROUTES.transactions,
  },
  investments: {
    icon: ChartNoAxesColumn,
    colorClass: 'text-sky-500 dark:text-sky-400',
    bgClass: 'bg-sky-500/10 dark:bg-sky-400/10',
    borderHoverClass: 'hover:border-sky-500/50',
    route: DASHBOARD_ROUTES.investments,
  },
  vehicles: {
    icon: Car,
    colorClass: 'text-amber-500 dark:text-amber-400',
    bgClass: 'bg-amber-500/10 dark:bg-amber-400/10',
    borderHoverClass: 'hover:border-amber-500/50',
    route: DASHBOARD_ROUTES.vehicles,
  },
  sports: {
    icon: Bike,
    colorClass: 'text-indigo-500 dark:text-indigo-400',
    bgClass: 'bg-indigo-500/10 dark:bg-indigo-400/10',
    borderHoverClass: 'hover:border-indigo-500/50',
    route: DASHBOARD_ROUTES.sports,
  },
} as const;
