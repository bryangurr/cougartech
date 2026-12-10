import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkOrder } from '../types/workOrder';

export const WORK_ORDERS_STORAGE_KEY = '@cougar_tech/work_orders_v1';

/**
 * Loads persisted Work Orders from AsyncStorage.
 * Returns null if no data has been saved yet (first launch).
 */
export async function loadWorkOrders(): Promise<WorkOrder[] | null> {
  const raw = await AsyncStorage.getItem(WORK_ORDERS_STORAGE_KEY);
  if (raw === null) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as WorkOrder[];
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Saves the complete Work Orders array atomically to AsyncStorage.
 */
export async function saveWorkOrders(workOrders: WorkOrder[]): Promise<void> {
  await AsyncStorage.setItem(WORK_ORDERS_STORAGE_KEY, JSON.stringify(workOrders));
}
