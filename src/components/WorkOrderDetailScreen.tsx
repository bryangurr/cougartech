import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LANES, Lane, TECHNICIANS, WorkOrder } from '../types/workOrder';
import { useWorkOrders } from '../context/WorkOrdersContext';
import { formatLogTimestamp, isOverdueFollowUp } from '../utils/followUpTimer';
import { FollowUpBadge } from './FollowUpBadge';

interface WorkOrderDetailScreenProps {
  workOrder: WorkOrder;
  onBack: () => void;
}

interface CollapsibleSectionProps {
  title: string;
  testID: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function CollapsibleSection({
  title,
  testID,
  expanded,
  onToggle,
  children,
}: CollapsibleSectionProps) {
  return (
    <View style={styles.sectionCard}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        onPress={onToggle}
        style={styles.sectionToggleRow}
      >
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionChevron}>{expanded ? '▾' : '▸'}</Text>
      </Pressable>
      {expanded ? <View style={styles.sectionBody}>{children}</View> : null}
    </View>
  );
}

/**
 * R3, R4, R5, R6 & Bonus #1/#2/#4: Work Order Detail organized into 3 collapsible sections
 * (Description & Work Log, Status, Customer Info) with pinned Latest Handoff header.
 */
export function WorkOrderDetailScreen({
  workOrder,
  onBack,
}: WorkOrderDetailScreenProps) {
  const {
    activeTechnician,
    updateWorkOrder,
    moveWorkOrderLane,
    assignTechnician,
    toggleAppleEscalation,
    addLogEntry,
    recordCustomerContact,
    deleteWorkOrder,
  } = useWorkOrders();

  const [descriptionOpen, setDescriptionOpen] = useState(true);
  const [statusOpen, setStatusOpen] = useState(true);
  const [customerOpen, setCustomerOpen] = useState(true);

  const [laneMenuOpen, setLaneMenuOpen] = useState(false);
  const [assignMenuOpen, setAssignMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [logNote, setLogNote] = useState('');

  const [customerName, setCustomerName] = useState(workOrder.customerName);
  const [customerPhone, setCustomerPhone] = useState(workOrder.customerPhone);
  const [customerEmail, setCustomerEmail] = useState(workOrder.customerEmail);
  const [deviceMakeModel, setDeviceMakeModel] = useState(workOrder.deviceMakeModel);
  const [problemDescription, setProblemDescription] = useState(
    workOrder.problemDescription
  );
  const [isUnderWarranty, setIsUnderWarranty] = useState(
    workOrder.warrantyStatus === 'Under Warranty'
  );

  useEffect(() => {
    if (!editing) {
      setCustomerName(workOrder.customerName);
      setCustomerPhone(workOrder.customerPhone);
      setCustomerEmail(workOrder.customerEmail);
      setDeviceMakeModel(workOrder.deviceMakeModel);
      setProblemDescription(workOrder.problemDescription);
      setIsUnderWarranty(workOrder.warrantyStatus === 'Under Warranty');
    }
  }, [workOrder, editing]);

  const handleSelectLane = (nextLane: Lane) => {
    setLaneMenuOpen(false);
    if (nextLane === workOrder.lane) {
      return;
    }

    if (
      nextLane === 'Complete' &&
      workOrder.lane !== 'Complete' &&
      isOverdueFollowUp(workOrder.lastContactedAt)
    ) {
      Alert.alert(
        'Overdue Follow-up',
        'This device has not had customer contact in 24+ hours. Record contact before completing?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Complete Without Contact',
            onPress: () => {
              void moveWorkOrderLane(workOrder.id, 'Complete');
            },
          },
          {
            text: 'Mark Contacted & Complete',
            onPress: () => {
              void moveWorkOrderLane(workOrder.id, 'Complete', {
                markContacted: true,
              });
            },
          },
        ]
      );
      return;
    }

    void moveWorkOrderLane(workOrder.id, nextLane);
  };

  const handleStartEdit = () => {
    setEditError(null);
    setDescriptionOpen(true);
    setCustomerOpen(true);
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditError(null);
    setEditing(false);
  };

  const handleSaveEdit = async () => {
    if (
      customerName.trim() === '' ||
      deviceMakeModel.trim() === '' ||
      problemDescription.trim() === ''
    ) {
      setEditError('Customer name, device, and problem description are required.');
      return;
    }
    setEditError(null);
    await updateWorkOrder(workOrder.id, {
      customerName,
      customerPhone,
      customerEmail,
      deviceMakeModel,
      problemDescription,
      warrantyStatus: isUnderWarranty ? 'Under Warranty' : 'Out of Warranty',
    });
    setEditing(false);
  };

  const handleDeletePress = () => {
    Alert.alert('Delete Work Order', 'Delete this work order?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void deleteWorkOrder(workOrder.id).then(() => {
            onBack();
          });
        },
      },
    ]);
  };

  const handleAddNote = async () => {
    if (logNote.trim() === '') return;
    await addLogEntry(workOrder.id, logNote);
    setLogNote('');
  };

  const latestLog = workOrder.logs[0] ?? null;
  const assignedTech = workOrder.assignedTechId
    ? TECHNICIANS.find((t) => t.id === workOrder.assignedTechId) ?? null
    : null;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back to Board</Text>
        </Pressable>

        {editing ? (
          <View style={styles.editActions}>
            <Pressable
              accessibilityRole="button"
              onPress={handleCancelEdit}
              style={styles.cancelBtn}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void handleSaveEdit();
              }}
              style={styles.saveBtn}
            >
              <Text style={styles.saveBtnText}>Save</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={handleStartEdit}
            style={styles.editBtn}
          >
            <Text style={styles.editBtnText}>Edit</Text>
          </Pressable>
        )}
      </View>

      <View testID="latest-handoff-card" style={styles.handoffBanner}>
        <View style={styles.handoffHeaderRow}>
          <Text style={styles.handoffTitle}>Latest Handoff</Text>
          {latestLog ? (
            <View style={styles.handoffMeta}>
              <Text testID="latest-handoff-tech" style={styles.handoffTech}>
                {latestLog.technicianName}
              </Text>
              <Text style={styles.handoffTime}>
                {formatLogTimestamp(latestLog.timestamp)}
              </Text>
            </View>
          ) : null}
        </View>
        {latestLog ? (
          <Text testID="latest-handoff-note" style={styles.handoffNote} numberOfLines={2}>
            {latestLog.note}
          </Text>
        ) : (
          <Text style={styles.handoffEmpty}>
            No shift handoff notes yet. Add a diagnostic note below.
          </Text>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {editError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{editError}</Text>
          </View>
        ) : null}

        {/* Section 1: Description & Work Log */}
        <CollapsibleSection
          title="Description & Work Log"
          testID="section-toggle-description"
          expanded={descriptionOpen}
          onToggle={() => setDescriptionOpen((open) => !open)}
        >
          {editing ? (
            <View style={styles.editForm}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Device Make & Model *</Text>
                <TextInput
                  style={styles.input}
                  value={deviceMakeModel}
                  onChangeText={setDeviceMakeModel}
                />
              </View>
              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.fieldLabel}>Warranty Status</Text>
                  <Text style={styles.warrantyValueText}>
                    {isUnderWarranty ? 'Under Warranty' : 'Out of Warranty'}
                  </Text>
                </View>
                <Switch
                  accessibilityLabel="Edit Warranty Status"
                  value={isUnderWarranty}
                  onValueChange={setIsUnderWarranty}
                  trackColor={{ false: '#CBD5E1', true: '#16A34A' }}
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Problem Description *</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={problemDescription}
                  onChangeText={setProblemDescription}
                  multiline
                  textAlignVertical="top"
                />
              </View>
            </View>
          ) : (
            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Device</Text>
                <Text style={styles.detailValue}>{workOrder.deviceMakeModel}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Warranty</Text>
                <Text style={styles.detailValue}>{workOrder.warrantyStatus}</Text>
              </View>
              <View style={styles.detailBlock}>
                <Text style={styles.detailLabel}>Problem Description</Text>
                <Text style={styles.problemBody}>{workOrder.problemDescription}</Text>
              </View>
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.logHeaderRow}>
            <Text style={styles.subSectionTitle}>
              Work Log ({workOrder.logs.length})
            </Text>
            <Text style={styles.loggingAsText}>
              Logging as {activeTechnician.name}
            </Text>
          </View>

          <View style={styles.logComposer}>
            <TextInput
              style={[styles.input, styles.logInput]}
              value={logNote}
              onChangeText={setLogNote}
              placeholder="Add diagnostic or shift handoff note..."
              multiline
              textAlignVertical="top"
            />
            <Pressable
              accessibilityRole="button"
              disabled={logNote.trim() === ''}
              onPress={() => {
                void handleAddNote();
              }}
              style={[
                styles.addNoteBtn,
                logNote.trim() === '' && styles.addNoteBtnDisabled,
              ]}
            >
              <Text style={styles.addNoteBtnText}>Add Note</Text>
            </Pressable>
          </View>

          {workOrder.logs.length === 0 ? (
            <Text style={styles.emptyLogText}>No work log entries yet.</Text>
          ) : (
            <View style={styles.logList}>
              {workOrder.logs.map((entry) => (
                <View key={entry.id} style={styles.logItem}>
                  <View style={styles.logMetaRow}>
                    <Text style={styles.logTechName}>{entry.technicianName}</Text>
                    <Text style={styles.logTimestamp}>
                      {formatLogTimestamp(entry.timestamp)}
                    </Text>
                  </View>
                  <Text testID="work-log-note" style={styles.logNoteBody}>
                    {entry.note}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </CollapsibleSection>

        {/* Section 2: Status */}
        <CollapsibleSection
          title="Status"
          testID="section-toggle-status"
          expanded={statusOpen}
          onToggle={() => setStatusOpen((open) => !open)}
        >
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Board Lane</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setLaneMenuOpen((open) => !open)}
              style={styles.dropdownTrigger}
            >
              <Text style={styles.dropdownTriggerText}>
                Lane: {workOrder.lane} ▾
              </Text>
            </Pressable>
            {laneMenuOpen ? (
              <View style={styles.dropdownMenu}>
                {LANES.map((lane) => {
                  const isSelected = lane === workOrder.lane;
                  return (
                    <Pressable
                      key={lane}
                      accessibilityRole="button"
                      onPress={() => handleSelectLane(lane)}
                      style={[
                        styles.dropdownOption,
                        isSelected && styles.dropdownOptionActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          isSelected && styles.dropdownOptionTextActive,
                        ]}
                      >
                        {lane}
                      </Text>
                      {isSelected ? <Text style={styles.checkMark}>✓</Text> : null}
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>

          <View style={styles.divider} />

          <View style={styles.followUpHeaderRow}>
            <Text style={styles.fieldLabel}>Follow-up Timer</Text>
            <FollowUpBadge workOrder={workOrder} />
          </View>
          <Text style={styles.lastContactText}>
            Last contacted: {formatLogTimestamp(workOrder.lastContactedAt)}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void recordCustomerContact(workOrder.id);
            }}
            style={styles.recordContactBtn}
          >
            <Text style={styles.recordContactBtnText}>Record Contact</Text>
          </Pressable>

          <View style={styles.divider} />

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Assigned Technician</Text>
            <Pressable
              testID="assign-tech-dropdown"
              accessibilityRole="button"
              onPress={() => setAssignMenuOpen((open) => !open)}
              style={styles.dropdownTrigger}
            >
              <Text style={styles.dropdownTriggerText}>
                Assigned: {assignedTech ? assignedTech.name : 'Unassigned'} ▾
              </Text>
            </Pressable>
            {assignMenuOpen ? (
              <View style={styles.dropdownMenu}>
                <Pressable
                  testID="assign-tech-none"
                  accessibilityRole="button"
                  onPress={() => {
                    setAssignMenuOpen(false);
                    void assignTechnician(workOrder.id, null);
                  }}
                  style={[
                    styles.dropdownOption,
                    workOrder.assignedTechId === null && styles.dropdownOptionActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      workOrder.assignedTechId === null &&
                        styles.dropdownOptionTextActive,
                    ]}
                  >
                    Unassigned
                  </Text>
                  {workOrder.assignedTechId === null ? (
                    <Text style={styles.checkMark}>✓</Text>
                  ) : null}
                </Pressable>
                {TECHNICIANS.map((tech) => {
                  const isSelected = workOrder.assignedTechId === tech.id;
                  return (
                    <Pressable
                      key={tech.id}
                      testID={`assign-tech-${tech.id}`}
                      accessibilityRole="button"
                      onPress={() => {
                        setAssignMenuOpen(false);
                        void assignTechnician(workOrder.id, tech.id);
                      }}
                      style={[
                        styles.dropdownOption,
                        isSelected && styles.dropdownOptionActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          isSelected && styles.dropdownOptionTextActive,
                        ]}
                      >
                        {tech.name}
                      </Text>
                      {isSelected ? <Text style={styles.checkMark}>✓</Text> : null}
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>

          <View style={styles.appleRow}>
            <View style={styles.appleTextGroup}>
              <Text style={styles.appleTitle}>Escalate to Apple</Text>
              <Text style={styles.appleSubtitle}>
                Routes to Morgan (Apple-certified) & Apple Queue
              </Text>
            </View>
            <Switch
              testID="escalate-apple-switch"
              accessibilityLabel="Escalate to Apple"
              value={workOrder.appleEscalated}
              onValueChange={() => {
                void toggleAppleEscalation(workOrder.id);
              }}
              trackColor={{ false: '#CBD5E1', true: '#1E293B' }}
            />
          </View>
        </CollapsibleSection>

        {/* Section 3: Customer Info */}
        <CollapsibleSection
          title="Customer Info"
          testID="section-toggle-customer"
          expanded={customerOpen}
          onToggle={() => setCustomerOpen((open) => !open)}
        >
          {editing ? (
            <View style={styles.editForm}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Customer Name *</Text>
                <TextInput
                  style={styles.input}
                  value={customerName}
                  onChangeText={setCustomerName}
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Phone</Text>
                <TextInput
                  style={styles.input}
                  value={customerPhone}
                  onChangeText={setCustomerPhone}
                  keyboardType="phone-pad"
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={customerEmail}
                  onChangeText={setCustomerEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>
          ) : (
            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Customer</Text>
                <Text style={styles.detailValue}>{workOrder.customerName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Phone</Text>
                <Text style={styles.detailValue}>
                  {workOrder.customerPhone || 'Not provided'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Email</Text>
                <Text style={styles.detailValue}>
                  {workOrder.customerEmail || 'Not provided'}
                </Text>
              </View>
            </View>
          )}
        </CollapsibleSection>

        <Pressable
          accessibilityRole="button"
          onPress={handleDeletePress}
          style={styles.deleteBtn}
        >
          <Text style={styles.deleteBtnText}>Delete Work Order</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0062B8',
  },
  editActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editBtn: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  cancelBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  saveBtn: {
    backgroundColor: '#002E5D',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 14,
    gap: 12,
    paddingBottom: 100,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#002E5D',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  sectionChevron: {
    fontSize: 16,
    fontWeight: '800',
    color: '#64748B',
  },
  sectionBody: {
    marginTop: 10,
    gap: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 2,
  },
  subSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  dropdownTrigger: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  dropdownTriggerText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#002E5D',
  },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    overflow: 'hidden',
  },
  dropdownOption: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownOptionActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  dropdownOptionTextActive: {
    color: '#002E5D',
    fontWeight: '800',
  },
  checkMark: {
    fontSize: 14,
    fontWeight: '800',
    color: '#002E5D',
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 10,
    borderRadius: 8,
  },
  errorText: {
    color: '#991B1B',
    fontSize: 13,
    fontWeight: '600',
  },
  editForm: {
    gap: 10,
  },
  fieldGroup: {
    gap: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0F172A',
  },
  multilineInput: {
    minHeight: 72,
    paddingTop: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  warrantyValueText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#002E5D',
    marginTop: 2,
  },
  detailsList: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  detailBlock: {
    marginTop: 2,
    gap: 4,
  },
  problemBody: {
    fontSize: 14,
    color: '#0F172A',
    lineHeight: 20,
  },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  deleteBtnText: {
    color: '#B91C1C',
    fontSize: 15,
    fontWeight: '800',
  },
  logHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  loggingAsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0062B8',
  },
  logComposer: {
    gap: 8,
  },
  logInput: {
    minHeight: 64,
    paddingTop: 8,
  },
  addNoteBtn: {
    backgroundColor: '#0062B8',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  addNoteBtnDisabled: {
    opacity: 0.45,
  },
  addNoteBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyLogText: {
    fontSize: 13,
    color: '#64748B',
    fontStyle: 'italic',
  },
  logList: {
    gap: 8,
  },
  logItem: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  logMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logTechName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#002E5D',
  },
  logTimestamp: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  logNoteBody: {
    fontSize: 14,
    color: '#0F172A',
    lineHeight: 19,
  },
  followUpHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastContactText: {
    fontSize: 13,
    color: '#475569',
  },
  recordContactBtn: {
    backgroundColor: '#166534',
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
  },
  recordContactBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  handoffBanner: {
    backgroundColor: '#EFF6FF',
    borderBottomWidth: 1,
    borderBottomColor: '#BFDBFE',
    borderLeftWidth: 4,
    borderLeftColor: '#0062B8',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  handoffHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  handoffTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0062B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  handoffMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  handoffTech: {
    fontSize: 12,
    fontWeight: '800',
    color: '#002E5D',
  },
  handoffTime: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  handoffNote: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 19,
  },
  handoffEmpty: {
    fontSize: 13,
    color: '#475569',
    fontStyle: 'italic',
  },
  appleRow: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  appleTextGroup: {
    flex: 1,
  },
  appleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  appleSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
});
