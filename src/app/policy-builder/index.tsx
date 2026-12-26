/**
 * Policy Builder Screen
 * Multi-step form for creating policies
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '@/store/appStore';
import { usePolicyStore } from '@/store/policyStore';
import { PolicyAction } from '@/types/policy';

const POLICY_ACTIONS: PolicyAction[] = [
  PolicyAction.ALLOW,
  PolicyAction.BLOCK,
  PolicyAction.ALLOW_ONCE,
  PolicyAction.ALLOW_ON_DEMAND,
];

const STEPS = ['App', 'Permission', 'Action', 'Review'];

export default function PolicyBuilderScreen() {
  const router = useRouter();
  const apps = useAppStore((state) => state.apps);
  const createPolicy = usePolicyStore((state) => state.createPolicy);

  const [step, setStep] = useState(0);
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [selectedPermission, setSelectedPermission] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<PolicyAction | null>(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const getAppPermissions = () => {
    const app = apps.find((a) => a.packageId === selectedApp);
    return app?.permissions || [];
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const handleCreate = async () => {
    if (!selectedApp || !selectedPermission || !selectedAction) return;

    setLoading(true);
    try {
      await createPolicy(selectedApp, selectedPermission, selectedAction, description);
      router.back();
    } catch (error) {
      console.error('Failed to create policy:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Create Policy</Text>
        <Text style={styles.step}>{step + 1}/{STEPS.length}</Text>
      </View>

      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        {STEPS.map((stepName, index) => (
          <View key={index} style={styles.progressItem}>
            <View style={[styles.progressDot, index <= step && styles.progressDotActive]}>
              <Text style={styles.progressDotText}>{index + 1}</Text>
            </View>
            <Text style={[styles.progressLabel, index <= step && styles.progressLabelActive]}>
              {stepName}
            </Text>
          </View>
        ))}
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {step === 0 && <StepSelectApp apps={apps} selected={selectedApp} onSelect={setSelectedApp} />}
        {step === 1 && (
          <StepSelectPermission
            permissions={getAppPermissions()}
            selected={selectedPermission}
            onSelect={setSelectedPermission}
          />
        )}
        {step === 2 && (
          <StepSelectAction
            selected={selectedAction}
            onSelect={setSelectedAction}
          />
        )}
        {step === 3 && (
          <StepReview
            app={selectedApp}
            permission={selectedPermission}
            action={selectedAction}
            description={description}
            onDescriptionChange={setDescription}
          />
        )}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, step === 0 && styles.buttonDisabled]}
          onPress={handlePrev}
          disabled={step === 0}
        >
          <Text style={styles.buttonText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, step === STEPS.length - 1 && styles.primaryButton]}
          onPress={step === STEPS.length - 1 ? handleCreate : handleNext}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {step === STEPS.length - 1 ? 'Create Policy' : 'Next →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function StepSelectApp({
  apps,
  selected,
  onSelect,
}: {
  apps: any[];
  selected: string | null;
  onSelect: (app: string) => void;
}) {
  const [search, setSearch] = useState('');
  const filtered = apps.filter((a) => a.appName.toLowerCase().includes(search.toLowerCase()));

  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>Select an App</Text>
      <TextInput
        style={styles.searchInput}
        placeholder="Search apps..."
        placeholderTextColor="#999"
        value={search}
        onChangeText={setSearch}
      />
      {filtered.map((app) => (
        <TouchableOpacity
          key={app.packageId}
          style={[styles.optionItem, selected === app.packageId && styles.optionItemActive]}
          onPress={() => onSelect(app.packageId)}
        >
          <Text style={styles.optionText}>{app.appName}</Text>
          {selected === app.packageId && <Text style={styles.checkmark}>✓</Text>}
        </TouchableOpacity>
      ))}
    </View>
  );
}

function StepSelectPermission({
  permissions,
  selected,
  onSelect,
}: {
  permissions: string[];
  selected: string | null;
  onSelect: (perm: string) => void;
}) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>Select Permission</Text>
      {permissions.length > 0 ? (
        permissions.map((perm) => (
          <TouchableOpacity
            key={perm}
            style={[styles.optionItem, selected === perm && styles.optionItemActive]}
            onPress={() => onSelect(perm)}
          >
            <Text style={styles.optionText}>{perm}</Text>
            {selected === perm && <Text style={styles.checkmark}>✓</Text>}
          </TouchableOpacity>
        ))
      ) : (
        <Text style={styles.noDataText}>No permissions available</Text>
      )}
    </View>
  );
}

function StepSelectAction({
  selected,
  onSelect,
}: {
  selected: PolicyAction | null;
  onSelect: (action: PolicyAction) => void;
}) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>Select Action</Text>
      {POLICY_ACTIONS.map((action) => (
        <TouchableOpacity
          key={action}
          style={[styles.optionItem, selected === action && styles.optionItemActive]}
          onPress={() => onSelect(action)}
        >
          <Text style={styles.optionText}>{action}</Text>
          {selected === action && <Text style={styles.checkmark}>✓</Text>}
        </TouchableOpacity>
      ))}
    </View>
  );
}

function StepReview({
  app,
  permission,
  action,
  description,
  onDescriptionChange,
}: {
  app: string | null;
  permission: string | null;
  action: PolicyAction | null;
  description: string;
  onDescriptionChange: (text: string) => void;
}) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>Review & Save</Text>
      <View style={styles.reviewBox}>
        <ReviewItem label="App" value={app || 'Not selected'} />
        <ReviewItem label="Permission" value={permission || 'Not selected'} />
        <ReviewItem label="Action" value={action || 'Not selected'} />
      </View>
      <Text style={styles.inputLabel}>Description (optional)</Text>
      <TextInput
        style={styles.descriptionInput}
        placeholder="Enter a description for this policy..."
        placeholderTextColor="#999"
        value={description}
        onChangeText={onDescriptionChange}
        multiline
      />
    </View>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.reviewItem}>
      <Text style={styles.reviewLabel}>{label}</Text>
      <Text style={styles.reviewValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  closeButton: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  step: {
    fontSize: 14,
    color: '#999999',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  progressItem: {
    alignItems: 'center',
  },
  progressDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressDotActive: {
    backgroundColor: '#2196F3',
  },
  progressDotText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  progressLabel: {
    fontSize: 11,
    color: '#999999',
  },
  progressLabelActive: {
    color: '#2196F3',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFFFFF',
    marginBottom: 16,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  optionItemActive: {
    backgroundColor: '#1A73E8',
  },
  optionText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  checkmark: {
    fontSize: 18,
    color: '#4CAF50',
  },
  reviewBox: {
    backgroundColor: '#262626',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  reviewItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reviewLabel: {
    fontSize: 14,
    color: '#999999',
  },
  reviewValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  descriptionInput: {
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFFFFF',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  noDataText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 10,
  },
  button: {
    flex: 1,
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  primaryButton: {
    backgroundColor: '#2196F3',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
