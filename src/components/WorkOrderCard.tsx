import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TECHNICIANS, WorkOrder } from '../types/workOrder';
import { FollowUpBadge } from './FollowUpBadge';

interface WorkOrderCardProps {
  workOrder: WorkOrder;
  showLaneBadge?: boolean;
  onPress?: (workOrder: WorkOrder) => void;
}

/**
 * Compact Work Order card rendered inside each Board lane or queue view.
 */
export function WorkOrderCard({
  workOrder,
  showLaneBadge = false,
  onPress,
}: WorkOrderCardProps) {
  const isUnderWarranty = workOrder.warrantyStatus === 'Under Warranty';
  const assignedTech = workOrder.assignedTechId
    ? TECHNICIANS.find((t) => t.id === workOrder.assignedTechId) ?? null
    : null;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress?.(workOrder)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.topRow}>
        <Text testID="card-customer-name" style={styles.customerName} numberOfLines={1}>
          {workOrder.customerName}
        </Text>
        <View
          style={[
            styles.warrantyBadge,
            isUnderWarranty ? styles.warrantyUnder : styles.warrantyOut,
          ]}
        >
          <Text
            style={[
              styles.warrantyText,
              isUnderWarranty ? styles.warrantyTextUnder : styles.warrantyTextOut,
            ]}
          >
            {workOrder.warrantyStatus}
          </Text>
        </View>
      </View>

      <Text style={styles.deviceText} numberOfLines={1}>
        {workOrder.deviceMakeModel}
      </Text>
      <Text style={styles.problemText} numberOfLines={2}>
        {workOrder.problemDescription}
      </Text>
      <View style={styles.footerRow}>
        <FollowUpBadge workOrder={workOrder} />
        {showLaneBadge ? (
          <View style={styles.laneChip}>
            <Text style={styles.laneChipText}>{workOrder.lane}</Text>
          </View>
        ) : null}
        {assignedTech ? (
          <View style={styles.techChip}>
            <Text style={styles.techChipText}>Tech: {assignedTech.name}</Text>
          </View>
        ) : null}
        {workOrder.appleEscalated ? (
          <View style={styles.appleBadge}>
            <Text style={styles.appleBadgeText}>Apple</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  cardPressed: {
    backgroundColor: '#F8FAFC',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  customerName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  warrantyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  warrantyUnder: {
    backgroundColor: '#DCFCE7',
  },
  warrantyOut: {
    backgroundColor: '#F1F5F9',
  },
  warrantyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  warrantyTextUnder: {
    color: '#166534',
  },
  warrantyTextOut: {
    color: '#475569',
  },
  deviceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  problemText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  footerRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  techChip: {
    backgroundColor: '#E0F2FE',
    borderColor: '#BAE6FD',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  techChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0369A1',
  },
  laneChip: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  laneChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  appleBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  appleBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
