export interface DemoStep {
  stepNumber: number;
  caption: string;
}

export const DEMO_STEPS: readonly DemoStep[] = [
  {
    stepNumber: 1,
    caption:
      'Tap + New Order, enter Jane Doe (MacBook Pro 14", cracked screen, Under Warranty), and save.',
  },
  {
    stepNumber: 2,
    caption:
      'View Jane Doe in the Ready lane on Board with a green (<24h) follow-up timer.',
  },
  {
    stepNumber: 3,
    caption:
      'Confirm Alex is active on Technician, open Jane Doe on Board, move to In Progress, and add a diagnostic log.',
  },
  {
    stepNumber: 4,
    caption:
      'Switch to Sam on the Technician tab, reopen Jane Doe, read Latest Handoff, and add a shift-handoff log entry.',
  },
  {
    stepNumber: 5,
    caption:
      'Toggle Escalate to Apple (auto-assigns Morgan), switch to Morgan on Technician, and open the Apple Queue tab.',
  },
  {
    stepNumber: 6,
    caption:
      'Open the Follow-ups tab to see Tom Nguyen (72h) and Priya Shah (30h) sorted most-overdue-first.',
  },
  {
    stepNumber: 7,
    caption:
      'Move Jane Doe to Contact Owner, tap Record Contact (0m), then move to Complete.',
  },
  {
    stepNumber: 8,
    caption:
      'Edit a work order field and save, then delete a test/duplicate order and confirm removal.',
  },
];
