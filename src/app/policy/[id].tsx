/**
 * Policy Details Screen
 * Display complete information about a policy
 * - Original natural language instruction
 * - Parsed policy details
 * - Enforcement status and verification
 * - Edit and delete actions
 */

import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { usePolicyStore } from "@/store/policyStore";
import { findApplicationById, PERMISSION_METADATA, COLORS, SPACING } from "@/constants";
import { PrivacyPolicy, PolicyStatus } from "@/types";

export default function PolicyDetailsScreen(): React.ReactElement {
  const params = useLocalSearchParams<{ id: string }>();
  const policies = usePolicyStore((state) => state.policies);
  const deletePolicy = usePolicyStore((state) => state.deletePolicy);
  const [policy, setPolicy] = useState<PrivacyPolicy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (!params.id) {
          setError("Policy ID not provided");
          setIsLoading(false);
          return;
        }

        const found = policies.find((p) => p.id === params.id);
        if (!found) {
          setError("Policy not found");
          setIsLoading(false);
          return;
        }

        setPolicy(found);
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load policy");
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [params.id, policies]);

  const handleDelete = () => {
    if (!policy) return;

    Alert.alert("Delete Policy", "Are you sure you want to delete this policy?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deletePolicy(policy.id);
            router.replace("/(tabs)/policies");
          } catch (err) {
            Alert.alert("Error", err instanceof Error ? err.message : "Failed to delete policy");
          }
        },
      },
    ]);
  };

  const handleEdit = () => {
    if (policy) {
      router.push(`/policy/${policy.id}/edit` as any);
    }
  };

  const getStatusInfo = (status: PolicyStatus) => {
    switch (status) {
      case PolicyStatus.VERIFIED:
        return {
          icon: "✓",
          label: "Verified",
          color: COLORS.success,
          description: "This policy has been verified and applied.",
        };
      case PolicyStatus.NEEDS_USER_ACTION:
        return {
          icon: "⚠",
          label: "Action Required",
          color: COLORS.warning,
          description:
            "You need to take action in your device settings to apply this policy.",
        };
      case PolicyStatus.PENDING_VERIFICATION:
        return {
          icon: "⏳",
          label: "Pending",
          color: COLORS.info,
          description: "This policy is pending verification.",
        };
      case PolicyStatus.UNSUPPORTED:
        return {
          icon: "❌",
          label: "Unsupported",
          color: COLORS.error,
          description:
            "This permission or action is not supported on your device.",
        };
      case PolicyStatus.FAILED:
        return {
          icon: "❌",
          label: "Failed",
          color: COLORS.error,
          description: "This policy could not be enforced.",
        };
      default:
        return {
          icon: "?",
          label: "Unknown",
          color: COLORS.dark.textMuted,
          description: "Status unknown",
        };
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary.main} />
          <Text style={styles.loadingText}>Loading policy...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !policy) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.centerContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>{error || "Policy not found"}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const app = findApplicationById(policy.applicationId);
  const permInfo = PERMISSION_METADATA[policy.permission as keyof typeof PERMISSION_METADATA];
  const statusInfo = getStatusInfo(policy.status);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        {/* Status Card */}
        <View style={[styles.statusCard, { borderLeftColor: statusInfo.color }]}>
          <View style={styles.statusHeader}>
            <Text style={[styles.statusIcon, { color: statusInfo.color }]}>
              {statusInfo.icon}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.statusLabel, { color: statusInfo.color }]}>
                {statusInfo.label}
              </Text>
            </View>
          </View>
          <Text style={styles.statusDescription}>{statusInfo.description}</Text>
        </View>

        {/* Natural Language Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Request</Text>
          <View style={styles.contentCard}>
            <Text style={styles.contentText}>&quot;{policy.naturalLanguageInput}&quot;</Text>
          </View>
        </View>

        {/* Policy Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Policy Details</Text>
          <View style={styles.detailsCard}>
            <DetailRow label="Application" value={app?.name || "Unknown"} icon={app?.icon} />
            <DetailRow
              label="Permission"
              value={permInfo?.label || policy.permission}
              icon={permInfo?.icon}
            />
            <DetailRow label="Action" value={policy.action} icon="⚙️" />
            <DetailRow label="Status" value={statusInfo.label} icon={statusInfo.icon} />
            <DetailRow
              label="Created"
              value={new Date(policy.createdAt).toLocaleDateString()}
              icon="📅"
              last
            />
          </View>
        </View>

        {/* Permission Info */}
        {permInfo && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About This Permission</Text>
            <View style={styles.permissionCard}>
              <Text style={styles.permissionCardIcon}>{permInfo.icon}</Text>
              <View style={styles.permissionCardContent}>
                <Text style={styles.permissionCardTitle}>{permInfo.label}</Text>
                <Text style={styles.permissionCardDescription}>{permInfo.description}</Text>
                {permInfo.dangerous && (
                  <View style={styles.dangerousInfo}>
                    <Text style={styles.dangerousText}>⚠️ This is a sensitive permission</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Notes Section */}
        {policy.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <View style={styles.notesCard}>
              <Text style={styles.notesText}>{policy.notes}</Text>
            </View>
          </View>
        )}

        {/* Instructions Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Next Steps</Text>
          <View style={styles.instructionsCard}>
            <InstructionItem
              number="1"
              title="Review Status"
              description={
                policy.status === PolicyStatus.VERIFIED
                  ? "This policy is verified and active."
                  : "Check the status above to see if any action is needed."
              }
            />
            <InstructionItem
              number="2"
              title="Apply to Device"
              description={
                "Open your device settings and manually apply these privacy rules for maximum security."
              }
            />
            <InstructionItem
              number="3"
              title="Monitor"
              description={
                "Return to the Dashboard to check if this policy remains effective."
              }
            />
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEdit}
            activeOpacity={0.8}
          >
            <Text style={styles.editButtonIcon}>✏️</Text>
            <Text style={styles.editButtonText}>Edit Policy</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            activeOpacity={0.8}
          >
            <Text style={styles.deleteButtonIcon}>🗑️</Text>
            <Text style={styles.deleteButtonText}>Delete Policy</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  icon,
  last,
}: {
  label: string;
  value: string;
  icon?: string;
  last?: boolean;
}): React.ReactElement {
  return (
    <View
      style={[
        styles.detailRow,
        !last && styles.detailRowBorder,
      ]}
    >
      <View style={styles.detailLabel}>
        {icon && <Text style={styles.detailIcon}>{icon}</Text>}
        <Text style={styles.detailLabelText}>{label}</Text>
      </View>
      <Text style={styles.detailValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function InstructionItem({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}): React.ReactElement {
  return (
    <View style={styles.instructionItem}>
      <View style={styles.instructionNumber}>
        <Text style={styles.instructionNumberText}>{number}</Text>
      </View>
      <View style={styles.instructionContent}>
        <Text style={styles.instructionTitle}>{title}</Text>
        <Text style={styles.instructionDescription}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark.bg,
  },
  scrollContent: {
    paddingBottom: SPACING.XXL,
  },
  header: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
  },
  backButton: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary.main,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.LG,
    minHeight: 300,
  },
  loadingText: {
    marginTop: SPACING.MD,
    color: COLORS.dark.textMuted,
    fontSize: 14,
  },
  errorIcon: {
    fontSize: 40,
    marginBottom: SPACING.MD,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.error,
    marginBottom: SPACING.SM,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    textAlign: "center",
  },
  statusCard: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.XL,
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.MD,
  },
  statusIcon: {
    fontSize: 24,
    marginRight: SPACING.MD,
    fontWeight: "700",
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  statusDescription: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    lineHeight: 18,
  },
  section: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.XL,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.MD,
  },
  contentCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  contentText: {
    fontSize: 14,
    color: COLORS.dark.text,
    lineHeight: 20,
    fontStyle: "italic",
  },
  detailsCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: SPACING.MD,
  },
  detailRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  detailLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.SM,
  },
  detailIcon: {
    fontSize: 16,
  },
  detailLabelText: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  detailValue: {
    fontSize: 13,
    color: COLORS.dark.text,
    fontWeight: "600",
    maxWidth: "50%",
  },
  permissionCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: COLORS.primary.main + "30",
  },
  permissionCardIcon: {
    fontSize: 32,
    marginRight: SPACING.MD,
  },
  permissionCardContent: {
    flex: 1,
  },
  permissionCardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  permissionCardDescription: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    lineHeight: 16,
    marginBottom: SPACING.SM,
  },
  dangerousInfo: {
    backgroundColor: COLORS.error + "15",
    borderRadius: 6,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  dangerousText: {
    fontSize: 11,
    color: COLORS.error,
    fontWeight: "600",
  },
  notesCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  notesText: {
    fontSize: 13,
    color: COLORS.dark.text,
    lineHeight: 18,
  },
  instructionsCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  instructionItem: {
    flexDirection: "row",
    padding: SPACING.LG,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  instructionNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary.main,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.MD,
  },
  instructionNumberText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
  },
  instructionContent: {
    flex: 1,
  },
  instructionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  instructionDescription: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    lineHeight: 16,
  },
  actionsContainer: {
    marginHorizontal: SPACING.LG,
    gap: SPACING.MD,
  },
  editButton: {
    backgroundColor: COLORS.primary.main,
    borderRadius: 12,
    paddingVertical: SPACING.MD,
    paddingHorizontal: SPACING.LG,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.SM,
  },
  editButtonIcon: {
    fontSize: 16,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
  },
  deleteButton: {
    backgroundColor: COLORS.error + "15",
    borderRadius: 12,
    paddingVertical: SPACING.MD,
    paddingHorizontal: SPACING.LG,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.error + "30",
  },
  deleteButtonIcon: {
    fontSize: 16,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.error,
  },
});
