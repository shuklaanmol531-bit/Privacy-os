/**
 * Policy Edit Screen
 * Edit existing privacy policy
 * - Original natural language instruction
 * - Update parsed policy details
 * - Save changes
 */

import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { usePolicyStore } from '@/store/policyStore';
import { COLORS, SPACING } from '@/constants';
import { PrivacyPolicy } from '@/types';
import { showAlert } from '@/utils/alertHelper';

export default function PolicyEditScreen(): React.ReactElement {
  const params = useLocalSearchParams<{ id: string }>();
  const policies = usePolicyStore((state) => state.policies);
  const updatePolicy = usePolicyStore((state) => state.updatePolicy);
  const [policy, setPolicy] = useState<PrivacyPolicy | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (!params.id) {
          setError('Policy ID not provided');
          setIsLoading(false);
          return;
        }

        const found = policies.find((p) => p.id === params.id);
        if (!found) {
          setError('Policy not found');
          setIsLoading(false);
          return;
        }

        setPolicy(found);
        setInput(found.naturalLanguageInput);
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load policy');
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [params.id, policies]);

  const handleSave = async () => {
    if (!policy || !input.trim()) {
      showAlert({
        title: "Error",
        message: "Please enter a policy description",
        buttons: [{ text: "OK" }],
      });
      return;
    }

    if (input.trim().length < 5) {
      showAlert({
        title: "Error",
        message: "Policy description must be at least 5 characters",
        buttons: [{ text: "OK" }],
      });
      return;
    }

    setIsSaving(true);
    try {
      // Await the updatePolicy call
      await updatePolicy(policy.id, {
        naturalLanguageInput: input.trim(),
      });

      showAlert({
        title: "Success",
        message: "Policy updated successfully",
        buttons: [
          {
            text: "OK",
            onPress: () => {
              router.back();
            },
          },
        ],
      });
    } catch (err) {
      showAlert({
        title: "Error",
        message: err instanceof Error ? err.message : "Failed to save policy",
        buttons: [{ text: "OK" }],
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary.main} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !policy) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>{error || 'Policy not found'}</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => router.back()}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Edit Policy</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>Policy Description</Text>
          <TextInput
            style={styles.input}
            placeholder="Describe the privacy policy..."
            placeholderTextColor={COLORS.dark.textMuted}
            multiline
            numberOfLines={6}
            value={input}
            onChangeText={setInput}
            editable={!isSaving}
          />
          <Text style={styles.helperText}>
            Use natural language to describe what permissions this policy should control.
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => router.back()}
            disabled={isSaving}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#000" />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark.bg,
  },
  scrollContent: {
    padding: SPACING.LG,
    paddingBottom: SPACING.XXL,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.dark.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  closeButtonText: {
    fontSize: 20,
    color: COLORS.dark.text,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.dark.text,
  },
  headerSpacer: {
    width: 40,
  },
  form: {
    marginBottom: SPACING.XL,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  input: {
    backgroundColor: COLORS.dark.card,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    borderRadius: 8,
    padding: SPACING.MD,
    color: COLORS.dark.text,
    fontSize: 14,
    fontFamily: 'Courier New',
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: SPACING.SM,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.MD,
  },
  button: {
    flex: 1,
    paddingVertical: SPACING.MD,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.dark.card,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark.text,
  },
  saveButton: {
    backgroundColor: COLORS.primary.main,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    color: COLORS.error,
    marginBottom: SPACING.MD,
  },
  backButton: {
    backgroundColor: COLORS.primary.main,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
});
