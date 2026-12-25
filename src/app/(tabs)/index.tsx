/**
 * Dashboard / Home Screen
 * Main screen showing privacy overview and quick actions
 * - Welcome message with user greeting
 * - Privacy overview card with statistics
 * - Recent privacy activity list
 * - Quick action button to create policy
 * - Loading, empty, and error states
 */

import React, { useEffect, useState } from "react";
import { StyleSheet, ScrollView, View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { usePolicyStore } from "@/store/policyStore";
import { COLORS, SPACING } from "@/constants";

export default function DashboardScreen(): React.ReactElement {
  const getStats = usePolicyStore((state) => state.getStats);
  const policies = usePolicyStore((state) => state.policies);
  const [stats, setStats] = React.useState({
    totalPolicies: 0,
    verifiedPolicies: 0,
    applicationsMonitored: 0,
    pendingActions: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      try {
        const currentStats = getStats();
        setStats(currentStats);
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
        setIsLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [getStats, policies]);

  const getRecentActivities = () => {
    // Get last 5 policies sorted by updatedAt (newest first)
    return policies
      .sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0))
      .slice(0, 5);
  };

  const handleCreatePolicy = () => {
    router.push("/(tabs)/assistant");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const recentActivities = getRecentActivities();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Welcome Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{getGreeting()}! 👋</Text>
          <Text style={styles.subtitle}>Manage your privacy with AI assistance</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary.main} />
            <Text style={styles.loadingText}>Loading your privacy overview...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorTitle}>Oops!</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <>
            {/* Privacy Overview Card */}
            <View style={styles.overviewCard}>
              <Text style={styles.overviewTitle}>Privacy Overview</Text>

              {stats.totalPolicies === 0 ? (
                <View style={styles.emptyOverview}>
                  <Text style={styles.emptyIcon}>🛡️</Text>
                  <Text style={styles.emptyText}>No policies yet</Text>
                  <Text style={styles.emptySubtext}>Create your first policy to get started</Text>
                </View>
              ) : (
                <View style={styles.statsGrid}>
                  <StatItem
                    label="Policies"
                    value={stats.totalPolicies}
                    icon="📋"
                    color={COLORS.primary.main}
                  />
                  <StatItem
                    label="Verified"
                    value={stats.verifiedPolicies}
                    icon="✓"
                    color={COLORS.success}
                  />
                  <StatItem
                    label="Apps"
                    value={stats.applicationsMonitored}
                    icon="📱"
                    color={COLORS.secondary.main}
                  />
                  <StatItem
                    label="Pending"
                    value={stats.pendingActions}
                    icon="⏳"
                    color={COLORS.warning}
                  />
                </View>
              )}
            </View>

            {/* Recent Activity */}
            {recentActivities.length > 0 && (
              <View style={styles.activitySection}>
                <View style={styles.activityHeader}>
                  <Text style={styles.activityTitle}>Recent Activity</Text>
                  <TouchableOpacity onPress={() => router.push("/(tabs)/policies")}>
                    <Text style={styles.activityViewAll}>View All →</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.activityList}>
                  {recentActivities.map((policy) => (
                    <TouchableOpacity
                      key={policy.id}
                      style={styles.activityItem}
                      onPress={() => router.push(`/policy/${policy.id}` as any)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.activityIconContainer}>
                        <Text style={styles.activityIcon}>
                          {policy.action === "ALLOW" ? "✓" : "✕"}
                        </Text>
                      </View>
                      <View style={styles.activityContent}>
                        <Text style={styles.activityPolicyText} numberOfLines={1}>
                          {policy.naturalLanguageInput}
                        </Text>
                        <Text style={styles.activityDate}>
                          {new Date(policy.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(policy.status) }]}>
                        <Text style={styles.statusBadgeText}>{getStatusLabel(policy.status)}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Quick Actions */}
            <View style={styles.quickActionsSection}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>

              <TouchableOpacity style={styles.createPolicyButton} onPress={handleCreatePolicy}>
                <Text style={styles.createPolicyIcon}>✨</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.createPolicyTitle}>Create Policy</Text>
                  <Text style={styles.createPolicySubtitle}>Use AI to define privacy rules</Text>
                </View>
                <Text style={styles.createPolicyArrow}>→</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => router.push("/(tabs)/applications")}
              >
                <Text style={styles.secondaryButtonIcon}>📱</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.secondaryButtonText}>Browse Apps</Text>
                  <Text style={styles.secondaryButtonSubtext}>View available applications</Text>
                </View>
                <Text style={styles.secondaryButtonArrow}>→</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => router.push("/(tabs)/policies")}
              >
                <Text style={styles.secondaryButtonIcon}>📋</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.secondaryButtonText}>Manage Policies</Text>
                  <Text style={styles.secondaryButtonSubtext}>View and edit your policies</Text>
                </View>
                <Text style={styles.secondaryButtonArrow}>→</Text>
              </TouchableOpacity>
            </View>

            {/* Info Notice */}
            <View style={styles.noticeCard}>
              <Text style={styles.noticeIcon}>ℹ️</Text>
              <View>
                <Text style={styles.noticeTitle}>How It Works</Text>
                <Text style={styles.noticeText}>
                  PRIVACY OS helps you create and manage privacy policies. Use the Assistant to describe
                  permissions you want to control, then apply the changes in your device settings.
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatItem({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: string;
  color: string;
}): React.ReactElement {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case "VERIFIED":
      return COLORS.success + "20";
    case "NEEDS_USER_ACTION":
      return COLORS.warning + "20";
    case "PENDING_VERIFICATION":
      return COLORS.info + "20";
    case "UNSUPPORTED":
      return COLORS.error + "20";
    case "FAILED":
      return COLORS.error + "20";
    default:
      return COLORS.dark.border;
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "VERIFIED":
      return "Verified";
    case "NEEDS_USER_ACTION":
      return "Action";
    case "PENDING_VERIFICATION":
      return "Pending";
    case "UNSUPPORTED":
      return "Unsupported";
    case "FAILED":
      return "Failed";
    default:
      return "Unknown";
  }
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
    marginBottom: SPACING.XL,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.dark.textMuted,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: SPACING.XXL,
  },
  loadingText: {
    marginTop: SPACING.MD,
    color: COLORS.dark.textMuted,
    fontSize: 14,
  },
  errorContainer: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    alignItems: "center",
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  errorIcon: {
    fontSize: 32,
    marginBottom: SPACING.SM,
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
  overviewCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    marginBottom: SPACING.XL,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  overviewTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.MD,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statCard: {
    width: "48%",
    backgroundColor: COLORS.dark.bg,
    borderRadius: 8,
    padding: SPACING.MD,
    alignItems: "center",
    marginBottom: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: SPACING.SM,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "900",
    marginBottom: SPACING.XS,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.dark.textMuted,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  emptyOverview: {
    alignItems: "center",
    paddingVertical: SPACING.LG,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: SPACING.SM,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  emptySubtext: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },
  activitySection: {
    marginBottom: SPACING.XL,
  },
  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.MD,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dark.text,
  },
  activityViewAll: {
    fontSize: 12,
    color: COLORS.primary.main,
    fontWeight: "600",
  },
  activityList: {
    gap: SPACING.SM,
  },
  activityItem: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    padding: SPACING.MD,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  activityIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.dark.bg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.MD,
  },
  activityIcon: {
    color: COLORS.primary.main,
    fontWeight: "700",
    fontSize: 14,
  },
  activityContent: {
    flex: 1,
  },
  activityPolicyText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  activityDate: {
    fontSize: 11,
    color: COLORS.dark.textMuted,
  },
  statusBadge: {
    paddingHorizontal: SPACING.SM,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.dark.text,
  },
  quickActionsSection: {
    marginBottom: SPACING.XL,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.MD,
  },
  createPolicyButton: {
    backgroundColor: COLORS.primary.main,
    borderRadius: 12,
    padding: SPACING.MD,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.MD,
  },
  createPolicyIcon: {
    fontSize: 24,
    marginRight: SPACING.MD,
  },
  createPolicyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
  },
  createPolicySubtitle: {
    fontSize: 12,
    color: "rgba(0, 0, 0, 0.6)",
    marginTop: 2,
  },
  createPolicyArrow: {
    fontSize: 16,
    color: "#000",
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.MD,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  secondaryButtonIcon: {
    fontSize: 20,
    marginRight: SPACING.MD,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.dark.text,
  },
  secondaryButtonSubtext: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    marginTop: 2,
  },
  secondaryButtonArrow: {
    fontSize: 16,
    color: COLORS.primary.main,
    fontWeight: "700",
  },
  noticeCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    flexDirection: "row",
    borderLeftWidth: 4,
    borderLeftColor: COLORS.secondary.main,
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
    lineHeight: 16,
  },
});
