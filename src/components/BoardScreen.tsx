import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LANES, Lane, WorkOrder } from '../types/workOrder';
import { useWorkOrders } from '../context/WorkOrdersContext';
import { WorkOrderCard } from './WorkOrderCard';

export type BoardMode = 'board' | 'followups' | 'apple';

interface BoardScreenProps {
  mode: BoardMode;
  selectedLane: Lane;
  onSelectLane: (lane: Lane) => void;
  onSelectOrder?: (workOrder: WorkOrder) => void;
}

/**
 * Displays the 4-lane Board, the Follow-ups queue (most overdue first),
 * or the Apple Queue depending on the selected bottom navigation tab.
 */
export function BoardScreen({
  mode,
  selectedLane,
  onSelectLane,
  onSelectOrder,
}: BoardScreenProps) {
  const { workOrders, loading } = useWorkOrders();

  const countsByLane = useMemo(() => {
    const counts: Record<Lane, number> = {
      Ready: 0,
      'In Progress': 0,
      'Contact Owner': 0,
      Complete: 0,
    };
    for (const order of workOrders) {
      counts[order.lane] += 1;
    }
    return counts;
  }, [workOrders]);

  const visibleOrders = useMemo(() => {
    if (mode === 'followups') {
      return workOrders
        .filter((order) => order.lane !== 'Complete')
        .sort(
          (a, b) => Date.parse(a.lastContactedAt) - Date.parse(b.lastContactedAt)
        );
    }
    if (mode === 'apple') {
      return workOrders.filter(
        (order) => order.appleEscalated && order.lane !== 'Complete'
      );
    }
    return workOrders.filter((order) => order.lane === selectedLane);
  }, [workOrders, mode, selectedLane]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#002E5D" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {mode === 'board' ? (
        <View style={styles.tabsWrapper}>
          <View style={styles.tabsRow}>
            {LANES.map((lane) => {
              const isActive = lane === selectedLane;
              return (
                <Pressable
                  key={lane}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => onSelectLane(lane)}
                  style={[styles.laneTab, isActive && styles.laneTabActive]}
                >
                  <Text
                    numberOfLines={1}
                    style={[styles.laneTabText, isActive && styles.laneTabTextActive]}
                  >
                    {lane} ({countsByLane[lane]})
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={styles.queueHeader}>
          <Text style={styles.queueTitle}>
            {mode === 'followups'
              ? 'Follow-ups Queue · Most Overdue First'
              : 'Apple Queue · Escalated Active Repairs'}
          </Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.listContent}>
        {visibleOrders.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>
              {mode === 'followups'
                ? 'No active work orders'
                : mode === 'apple'
                  ? 'No pending Apple escalations'
                  : `No work orders in ${selectedLane}`}
            </Text>
            <Text style={styles.emptySubtitle}>
              {mode === 'followups'
                ? 'All active devices are completed or none logged yet.'
                : mode === 'apple'
                  ? 'Toggle Escalate to Apple on any active work order.'
                  : 'Switch tabs or tap + New Order to log a device intake.'}
            </Text>
          </View>
        ) : (
          visibleOrders.map((order) => (
            <WorkOrderCard
              key={order.id}
              workOrder={order}
              showLaneBadge={mode !== 'board'}
              onPress={onSelectOrder}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  queueHeader: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  queueTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#002E5D',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  tabsWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  laneTab: {
    paddingHorizontal: 7,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  laneTabActive: {
    backgroundColor: '#002E5D',
    borderColor: '#002E5D',
  },
  laneTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  laneTabTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    flexGrow: 1,
    padding: 14,
    paddingBottom: 100,
    gap: 10,
  },
  emptyBox: {
    marginTop: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
});
