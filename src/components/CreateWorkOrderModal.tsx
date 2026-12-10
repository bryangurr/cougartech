import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useWorkOrders } from '../context/WorkOrdersContext';

interface CreateWorkOrderModalProps {
  visible: boolean;
  onClose: () => void;
  onCreated: () => void;
}

/**
 * R1: Intake modal creating a new Work Order in the Ready lane.
 */
export function CreateWorkOrderModal({
  visible,
  onClose,
  onCreated,
}: CreateWorkOrderModalProps) {
  const { createWorkOrder } = useWorkOrders();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deviceMakeModel, setDeviceMakeModel] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [isUnderWarranty, setIsUnderWarranty] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setDeviceMakeModel('');
    setProblemDescription('');
    setIsUnderWarranty(false);
    setErrorText(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const commitSave = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await createWorkOrder({
        customerName,
        customerPhone,
        customerEmail,
        deviceMakeModel,
        problemDescription,
        warrantyStatus: isUnderWarranty ? 'Under Warranty' : 'Out of Warranty',
      });
      resetForm();
      onCreated();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSavePress = () => {
    if (
      customerName.trim() === '' ||
      deviceMakeModel.trim() === '' ||
      problemDescription.trim() === ''
    ) {
      setErrorText('Customer name, device, and problem description are required.');
      return;
    }

    setErrorText(null);

    if (customerPhone.trim() === '' && customerEmail.trim() === '') {
      Alert.alert(
        'Missing Contact Info',
        'No phone or email entered. Continue only if customer has already left.',
        [
          { text: 'Go Back', style: 'cancel' },
          {
            text: 'Save Anyway',
            onPress: () => {
              void commitSave();
            },
          },
        ]
      );
      return;
    }

    void commitSave();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalHeader}>
          <Pressable accessibilityRole="button" onPress={handleClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Text style={styles.modalTitle}>New Work Order</Text>
          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            onPress={handleSavePress}
            style={styles.headerSaveBtn}
          >
            <Text style={styles.headerSaveText}>Save Order</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.formScroll}
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
        >
          {errorText ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{errorText}</Text>
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Customer Name *</Text>
            <TextInput
              style={styles.input}
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="e.g. Jane Doe"
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              value={customerPhone}
              onChangeText={setCustomerPhone}
              placeholder="(801) 555-0142"
              keyboardType="phone-pad"
              returnKeyType="next"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={customerEmail}
              onChangeText={setCustomerEmail}
              placeholder="jane.doe@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Device Make & Model *</Text>
            <TextInput
              style={styles.input}
              value={deviceMakeModel}
              onChangeText={setDeviceMakeModel}
              placeholder='e.g. MacBook Pro 14"'
              returnKeyType="next"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Problem Description *</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={problemDescription}
              onChangeText={setProblemDescription}
              placeholder="Describe the issue..."
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.switchCard}>
            <View>
              <Text style={styles.label}>Warranty Status</Text>
              <Text style={styles.warrantyStateText}>
                {isUnderWarranty ? 'Under Warranty' : 'Out of Warranty'}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Under Warranty"
              value={isUnderWarranty}
              onValueChange={setIsUnderWarranty}
              trackColor={{ false: '#CBD5E1', true: '#16A34A' }}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            onPress={handleSavePress}
            style={styles.primarySaveBtn}
          >
            <Text style={styles.primarySaveBtnText}>Save Work Order</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  modalHeader: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSaveBtn: {
    backgroundColor: '#0062B8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  headerSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  formScroll: {
    flex: 1,
  },
  formContent: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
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
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  multilineInput: {
    minHeight: 84,
    paddingTop: 10,
  },
  switchCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  warrantyStateText: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '700',
    color: '#002E5D',
  },
  primarySaveBtn: {
    backgroundColor: '#002E5D',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primarySaveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
