import { WorkOrder } from '../types/workOrder';

const HOUR_MS = 60 * 60 * 1000;

export type FollowUpTone = 'green' | 'amber' | 'red' | 'done';

export interface FollowUpBadgeInfo {
  label: string;
  tone: FollowUpTone;
}

/**
 * Returns elapsed hours since `lastContactedAt` relative to `nowMs`.
 */
export function getFollowUpElapsedHours(
  lastContactedAt: string,
  nowMs: number = Date.now()
): number {
  const contactedMs = Date.parse(lastContactedAt);
  if (Number.isNaN(contactedMs)) {
    return 0;
  }
  return Math.max(0, (nowMs - contactedMs) / HOUR_MS);
}

/**
 * True when Follow-up Timer is Amber (24-48h) or Red (>48h).
 */
export function isOverdueFollowUp(
  lastContactedAt: string,
  nowMs: number = Date.now()
): boolean {
  return getFollowUpElapsedHours(lastContactedAt, nowMs) >= 24;
}

/**
 * Formats an ISO timestamp into a concise relative + clock label for Work Log entries.
 */
export function formatLogTimestamp(
  isoTimestamp: string,
  nowMs: number = Date.now()
): string {
  const ts = Date.parse(isoTimestamp);
  if (Number.isNaN(ts)) {
    return isoTimestamp;
  }
  const diffMinutes = Math.max(0, Math.floor((nowMs - ts) / (60 * 1000)));
  let relative: string;
  if (diffMinutes < 1) {
    relative = 'Just now';
  } else if (diffMinutes < 60) {
    relative = `${diffMinutes}m ago`;
  } else {
    const diffHours = Math.floor(diffMinutes / 60);
    relative = `${diffHours}h ago`;
  }
  const clock = new Date(ts).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${relative} · ${clock}`;
}

/**
 * Computes color-coded Follow-up Timer pill text and tone for a Work Order.
 * Hides active timer in Complete (returns neutral "Done") without altering lastContactedAt.
 */
export function getFollowUpBadgeInfo(
  workOrder: WorkOrder,
  nowMs: number = Date.now()
): FollowUpBadgeInfo {
  if (workOrder.lane === 'Complete') {
    return { label: 'Done', tone: 'done' };
  }
  const elapsedHours = getFollowUpElapsedHours(workOrder.lastContactedAt, nowMs);
  const durationLabel =
    elapsedHours < 1
      ? `${Math.floor(elapsedHours * 60)}m`
      : `${Math.floor(elapsedHours)}h`;

  if (elapsedHours < 24) {
    return { label: durationLabel, tone: 'green' };
  }
  if (elapsedHours <= 48) {
    return { label: durationLabel, tone: 'amber' };
  }
  return { label: durationLabel, tone: 'red' };
}
