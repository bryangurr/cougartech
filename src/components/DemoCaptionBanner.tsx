import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DEMO_STEPS } from '../data/demoSteps';

interface DemoCaptionBannerProps {
  currentStepIndex: number;
  onChangeStep: (nextIndex: number) => void;
  onResetSeed: () => void;
}

/**
 * Top-pinned, collapsible caption banner for the 8-step silent demo recording.
 */
export function DemoCaptionBanner({
  currentStepIndex,
  onChangeStep,
  onResetSeed,
}: DemoCaptionBannerProps) {
  const [collapsed, setCollapsed] = useState(false);

  const totalSteps = DEMO_STEPS.length;
  const safeIndex = Math.max(0, Math.min(currentStepIndex, totalSteps - 1));
  const activeStep = DEMO_STEPS[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSteps - 1;

  if (collapsed) {
    return (
      <View style={styles.collapsedContainer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setCollapsed(false)}
          style={styles.collapsedExpandBtn}
        >
          <Text style={styles.collapsedText}>
            Demo Banner · Step {activeStep.stepNumber}/{totalSteps}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onResetSeed}
          style={styles.resetButton}
        >
          <Text style={styles.resetButtonText}>Reset</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepBadgeText}>
            Step {activeStep.stepNumber}/{totalSteps}
          </Text>
        </View>
        <View style={styles.controlsRow}>
          <Pressable
            accessibilityRole="button"
            disabled={isFirst}
            onPress={() => onChangeStep(safeIndex - 1)}
            style={[styles.navButton, isFirst && styles.navButtonDisabled]}
          >
            <Text style={[styles.navButtonText, isFirst && styles.navButtonTextDisabled]}>
              Prev
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={isLast}
            onPress={() => onChangeStep(safeIndex + 1)}
            style={[styles.navButton, isLast && styles.navButtonDisabled]}
          >
            <Text style={[styles.navButtonText, isLast && styles.navButtonTextDisabled]}>
              Next
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onResetSeed}
            style={styles.resetButton}
          >
            <Text style={styles.resetButtonText}>Reset</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setCollapsed(true)}
            style={styles.hideButton}
          >
            <Text style={styles.hideButtonText}>Hide</Text>
          </Pressable>
        </View>
      </View>
      <Text style={styles.captionText}>{activeStep.caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#002E5D',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#001D3D',
  },
  collapsedContainer: {
    backgroundColor: '#002E5D',
    paddingHorizontal: 14,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  collapsedExpandBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: '#00478F',
  },
  collapsedText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  stepBadge: {
    backgroundColor: '#0062B8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  stepBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navButton: {
    backgroundColor: '#1E4E79',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  navButtonDisabled: {
    opacity: 0.45,
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  navButtonTextDisabled: {
    color: '#CBD5E1',
  },
  resetButton: {
    backgroundColor: '#B91C1C',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  hideButton: {
    backgroundColor: '#334155',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
  },
  hideButtonText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
  },
  captionText: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
});
