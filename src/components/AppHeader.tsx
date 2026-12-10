import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useWorkOrders } from '../context/WorkOrdersContext';

interface AppHeaderProps {
  onNewOrder: () => void;
}

/**
 * Persistent top header showing app title, active Technician badge, and "+ New Order" trigger.
 */
export function AppHeader({ onNewOrder }: AppHeaderProps) {
  const { activeTechnician } = useWorkOrders();

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>Cougar Tech Repair</Text>
        <Text style={styles.activeTechLabel}>
          Active Tech: {activeTechnician.name}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onNewOrder}
        style={styles.newOrderButton}
      >
        <Text style={styles.newOrderText}>+ New Order</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
  },
  activeTechLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0062B8',
    marginTop: 1,
  },
  newOrderButton: {
    backgroundColor: '#0062B8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newOrderText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
