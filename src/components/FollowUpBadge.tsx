import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WorkOrder } from '../types/workOrder';
import { FollowUpTone, getFollowUpBadgeInfo } from '../utils/followUpTimer';

interface FollowUpBadgeProps {
  workOrder: WorkOrder;
}

const TONE_STYLES: Record<
  FollowUpTone,
  { container: object; text: object }
> = {
  green: {
    container: { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' },
    text: { color: '#166534' },
  },
  amber: {
    container: { backgroundColor: '#FEF3C7', borderColor: '#FCD34D' },
    text: { color: '#92400E' },
  },
  red: {
    container: { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' },
    text: { color: '#991B1B' },
  },
  done: {
    container: { backgroundColor: '#F1F5F9', borderColor: '#CBD5E1' },
    text: { color: '#475569' },
  },
};

/**
 * Shared color-coded Follow-up Timer pill (GREEN <24h, AMBER 24-48h, RED >48h, Done in Complete).
 */
export function FollowUpBadge({ workOrder }: FollowUpBadgeProps) {
  const { label, tone } = getFollowUpBadgeInfo(workOrder);
  const toneStyle = TONE_STYLES[tone];

  return (
    <View style={[styles.badge, toneStyle.container]}>
      <Text style={[styles.badgeText, toneStyle.text]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
