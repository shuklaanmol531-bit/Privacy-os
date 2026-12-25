/**
 * Settings Screen
 * Comprehensive settings with multiple sections:
 * - Account preferences
 * - App information
 * - Privacy & security
 * - Data management
 * - About PRIVACY OS
 */

import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  Modal,
  Pressable,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "@/constants";
import * as Device from "expo-device";
import { usePolicyStore } from "@/store/policyStore";

export default function SettingsScreen(): React.ReactElement {
  // Privacy & Security toggles
  const [requireBiometric, setRequireBiometric] = React.useState(false);
  const [autoVerify, setAutoVerify] = React.useState(false);
  const [shareAnalytics, setShareAnalytics] = React.useState(true);

  // Data retention
  const [dataRetention] = useState("6months");

  // Loading states
  const [isClearingData, setIsClearingData] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const confirmClearData = () => {
    setShowClearConfirm(true);
  };

  const handleClearData = async () => {
    setShowClearConfirm(false);
    setIsClearingData(true);

    try {
      const clearAllData = usePolicyStore.getState().clearAllData;
      await clearAllData();
      
      Alert.alert(
        "Data Cleared",
        "All local data, policies, and logs have been cleared.",
        [{ text: "OK" }]
      );
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Could not clear data");
    } finally {
      setIsClearingData(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ACCOUNT SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>

          <View style={styles.accountCard}>
            <Text style={styles.accountIcon}>👤</Text>
            <View style={styles.accountInfo}>
              <Text style={styles.accountName}>Privacy User</Text>
              <Text style={styles.accountEmail}>user@privacy-os.local</Text>
            </View>
            <Text style={styles.accountArrow}>›</Text>
          </View>

          <TouchableOpacity style={styles.settingButton}>
            <Text style={styles.settingButtonLabel}>Account Preferences</Text>
            <Text style={styles.settingButtonValue}>Not configured</Text>
          </TouchableOpacity>
        </View>

        {/* APP INFORMATION SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>APP INFORMATION</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>App Version</Text>
            <Text style={styles.settingValue}>1.0.0</Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Build Number</Text>
            <Text style={styles.settingValue}>2024.12.23</Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Platform</Text>
            <Text style={styles.settingValue}>
              {Platform.OS === "ios" ? "iOS" : Platform.OS === "android" ? "Android" : "Web"}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Device Model</Text>
            <Text style={styles.settingValue}>{Device.modelName || "Unknown"}</Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Device Type</Text>
            <Text style={styles.settingValue}>
              {Device.isDevice ? "Physical Device" : "Simulator"}
            </Text>
          </View>
        </View>

        {/* PRIVACY & SECURITY SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PRIVACY & SECURITY</Text>

          <View style={styles.toggleItem}>
            <View style={styles.toggleContent}>
              <Text style={styles.toggleLabel}>Require Biometric Auth</Text>
              <Text style={styles.toggleDescription}>
                Lock settings with fingerprint or face recognition (Phase 2)
              </Text>
            </View>
            <Switch
              value={requireBiometric}
              onValueChange={setRequireBiometric}
              trackColor={{ false: COLORS.dark.border, true: COLORS.primary.main }}
              thumbColor={requireBiometric ? COLORS.primary.light : COLORS.dark.textMuted}
              disabled
            />
          </View>

          <View style={styles.toggleItem}>
            <View style={styles.toggleContent}>
              <Text style={styles.toggleLabel}>Encrypt Local Data</Text>
              <Text style={styles.toggleDescription}>
                Coming soon - Full encryption in Phase 2
              </Text>
            </View>
            <Switch
              value={false}
              disabled
              trackColor={{ false: COLORS.dark.border, true: COLORS.primary.main }}
              thumbColor={COLORS.dark.textMuted}
            />
          </View>

          <View style={styles.settingDropdown}>
            <View>
              <Text style={styles.settingLabel}>Data Retention</Text>
              <Text style={styles.settingDescription}>
                Automatically delete logs older than selected period
              </Text>
            </View>
            <TouchableOpacity style={styles.dropdownValue}>
              <Text style={styles.dropdownValueText}>
                {dataRetention === "1month" ? "1 Month" : dataRetention === "3months" ? "3 Months" : "6 Months"}
              </Text>
              <Text style={styles.dropdownArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* DATA MANAGEMENT SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DATA MANAGEMENT</Text>

          <TouchableOpacity
            style={[styles.actionItem, styles.disabledItem]}
            disabled
          >
            <View style={styles.actionItemContent}>
              <Text style={styles.actionItemIcon}>📤</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionItemLabel, styles.disabledText]}>Export Policies</Text>
                <Text style={[styles.actionItemDescription, styles.disabledText]}>
                  Coming soon
                </Text>
              </View>
              <Text style={[styles.actionArrow, styles.disabledText]}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionItem, styles.disabledItem]}
            disabled
          >
            <View style={styles.actionItemContent}>
              <Text style={styles.actionItemIcon}>📥</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionItemLabel, styles.disabledText]}>Import Policies</Text>
                <Text style={[styles.actionItemDescription, styles.disabledText]}>Coming soon</Text>
              </View>
              <Text style={[styles.actionArrow, styles.disabledText]}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionItem, styles.disabledItem]}
            disabled
          >
            <View style={styles.actionItemContent}>
              <Text style={styles.actionItemIcon}>💾</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionItemLabel, styles.disabledText]}>Backup Policies</Text>
                <Text style={[styles.actionItemDescription, styles.disabledText]}>
                  Coming soon
                </Text>
              </View>
              <Text style={[styles.actionArrow, styles.disabledText]}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionItem, styles.dangerItem]}
            onPress={confirmClearData}
            disabled={isClearingData}
          >
            <View style={styles.actionItemContent}>
              <Text style={styles.actionItemIcon}>🗑️</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionItemLabel, { color: COLORS.error }]}>Clear All Data</Text>
                <Text style={[styles.actionItemDescription, { color: COLORS.error + "CC" }]}>
                  Permanently delete all policies and logs
                </Text>
              </View>
              {isClearingData ? (
                <ActivityIndicator size="small" color={COLORS.error} />
              ) : (
                <Text style={[styles.actionArrow, { color: COLORS.error }]}>›</Text>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* ABOUT SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABOUT</Text>

          <View style={styles.aboutCard}>
            <Text style={styles.aboutIcon}>🛡️</Text>
            <View style={styles.aboutContent}>
              <Text style={styles.aboutTitle}>PRIVACY OS</Text>
              <Text style={styles.aboutDescription}>
                AI-powered privacy management for your mobile device
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.linkItem}>
            <Text style={styles.linkIcon}>📖</Text>
            <Text style={styles.linkText}>View Documentation</Text>
            <Text style={styles.linkArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkItem}>
            <Text style={styles.linkIcon}>⚖️</Text>
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Text style={styles.linkArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkItem}>
            <Text style={styles.linkIcon}>📝</Text>
            <Text style={styles.linkText}>Terms of Service</Text>
            <Text style={styles.linkArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkItem}>
            <Text style={styles.linkIcon}>💬</Text>
            <Text style={styles.linkText}>Send Feedback</Text>
            <Text style={styles.linkArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkItem}>
            <Text style={styles.linkIcon}>🤝</Text>
            <Text style={styles.linkText}>Get Support</Text>
            <Text style={styles.linkArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* STATUS & NOTICE */}
        <View style={styles.section}>
          <View style={styles.noticeBox}>
            <Text style={styles.noticeIcon}>ℹ️</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.noticeTitle}>Development Status</Text>
              <Text style={styles.noticeText}>
                PRIVACY OS v1.0 is in Foundation Phase. Full-featured enforcement and AI policy
                interpretation coming in Phase 2.
              </Text>
            </View>
          </View>

          <View style={styles.statusGrid}>
            <StatusBox icon="✅" label="Privacy" status="Ready" />
            <StatusBox icon="⏳" label="Enforcement" status="Phase 2" color={COLORS.warning} />
            <StatusBox icon="⏳" label="AI Assistant" status="Phase 2" color={COLORS.warning} />
          </View>
        </View>

        {/* Additional Settings Info */}
        <View style={styles.settingsInfo}>
          <TouchableOpacity style={styles.toggleItem}>
            <View style={styles.toggleContent}>
              <Text style={styles.toggleLabel}>Automatically Check for Updates</Text>
              <Text style={styles.toggleDescription}>Stay up to date with the latest features</Text>
            </View>
            <Switch
              value={shareAnalytics}
              onValueChange={setShareAnalytics}
              trackColor={{ false: COLORS.dark.border, true: COLORS.primary.main }}
              thumbColor={shareAnalytics ? COLORS.primary.light : COLORS.dark.textMuted}
              disabled
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.toggleItem}>
            <View style={styles.toggleContent}>
              <Text style={styles.toggleLabel}>Share Analytics</Text>
              <Text style={styles.toggleDescription}>
                Help us improve PRIVACY OS with anonymous usage data
              </Text>
            </View>
            <Switch
              value={autoVerify}
              onValueChange={setAutoVerify}
              trackColor={{ false: COLORS.dark.border, true: COLORS.primary.main }}
              thumbColor={autoVerify ? COLORS.primary.light : COLORS.dark.textMuted}
              disabled
            />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Clear Data Confirmation Modal */}
      <Modal
        visible={showClearConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowClearConfirm(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowClearConfirm(false)}
        >
          <View style={styles.confirmDialog}>
            <Text style={styles.confirmIcon}>⚠️</Text>
            <Text style={styles.confirmTitle}>Clear All Data?</Text>
            <Text style={styles.confirmMessage}>
              This will permanently delete all policies, logs, and settings. This action cannot be
              undone.
            </Text>

            <View style={styles.confirmButtonsContainer}>
              <TouchableOpacity
                style={styles.confirmButtonCancel}
                onPress={() => setShowClearConfirm(false)}
              >
                <Text style={styles.confirmButtonCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButtonDelete}
                onPress={handleClearData}
              >
                <Text style={styles.confirmButtonDeleteText}>Delete All</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

/**
 * Status Box Component
 */
function StatusBox({
  icon,
  label,
  status,
  color = COLORS.success,
}: {
  icon: string;
  label: string;
  status: string;
  color?: string;
}): React.ReactElement {
  return (
    <View style={styles.statusBox}>
      <Text style={styles.statusBoxIcon}>{icon}</Text>
      <Text style={styles.statusBoxLabel}>{label}</Text>
      <Text style={[styles.statusBoxValue, { color }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark.bg,
  },
  header: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.dark.text,
  },
  content: {
    padding: SPACING.LG,
    paddingBottom: SPACING.XXL,
  },
  section: {
    marginBottom: SPACING.XL,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary.light,
    marginBottom: SPACING.MD,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Account Section
  accountCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.MD,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  accountIcon: {
    fontSize: 32,
    marginRight: SPACING.MD,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  accountEmail: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },
  accountArrow: {
    fontSize: 20,
    color: COLORS.primary.main,
    fontWeight: "600",
  },
  settingButton: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    marginBottom: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingButtonLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.dark.text,
  },
  settingButtonValue: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },

  // Setting Items
  settingItem: {
    backgroundColor: COLORS.dark.card,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    marginBottom: SPACING.SM,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.dark.text,
  },
  settingValue: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    fontWeight: "400",
  },
  settingDescription: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    marginTop: 2,
  },
  settingDropdown: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    marginBottom: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  dropdownValue: {
    marginTop: SPACING.SM,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.SM,
  },
  dropdownValueText: {
    fontSize: 13,
    color: COLORS.primary.main,
    fontWeight: "600",
  },
  dropdownArrow: {
    fontSize: 18,
    color: COLORS.primary.main,
  },

  // Toggle Items
  toggleItem: {
    backgroundColor: COLORS.dark.card,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    marginBottom: SPACING.SM,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  toggleContent: {
    flex: 1,
    marginRight: SPACING.MD,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  toggleDescription: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },

  // Action Items
  actionItem: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    marginBottom: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    overflow: "hidden",
  },
  actionItemContent: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    flexDirection: "row",
    alignItems: "center",
  },
  actionItemIcon: {
    fontSize: 20,
    marginRight: SPACING.MD,
  },
  actionItemLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  actionItemDescription: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },
  actionArrow: {
    fontSize: 18,
    color: COLORS.primary.main,
    fontWeight: "700",
    marginLeft: SPACING.MD,
  },
  dangerItem: {
    backgroundColor: COLORS.error + "15",
    borderColor: COLORS.error + "30",
  },

  // Link Items
  linkItem: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.MD,
    marginBottom: SPACING.SM,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  linkIcon: {
    fontSize: 18,
    marginRight: SPACING.MD,
  },
  linkText: {
    fontSize: 14,
    color: COLORS.dark.text,
    fontWeight: "500",
    flex: 1,
  },
  linkArrow: {
    fontSize: 18,
    color: COLORS.primary.main,
    fontWeight: "700",
  },

  // About Section
  aboutCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  aboutIcon: {
    fontSize: 32,
    marginRight: SPACING.MD,
  },
  aboutContent: {
    flex: 1,
  },
  aboutTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  aboutDescription: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    lineHeight: 18,
  },

  // Status & Notice
  noticeBox: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    padding: SPACING.MD,
    flexDirection: "row",
    marginBottom: SPACING.MD,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.secondary.main,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  noticeIcon: {
    fontSize: 24,
    marginRight: SPACING.MD,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.secondary.light,
    marginBottom: SPACING.SM,
  },
  noticeText: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    lineHeight: 18,
  },

  // Status Grid
  statusGrid: {
    flexDirection: "row",
    gap: SPACING.SM,
  },
  statusBox: {
    flex: 1,
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    padding: SPACING.MD,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  statusBoxIcon: {
    fontSize: 20,
    marginBottom: SPACING.XS,
  },
  statusBoxLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.dark.textMuted,
    textTransform: "uppercase",
    marginBottom: SPACING.XS,
  },
  statusBoxValue: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.success,
  },

  // Additional Settings Info
  settingsInfo: {
    marginTop: SPACING.XL,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.LG,
  },
  confirmDialog: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  confirmIcon: {
    fontSize: 40,
    marginBottom: SPACING.MD,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  confirmMessage: {
    fontSize: 14,
    color: COLORS.dark.textMuted,
    textAlign: "center",
    marginBottom: SPACING.LG,
    lineHeight: 20,
  },
  confirmButtonsContainer: {
    flexDirection: "row",
    gap: SPACING.MD,
    width: "100%",
  },
  confirmButtonCancel: {
    flex: 1,
    backgroundColor: COLORS.dark.bg,
    borderRadius: 8,
    paddingVertical: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  confirmButtonCancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.dark.text,
    textAlign: "center",
  },
  confirmButtonDelete: {
    flex: 1,
    backgroundColor: COLORS.error,
    borderRadius: 8,
    paddingVertical: SPACING.MD,
  },
  confirmButtonDeleteText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },

  bottomPadding: {
    height: SPACING.XL,
  },
  disabledItem: {
    opacity: 0.6,
  },
  disabledText: {
    color: COLORS.dark.textMuted,
  },
});
