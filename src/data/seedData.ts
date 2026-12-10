import { WorkOrder } from '../types/workOrder';

const HOUR_MS = 60 * 60 * 1000;

/**
 * Creates deterministic seed Work Orders anchored relative to `nowMs`
 * so Amber (30h) and Red (72h) Follow-up Timers appear immediately.
 */
export function createSeedWorkOrders(nowMs: number = Date.now()): WorkOrder[] {
  const thirtyHoursAgo = new Date(nowMs - 30 * HOUR_MS).toISOString();
  const seventyTwoHoursAgo = new Date(nowMs - 72 * HOUR_MS).toISOString();

  return [
    {
      id: 'seed-priya-shah',
      customerName: 'Priya Shah',
      customerPhone: '(801) 555-0118',
      customerEmail: 'priya.shah@example.com',
      deviceMakeModel: 'HP Pavilion 15',
      problemDescription: 'RAM upgrade to 16 GB',
      warrantyStatus: 'Out of Warranty',
      lane: 'In Progress',
      createdAt: thirtyHoursAgo,
      lastContactedAt: thirtyHoursAgo,
      assignedTechId: 'alex',
      appleEscalated: false,
      logs: [
        {
          id: 'seed-log-priya-1',
          technicianId: 'alex',
          technicianName: 'Alex',
          timestamp: thirtyHoursAgo,
          note: 'Checked current 8 GB stick; ordered 16 GB DDR4 module.',
        },
      ],
    },
    {
      id: 'seed-tom-nguyen',
      customerName: 'Tom Nguyen',
      customerPhone: '(801) 555-0194',
      customerEmail: 'tom.nguyen@example.com',
      deviceMakeModel: 'Dell XPS 13',
      problemDescription: "Windows won't boot",
      warrantyStatus: 'Out of Warranty',
      lane: 'Contact Owner',
      createdAt: seventyTwoHoursAgo,
      lastContactedAt: seventyTwoHoursAgo,
      assignedTechId: 'sam',
      appleEscalated: false,
      logs: [
        {
          id: 'seed-log-tom-1',
          technicianId: 'sam',
          technicianName: 'Sam',
          timestamp: seventyTwoHoursAgo,
          note: 'NVMe SSD failing SMART check; awaiting customer approval for replacement.',
        },
      ],
    },
  ];
}
