import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createSeedWorkOrders } from '../data/seedData';
import { loadWorkOrders, saveWorkOrders } from '../storage/workOrdersStorage';
import {
  Lane,
  LogEntry,
  TECHNICIANS,
  Technician,
  TechnicianId,
  WarrantyStatus,
  WorkOrder,
} from '../types/workOrder';

export interface WorkOrderFieldsInput {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deviceMakeModel: string;
  problemDescription: string;
  warrantyStatus: WarrantyStatus;
}

export type CreateWorkOrderInput = WorkOrderFieldsInput;
export type UpdateWorkOrderInput = WorkOrderFieldsInput;

interface WorkOrdersContextValue {
  workOrders: WorkOrder[];
  activeTechId: TechnicianId;
  activeTechnician: Technician;
  loading: boolean;
  setActiveTechId: (id: TechnicianId) => void;
  createWorkOrder: (input: CreateWorkOrderInput) => Promise<WorkOrder>;
  updateWorkOrder: (id: string, input: UpdateWorkOrderInput) => Promise<void>;
  moveWorkOrderLane: (
    id: string,
    nextLane: Lane,
    options?: { markContacted?: boolean }
  ) => Promise<void>;
  assignTechnician: (id: string, techId: TechnicianId | null) => Promise<void>;
  toggleAppleEscalation: (id: string) => Promise<void>;
  addLogEntry: (id: string, note: string) => Promise<void>;
  recordCustomerContact: (id: string) => Promise<void>;
  deleteWorkOrder: (id: string) => Promise<void>;
  resetSeedData: () => Promise<void>;
}

const WorkOrdersContext = createContext<WorkOrdersContextValue | undefined>(undefined);

function withCustomerContactLog(
  order: WorkOrder,
  technician: Technician,
  nowIso: string
): WorkOrder {
  const contactLog: LogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    technicianId: technician.id,
    technicianName: technician.name,
    timestamp: nowIso,
    note: 'Contacted customer',
  };
  return {
    ...order,
    lastContactedAt: nowIso,
    logs: [contactLog, ...order.logs],
  };
}

export function WorkOrdersProvider({ children }: { children: React.ReactNode }) {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const workOrdersRef = useRef<WorkOrder[]>([]);
  const [activeTechId, setActiveTechId] = useState<TechnicianId>('alex');
  const [loading, setLoading] = useState(true);

  const commitWorkOrders = useCallback(async (next: WorkOrder[]) => {
    workOrdersRef.current = next;
    setWorkOrders(next);
    await saveWorkOrders(next);
  }, []);

  const hydrate = useCallback(async () => {
    setLoading(true);
    try {
      const existing = await loadWorkOrders();
      if (existing === null) {
        const seeded = createSeedWorkOrders();
        await commitWorkOrders(seeded);
      } else {
        workOrdersRef.current = existing;
        setWorkOrders(existing);
      }
    } finally {
      setLoading(false);
    }
  }, [commitWorkOrders]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const createWorkOrder = useCallback(
    async (input: CreateWorkOrderInput): Promise<WorkOrder> => {
      const nowIso = new Date().toISOString();
      const newOrder: WorkOrder = {
        id: `wo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        customerEmail: input.customerEmail.trim(),
        deviceMakeModel: input.deviceMakeModel.trim(),
        problemDescription: input.problemDescription.trim(),
        warrantyStatus: input.warrantyStatus,
        lane: 'Ready',
        createdAt: nowIso,
        lastContactedAt: nowIso,
        assignedTechId: null,
        appleEscalated: false,
        logs: [],
      };
      await commitWorkOrders([newOrder, ...workOrdersRef.current]);
      return newOrder;
    },
    [commitWorkOrders]
  );

  const activeTechnician = useMemo(
    () => TECHNICIANS.find((t) => t.id === activeTechId) ?? TECHNICIANS[0],
    [activeTechId]
  );

  const updateWorkOrder = useCallback(
    async (id: string, input: UpdateWorkOrderInput): Promise<void> => {
      const next = workOrdersRef.current.map((order) =>
        order.id === id
          ? {
              ...order,
              customerName: input.customerName.trim(),
              customerPhone: input.customerPhone.trim(),
              customerEmail: input.customerEmail.trim(),
              deviceMakeModel: input.deviceMakeModel.trim(),
              problemDescription: input.problemDescription.trim(),
              warrantyStatus: input.warrantyStatus,
            }
          : order
      );
      await commitWorkOrders(next);
    },
    [commitWorkOrders]
  );

  const moveWorkOrderLane = useCallback(
    async (
      id: string,
      nextLane: Lane,
      options?: { markContacted?: boolean }
    ): Promise<void> => {
      const nowIso = new Date().toISOString();
      const next = workOrdersRef.current.map((order) => {
        if (order.id !== id) return order;
        const nextAssignedTechId =
          nextLane === 'In Progress' && order.assignedTechId === null
            ? activeTechnician.id
            : order.assignedTechId;
        const moved: WorkOrder = {
          ...order,
          lane: nextLane,
          assignedTechId: nextAssignedTechId,
        };
        return options?.markContacted
          ? withCustomerContactLog(moved, activeTechnician, nowIso)
          : moved;
      });
      await commitWorkOrders(next);
    },
    [activeTechnician, commitWorkOrders]
  );

  const assignTechnician = useCallback(
    async (id: string, techId: TechnicianId | null): Promise<void> => {
      const next = workOrdersRef.current.map((order) =>
        order.id === id ? { ...order, assignedTechId: techId } : order
      );
      await commitWorkOrders(next);
    },
    [commitWorkOrders]
  );

  const toggleAppleEscalation = useCallback(
    async (id: string): Promise<void> => {
      const next = workOrdersRef.current.map((order) => {
        if (order.id !== id) return order;
        const nextEscalated = !order.appleEscalated;
        return {
          ...order,
          appleEscalated: nextEscalated,
          assignedTechId: nextEscalated ? 'morgan' : order.assignedTechId,
        };
      });
      await commitWorkOrders(next);
    },
    [commitWorkOrders]
  );

  const recordCustomerContact = useCallback(
    async (id: string): Promise<void> => {
      const nowIso = new Date().toISOString();
      const next = workOrdersRef.current.map((order) =>
        order.id === id
          ? withCustomerContactLog(order, activeTechnician, nowIso)
          : order
      );
      await commitWorkOrders(next);
    },
    [activeTechnician, commitWorkOrders]
  );

  const addLogEntry = useCallback(
    async (id: string, note: string): Promise<void> => {
      const trimmed = note.trim();
      if (trimmed === '') {
        return;
      }
      const entry: LogEntry = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        technicianId: activeTechnician.id,
        technicianName: activeTechnician.name,
        timestamp: new Date().toISOString(),
        note: trimmed,
      };
      const next = workOrdersRef.current.map((order) =>
        order.id === id ? { ...order, logs: [entry, ...order.logs] } : order
      );
      await commitWorkOrders(next);
    },
    [activeTechnician, commitWorkOrders]
  );

  const deleteWorkOrder = useCallback(
    async (id: string): Promise<void> => {
      const next = workOrdersRef.current.filter((order) => order.id !== id);
      await commitWorkOrders(next);
    },
    [commitWorkOrders]
  );

  const resetSeedData = useCallback(async () => {
    const seeded = createSeedWorkOrders();
    await commitWorkOrders(seeded);
  }, [commitWorkOrders]);

  const value = useMemo<WorkOrdersContextValue>(
    () => ({
      workOrders,
      activeTechId,
      activeTechnician,
      loading,
      setActiveTechId,
      createWorkOrder,
      updateWorkOrder,
      moveWorkOrderLane,
      assignTechnician,
      toggleAppleEscalation,
      addLogEntry,
      recordCustomerContact,
      deleteWorkOrder,
      resetSeedData,
    }),
    [
      workOrders,
      activeTechId,
      activeTechnician,
      loading,
      createWorkOrder,
      updateWorkOrder,
      moveWorkOrderLane,
      assignTechnician,
      toggleAppleEscalation,
      addLogEntry,
      recordCustomerContact,
      deleteWorkOrder,
      resetSeedData,
    ]
  );

  return (
    <WorkOrdersContext.Provider value={value}>{children}</WorkOrdersContext.Provider>
  );
}

export function useWorkOrders(): WorkOrdersContextValue {
  const ctx = useContext(WorkOrdersContext);
  if (!ctx) {
    throw new Error('useWorkOrders must be used within a WorkOrdersProvider');
  }
  return ctx;
}
