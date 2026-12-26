/**
 * Policy Creation Screen
 * Form to create a new privacy policy
 * - Select application
 * - Select permission
 * - Choose action
 * - Add notes
 * - Save policy
 */

import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { usePolicyStore } from "@/store/policyStore";
import { useApplicationStore } from "@/store/applicationStore";
import {
  SAMPLE_APPLICATIONS,
  PERMISSION_METADATA,
  COLORS,
  SPACING,
  findApplicationById,
} from "@/constants";
import { PrivacyPolicy, PolicyAction, PolicyStatus } from "@/types";
import { showAlert } from "@/utils/alertHelper";

export default function PolicyCreateScreen(): React.ReactElement {
  const params = useLocalSearchParams<{ appId?: string }>();
  const addPolicy = usePolicyStore((state) => state.addPolicy);
  const setApplications = useApplicationStore((state) => state.setApplications);

  const [selectedAppId, setSelectedAppId] = useState<string | null>(
    typeof params.appId === 'string' ? params.appId : null
  );
  const [selectedPermission, setSelectedPermission] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<PolicyAction | null>(null);
  const [notes, setNotes] = useState("");
  const [instruction, setInstruction] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showAppPicker, setShowAppPicker] = useState(false);
  const [showPermissionPicker, setShowPermissionPicker] = useState(false);
  const [showActionPicker, setShowActionPicker] = useState(false);

  useEffect(() => {
    // Initialize applications
    setApplications(SAMPLE_APPLICATIONS);
  }, [setApplications]);

  const selectedApp = selectedAppId ? findApplicationById(selectedAppId) : null;
  const availablePermissions = selectedApp ? selectedApp.supportedPermissions : [];
  const permissionInfo = selectedPermission
    ? PERMISSION_METADATA[selectedPermission as keyof typeof PERMISSION_METADATA]
    : null;

  const isFormValid: boolean =
    !!(selectedAppId && selectedPermission && selectedAction && instruction.trim().length >= 5);

  const handleSavePolicy = async () => {
    if (!isFormValid || !selectedAppId || !selectedPermission || !selectedAction) {
      showAlert({
        title: "Incomplete Form",
        message: "Please fill in all required fields",
        buttons: [{ text: "OK" }],
      });
      return;
    }

    setIsLoading(true);
    try {
      const newPolicy: PrivacyPolicy = {
        id: `policy_${Date.now()}`,
        naturalLanguageInput: instruction,
        applicationId: selectedAppId,
        permission: selectedPermission,
        action: selectedAction,
        status: PolicyStatus.PENDING_VERIFICATION,
        createdAt: new Date(),
        updatedAt: new Date(),
        notes: notes.trim() || undefined,
      };

      await addPolicy(newPolicy);
      setIsLoading(false);

      // Show success and navigate
      showAlert({
        title: "Success",
        message: "Policy created successfully",
        buttons: [
          {
            text: "View Policy",
            onPress: () => router.replace(`/policy/${newPolicy.id}` as any),
          },
          {
            text: "Done",
            onPress: () => router.replace("/(tabs)/policies" as any),
          },
        ],
      });
    } catch (err) {
      setIsLoading(false);
      showAlert({
        title: "Error",
        message: err instanceof Error ? err.message : "Failed to create policy",
        buttons: [{ text: "OK" }],
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Policy</Text>
          <Text style={styles.headerSubtitle}>Define a new privacy rule</Text>
        </View>

        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <StepBadge number="1" active={true} label="App" />
          <View style={styles.stepLine} />
          <StepBadge number="2" active={!!selectedAppId} label="Permission" />
          <View style={styles.stepLine} />
          <StepBadge number="3" active={!!selectedPermission} label="Action" />
          <View style={styles.stepLine} />
          <StepBadge number="4" active={isFormValid} label="Save" />
        </View>

        {/* Instruction Input */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Your Privacy Request</Text>
          <Text style={styles.sectionHint}>
            Describe what privacy rule you want to create
          </Text>
          <TextInput
            style={styles.instructionInput}
            placeholder="e.g., Don't allow ChatGPT to access my location"
            placeholderTextColor={COLORS.dark.textMuted}
            value={instruction}
            onChangeText={setInstruction}
            multiline
            maxLength={500}
          />
          <Text style={styles.characterCount}>
            {instruction.length}/500
          </Text>
        </View>

        {/* Application Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Select Application *</Text>
          <TouchableOpacity
            style={[styles.selectButton, selectedAppId && styles.selectButtonActive]}
            onPress={() => setShowAppPicker(true)}
            activeOpacity={0.7}
          >
            {selectedApp ? (
              <View style={styles.selectButtonContent}>
                <Text style={styles.selectButtonIcon}>{selectedApp.icon}</Text>
                <View>
                  <Text style={styles.selectButtonText}>{selectedApp.name}</Text>
                  <Text style={styles.selectButtonCategory}>
                    {selectedApp.category.replace(/_/g, " ")}
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={styles.selectButtonPlaceholder}>Choose an application</Text>
            )}
            <Text style={styles.selectButtonArrow}>▼</Text>
          </TouchableOpacity>
        </View>

        {/* Permission Selection */}
        {selectedApp && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Select Permission *</Text>
            <TouchableOpacity
              style={[styles.selectButton, selectedPermission && styles.selectButtonActive]}
              onPress={() => setShowPermissionPicker(true)}
              activeOpacity={0.7}
            >
              {permissionInfo ? (
                <View style={styles.selectButtonContent}>
                  <Text style={styles.selectButtonIcon}>{permissionInfo.icon}</Text>
                  <View>
                    <Text style={styles.selectButtonText}>{permissionInfo.label}</Text>
                    {permissionInfo.dangerous && (
                      <Text style={styles.selectButtonDangerous}>Sensitive Permission</Text>
                    )}
                  </View>
                </View>
              ) : (
                <Text style={styles.selectButtonPlaceholder}>Choose a permission</Text>
              )}
              <Text style={styles.selectButtonArrow}>▼</Text>
            </TouchableOpacity>
            {permissionInfo && (
              <Text style={styles.selectButtonHint}>{permissionInfo.description}</Text>
            )}
          </View>
        )}

        {/* Action Selection */}
        {selectedPermission && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Choose Action *</Text>
            <View style={styles.actionGrid}>
              {Object.values(PolicyAction).map((action) => (
                <TouchableOpacity
                  key={action}
                  style={[
                    styles.actionCard,
                    selectedAction === action && styles.actionCardActive,
                  ]}
                  onPress={() => setSelectedAction(action)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.actionIcon}>
                    {getActionIcon(action)}
                  </Text>
                  <Text
                    style={[
                      styles.actionLabel,
                      selectedAction === action && styles.actionLabelActive,
                    ]}
                  >
                    {action.replace(/_/g, " ")}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.actionHint}>
              {getActionDescription(selectedAction)}
            </Text>
          </View>
        )}

        {/* Notes Input */}
        {selectedAction && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Additional Notes (Optional)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add any notes about this policy..."
              placeholderTextColor={COLORS.dark.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
              maxLength={300}
            />
            <Text style={styles.characterCount}>
              {notes.length}/300
            </Text>
          </View>
        )}

        {/* Summary */}
        {isFormValid && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Policy Summary</Text>
            <SummaryRow label="App" value={selectedApp?.name || ""} />
            <SummaryRow label="Permission" value={permissionInfo?.label || selectedPermission || ""} />
            <SummaryRow label="Action" value={selectedAction || ""} />
            <SummaryRow
              label="Request"
              value={instruction}
              multiline
            />
          </View>
        )}

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, !isFormValid && styles.saveButtonDisabled]}
          onPress={handleSavePolicy}
          disabled={!isFormValid || isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#000" />
          ) : (
            <>
              <Text style={styles.saveButtonIcon}>💾</Text>
              <Text style={styles.saveButtonText}>Create Policy</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* App Picker Modal */}
      <PickerModal
        visible={showAppPicker}
        title="Select Application"
        items={SAMPLE_APPLICATIONS}
        selectedId={selectedAppId}
        onSelect={(id) => {
          setSelectedAppId(id);
          setSelectedPermission(null);
          setSelectedAction(null);
          setShowAppPicker(false);
        }}
        onClose={() => setShowAppPicker(false)}
        renderItem={(app) => (
          <View style={styles.pickerItemContent}>
            <Text style={styles.pickerItemIcon}>{app.icon}</Text>
            <View>
              <Text style={styles.pickerItemName}>{app.name}</Text>
              <Text style={styles.pickerItemCategory}>
                {app.category.replace(/_/g, " ")}
              </Text>
            </View>
          </View>
        )}
      />

      {/* Permission Picker Modal */}
      {selectedApp && (
        <PickerModal
          visible={showPermissionPicker}
          title="Select Permission"
          items={availablePermissions.map((p) => ({
            id: p,
            label: PERMISSION_METADATA[p as keyof typeof PERMISSION_METADATA]?.label || p,
            icon: PERMISSION_METADATA[p as keyof typeof PERMISSION_METADATA]?.icon || "📋",
          }))}
          selectedId={selectedPermission}
          onSelect={(id) => {
            setSelectedPermission(id);
            setSelectedAction(null);
            setShowPermissionPicker(false);
          }}
          onClose={() => setShowPermissionPicker(false)}
          renderItem={(perm: any) => (
            <View style={styles.pickerItemContent}>
              <Text style={styles.pickerItemIcon}>{perm.icon}</Text>
              <Text style={styles.pickerItemName}>{perm.label}</Text>
            </View>
          )}
        />
      )}

      {/* Action Picker Modal */}
      <PickerModal
        visible={showActionPicker}
        title="Select Action"
        items={Object.values(PolicyAction).map((a) => ({
          id: a,
          label: a.replace(/_/g, " "),
        }))}
        selectedId={selectedAction}
        onSelect={(id) => {
          setSelectedAction(id as PolicyAction);
          setShowActionPicker(false);
        }}
        onClose={() => setShowActionPicker(false)}
        renderItem={(action: any) => (
          <Text style={styles.pickerItemName}>{action.label}</Text>
        )}
      />
    </SafeAreaView>
  );
}

function StepBadge({
  number,
  active,
  label,
}: {
  number: string;
  active: boolean;
  label: string;
}): React.ReactElement {
  return (
    <View style={styles.stepBadgeContainer}>
      <View
        style={[
          styles.stepBadge,
          active && styles.stepBadgeActive,
        ]}
      >
        <Text
          style={[
            styles.stepBadgeNumber,
            active && styles.stepBadgeNumberActive,
          ]}
        >
          {number}
        </Text>
      </View>
      <Text style={styles.stepLabel}>{label}</Text>
    </View>
  );
}

function SummaryRow({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}): React.ReactElement {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text
        style={[styles.summaryValue, multiline && styles.summaryValueMultiline]}
        numberOfLines={multiline ? 3 : 1}
      >
        {value}
      </Text>
    </View>
  );
}

interface PickerItem {
  id: string;
  [key: string]: any;
}

function PickerModal<T extends PickerItem>({
  visible,
  title,
  items,
  selectedId,
  onSelect,
  onClose,
  renderItem,
}: {
  visible: boolean;
  title: string;
  items: T[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
  renderItem: (item: T) => React.ReactElement;
}): React.ReactElement {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <SafeAreaView style={styles.modalContainer} edges={["top"]}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.modalCloseButton}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{title}</Text>
            <View style={{ width: 20 }} />
          </View>
          <FlatList
            data={items}
            renderItem={({ item }: { item: T }) => (
              <TouchableOpacity
                style={[
                  styles.pickerItem,
                  selectedId === item.id && styles.pickerItemSelected,
                ]}
                onPress={() => onSelect(item.id)}
                activeOpacity={0.7}
              >
                {renderItem(item)}
                {selectedId === item.id && (
                  <Text style={styles.pickerItemCheck}>✓</Text>
                )}
              </TouchableOpacity>
            )}
            keyExtractor={(item: T) => item.id}
            scrollEventThrottle={16}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function getActionIcon(action: PolicyAction): string {
  switch (action) {
    case PolicyAction.ALLOW:
      return "✓";
    case PolicyAction.BLOCK:
      return "✕";
    case PolicyAction.ALLOW_ONCE:
      return "1️⃣";
    case PolicyAction.ALLOW_ON_DEMAND:
      return "❓";
    default:
      return "⚙️";
  }
}

function getActionDescription(action: PolicyAction | null): string {
  switch (action) {
    case PolicyAction.ALLOW:
      return "Grant unrestricted access to this permission";
    case PolicyAction.BLOCK:
      return "Prevent this app from accessing this permission";
    case PolicyAction.ALLOW_ONCE:
      return "Allow access only one time";
    case PolicyAction.ALLOW_ON_DEMAND:
      return "Ask for permission each time the app requests it";
    default:
      return "";
  }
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
    marginBottom: SPACING.MD,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary.main,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.dark.textMuted,
  },
  stepIndicator: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.XL,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepBadgeContainer: {
    alignItems: "center",
    gap: SPACING.XS,
  },
  stepBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.dark.card,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  stepBadgeActive: {
    backgroundColor: COLORS.primary.main,
    borderColor: COLORS.primary.main,
  },
  stepBadgeNumber: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.dark.text,
  },
  stepBadgeNumberActive: {
    color: "#000",
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.dark.textMuted,
  },
  stepLine: {
    flex: 0.5,
    height: 2,
    backgroundColor: COLORS.dark.border,
  },
  section: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.XL,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  sectionHint: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    marginBottom: SPACING.MD,
  },
  instructionInput: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    color: COLORS.dark.text,
    fontSize: 13,
    minHeight: 80,
    textAlignVertical: "top",
  },
  notesInput: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    color: COLORS.dark.text,
    fontSize: 13,
    minHeight: 60,
    textAlignVertical: "top",
  },
  characterCount: {
    marginTop: SPACING.SM,
    fontSize: 11,
    color: COLORS.dark.textMuted,
    textAlign: "right",
  },
  selectButton: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectButtonActive: {
    borderColor: COLORS.primary.main,
  },
  selectButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.MD,
    flex: 1,
  },
  selectButtonIcon: {
    fontSize: 24,
  },
  selectButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.dark.text,
  },
  selectButtonCategory: {
    fontSize: 11,
    color: COLORS.dark.textMuted,
    marginTop: SPACING.XS,
  },
  selectButtonDangerous: {
    fontSize: 11,
    color: COLORS.error,
    fontWeight: "600",
    marginTop: SPACING.XS,
  },
  selectButtonPlaceholder: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
  },
  selectButtonArrow: {
    fontSize: 12,
    color: COLORS.primary.main,
  },
  selectButtonHint: {
    marginTop: SPACING.SM,
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.MD,
    marginBottom: SPACING.MD,
  },
  actionCard: {
    flex: 0.47,
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    paddingVertical: SPACING.LG,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  actionCardActive: {
    backgroundColor: COLORS.secondary.main,
    borderColor: COLORS.secondary.main,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: SPACING.SM,
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.dark.textMuted,
    textAlign: "center",
  },
  actionLabelActive: {
    color: "#fff",
  },
  actionHint: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    fontStyle: "italic",
  },
  summaryCard: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.XL,
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    borderWidth: 1,
    borderColor: COLORS.primary.main + "30",
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primary.main,
    marginBottom: SPACING.MD,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: SPACING.MD,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    fontWeight: "600",
  },
  summaryValue: {
    fontSize: 12,
    color: COLORS.dark.text,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
  },
  summaryValueMultiline: {
    maxWidth: "60%",
  },
  saveButton: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.LG,
    backgroundColor: COLORS.primary.main,
    borderRadius: 12,
    paddingVertical: SPACING.MD,
    paddingHorizontal: SPACING.LG,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.SM,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonIcon: {
    fontSize: 16,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.dark.bg,
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  modalCloseButton: {
    fontSize: 20,
    color: COLORS.primary.main,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dark.text,
  },
  pickerItem: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pickerItemSelected: {
    backgroundColor: COLORS.primary.main + "10",
  },
  pickerItemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.MD,
  },
  pickerItemIcon: {
    fontSize: 24,
  },
  pickerItemName: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.dark.text,
  },
  pickerItemCategory: {
    fontSize: 11,
    color: COLORS.dark.textMuted,
    marginTop: SPACING.XS,
  },
  pickerItemCheck: {
    fontSize: 16,
    color: COLORS.primary.main,
    fontWeight: "700",
  },
});
