import {
  Briefcase,
  Compass,
  FileQuestion,
  MessageSquare,
  PlaneTakeoff,
  TicketCheck,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';

export interface ServiceNavItem {
  id: string;
  label: string;
  shortDesc: string;
  path: string;
  icon: LucideIcon;
  featured?: boolean;
}

export const SERVICE_ITEMS: ServiceNavItem[] = [
  {
    id: 'chat',
    label: 'SkyAssist Concierge',
    shortDesc: 'Dedicated conversational desk for policies, routing, and guidance.',
    path: '/chat',
    icon: MessageSquare,
    featured: true,
  },
  {
    id: 'flight-status',
    label: 'Flight Status',
    shortDesc: 'Check departures, arrivals, gates, and live schedules.',
    path: '/flight-status',
    icon: PlaneTakeoff,
  },
  {
    id: 'knowledge',
    label: 'Information Center',
    shortDesc: 'Search baggage, refunds, check-in, meals, loyalty, and lounges.',
    path: '/knowledge',
    icon: FileQuestion,
  },
  {
    id: 'register',
    label: 'Customer Registration',
    shortDesc: 'Create your passenger profile and save seat preferences.',
    path: '/register',
    icon: UserPlus,
  },
  {
    id: 'baggage-calculator',
    label: 'Baggage Calculator',
    shortDesc: 'Estimate excess baggage charges by cabin class and trip type.',
    path: '/baggage-calculator',
    icon: Briefcase,
  },
  {
    id: 'booking',
    label: 'Seat Reservation',
    shortDesc: 'Choose a cabin seat and request confirmation with our manager.',
    path: '/booking',
    icon: TicketCheck,
  },
  {
    id: 'explore',
    label: 'Travel Explorer',
    shortDesc: 'Research destinations and global partner airlines.',
    path: '/explore',
    icon: Compass,
  },
];
