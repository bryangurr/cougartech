import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Host, RNHostView, TabView } from '@expo/ui/swift-ui';
import { tabViewStyle } from '@expo/ui/swift-ui/modifiers';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from './src/components/AppHeader';
import { BoardScreen } from './src/components/BoardScreen';
import { CreateWorkOrderModal } from './src/components/CreateWorkOrderModal';
import { DemoCaptionBanner } from './src/components/DemoCaptionBanner';
import { TechnicianScreen } from './src/components/TechnicianScreen';
import { WorkOrderDetailScreen } from './src/components/WorkOrderDetailScreen';
import { WorkOrdersProvider, useWorkOrders } from './src/context/WorkOrdersContext';
import { Lane } from './src/types/workOrder';

type AppTab = 'board' | 'followups' | 'apple' | 'technician';

const NAV_TABS: readonly {
  id: AppTab;
  label: string;
  systemImage: 'rectangle.grid.1x2.fill' | 'clock.badge.exclamationmark.fill' | 'apple.logo' | 'person.crop.circle.fill';
}[] = [
  { id: 'board', label: 'Board', systemImage: 'rectangle.grid.1x2.fill' },
  {
    id: 'followups',
    label: 'Follow-ups',
    systemImage: 'clock.badge.exclamationmark.fill',
  },
  { id: 'apple', label: 'Apple Queue', systemImage: 'apple.logo' },
  { id: 'technician', label: 'Technician', systemImage: 'person.crop.circle.fill' },
];

function AppShell() {
  const { workOrders, resetSeedData } = useWorkOrders();
  const [demoStepIndex, setDemoStepIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<AppTab>('board');
  const [selectedLane, setSelectedLane] = useState<Lane>('Ready');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [intakeVisible, setIntakeVisible] = useState(false);

  const selectedOrder = useMemo(
    () => workOrders.find((order) => order.id === selectedOrderId) ?? null,
    [workOrders, selectedOrderId]
  );

  const handleResetSeed = useCallback(async () => {
    await resetSeedData();
    setDemoStepIndex(0);
    setActiveTab('board');
    setSelectedLane('Ready');
    setSelectedOrderId(null);
  }, [resetSeedData]);

  const handleOrderCreated = useCallback(() => {
    setIntakeVisible(false);
    setSelectedOrderId(null);
    setActiveTab('board');
    setSelectedLane('Ready');
  }, []);

  const handleSelectTab = useCallback((nextTab: string) => {
    setSelectedOrderId(null);
    setActiveTab(nextTab as AppTab);
  }, []);

  const renderTabContent = (tabId: AppTab) => {
    if (selectedOrder && activeTab === tabId) {
      return (
        <WorkOrderDetailScreen
          workOrder={selectedOrder}
          onBack={() => setSelectedOrderId(null)}
        />
      );
    }
    if (tabId === 'technician') {
      return <TechnicianScreen />;
    }
    return (
      <BoardScreen
        mode={tabId}
        selectedLane={selectedLane}
        onSelectLane={setSelectedLane}
        onSelectOrder={(order) => setSelectedOrderId(order.id)}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <DemoCaptionBanner
        currentStepIndex={demoStepIndex}
        onChangeStep={setDemoStepIndex}
        onResetSeed={() => {
          void handleResetSeed();
        }}
      />
      <AppHeader onNewOrder={() => setIntakeVisible(true)} />
      <Host style={styles.host} seedColor="#002E5D">
        <TabView
          selection={activeTab}
          onSelectionChange={handleSelectTab}
          modifiers={[tabViewStyle({ type: 'automatic' })]}
        >
          {NAV_TABS.map((tab) => (
            <TabView.Tab
              key={tab.id}
              value={tab.id}
              label={tab.label}
              systemImage={tab.systemImage}
            >
              <RNHostView>
                <View style={styles.tabBody}>{renderTabContent(tab.id)}</View>
              </RNHostView>
            </TabView.Tab>
          ))}
        </TabView>
      </Host>
      <CreateWorkOrderModal
        visible={intakeVisible}
        onClose={() => setIntakeVisible(false)}
        onCreated={handleOrderCreated}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <WorkOrdersProvider>
        <AppShell />
      </WorkOrdersProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#002E5D',
  },
  host: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  tabBody: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
});
