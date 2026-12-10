import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TECHNICIANS } from '../types/workOrder';
import { useWorkOrders } from '../context/WorkOrdersContext';

/**
 * Technician tab screen allowing staff to switch the active shift Technician.
 */
export function TechnicianScreen() {
  const { activeTechId, activeTechnician, setActiveTechId, workOrders } =
    useWorkOrders();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>Switch Active Technician</Text>
        <Text style={styles.subtitle}>
          Signed in as {activeTechnician.name} — new Work Log entries and In Progress
          auto-assignments use this Technician.
        </Text>
      </View>

      <View style={styles.list}>
        {TECHNICIANS.map((tech) => {
          const isSelected = tech.id === activeTechId;
          const activeAssignedCount = workOrders.filter(
            (order) => order.assignedTechId === tech.id && order.lane !== 'Complete'
          ).length;

          return (
            <Pressable
              key={tech.id}
              testID={`tech-select-${tech.id}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setActiveTechId(tech.id)}
              style={[styles.techCard, isSelected && styles.techCardActive]}
            >
              <View style={styles.techInfo}>
                <View style={styles.nameRow}>
                  <Text
                    style={[styles.techName, isSelected && styles.techNameActive]}
                  >
                    {tech.name}
                  </Text>
                  {tech.isAppleCertified ? (
                    <View style={styles.certifiedBadge}>
                      <Text style={styles.certifiedBadgeText}>Apple-Certified</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.techMeta}>
                  {activeAssignedCount} active assigned{' '}
                  {activeAssignedCount === 1 ? 'order' : 'orders'}
                </Text>
              </View>

              <View
                style={[
                  styles.statusPill,
                  isSelected ? styles.statusPillActive : styles.statusPillIdle,
                ]}
              >
                <Text
                  style={[
                    styles.statusPillText,
                    isSelected
                      ? styles.statusPillTextActive
                      : styles.statusPillTextIdle,
                  ]}
                >
                  {isSelected ? 'Active' : 'Select'}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 14,
    paddingBottom: 100,
    gap: 12,
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  list: {
    gap: 10,
  },
  techCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  techCardActive: {
    borderColor: '#002E5D',
    backgroundColor: '#EFF6FF',
  },
  techInfo: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  techName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  techNameActive: {
    color: '#002E5D',
  },
  certifiedBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  certifiedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  techMeta: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusPillActive: {
    backgroundColor: '#002E5D',
  },
  statusPillIdle: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusPillTextActive: {
    color: '#FFFFFF',
  },
  statusPillTextIdle: {
    color: '#334155',
  },
});
