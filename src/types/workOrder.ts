export type TechnicianId = 'alex' | 'sam' | 'morgan';

export interface Technician {
  id: TechnicianId;
  name: string;
  isAppleCertified: boolean;
}

export const TECHNICIANS: readonly Technician[] = [
  { id: 'alex', name: 'Alex', isAppleCertified: false },
  { id: 'sam', name: 'Sam', isAppleCertified: false },
  { id: 'morgan', name: 'Morgan', isAppleCertified: true },
];

export type WarrantyStatus = 'Under Warranty' | 'Out of Warranty';

export type Lane = 'Ready' | 'In Progress' | 'Contact Owner' | 'Complete';

export const LANES: readonly Lane[] = [
  'Ready',
  'In Progress',
  'Contact Owner',
  'Complete',
];

export interface LogEntry {
  id: string;
  technicianId: TechnicianId;
  technicianName: string;
  timestamp: string;
  note: string;
}

export interface WorkOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deviceMakeModel: string;
  problemDescription: string;
  warrantyStatus: WarrantyStatus;
  lane: Lane;
  createdAt: string;
  lastContactedAt: string;
  assignedTechId: TechnicianId | null;
  appleEscalated: boolean;
  logs: LogEntry[];
}
