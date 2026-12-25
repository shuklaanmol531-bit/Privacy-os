/**
 * Policy Manager Screen
 * View, search, and manage all saved policies
 * - List of all policies with status
 * - Search/filter functionality
 * - Edit and delete actions
 * - Create new policy button
 */

import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { usePolicyStore } from "@/store/policyStore";
import { findApplicationById, COLORS, SPACING } from "@/constants";
import { PrivacyPolicy, PolicyStatus } from "@/types";

export default function PolicyManagerScreen(): React.ReactElement {
  const policies = usePolicyStore((state) => state.policies);
  const deletePolicy = usePolicyStore((state) => state.deletePolicy);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PolicyStatus | null>(null);
  const [filteredPolicies, setFilteredPolicies] = useState<PrivacyPolicy[]>(policies);

  const filterPolicies = useCallback((query: string, status: PolicyStatus | null) => {
    let result = [...policies];

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter((policy) => {
        const app = findApplicationById(policy.applicationId);
        return (
          policy.naturalLanguageInput.toLowerCase().includes(q) ||
          app?.name.toLowerCase().includes(q) ||
          policy.permission.toLowerCase().includes(q)
        );
      });
    }

    if (status) {
      result = result.filter((policy) => policy.status === status);
    }

    setFilteredPolicies(result);
  }, [policies]);

  useFocusEffect(
    React.useCallback(() => {
      // Update when focused
      filterPolicies(searchQuery, statusFilter);
    }, [filterPolicies, searchQuery, statusFilter])
  );

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    filterPolicies(text, statusFilter);
  };

  const handleStatusFilter = (status: PolicyStatus | null) => {
    setStatusFilter(status === statusFilter ? null : status);
    filterPolicies(searchQuery, status === statusFilter ? null : status);
  };

  const handleDeletePolicy = (id: string) => {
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
            await deletePolicy(id);
            filterPolicies(searchQuery, statusFilter);
          } catch (err) {
            Alert.alert("Error", err instanceof Error ? err.message : "Failed to delete policy");
          }
        },
      },
    ]);
  };

  const statuses: PolicyStatus[] = [
    PolicyStatus.VERIFIED,
    PolicyStatus.PENDING_VERIFICATION,
    PolicyStatus.NEEDS_USER_ACTION,
    PolicyStatus.UNSUPPORTED,
    PolicyStatus.FAILED,
  ];

  const renderStatusButton = (status: PolicyStatus) => {
    const isSelected = statusFilter === status;
    return (
      <TouchableOpacity
        key={status}
        style={[styles.statusButton, isSelected && styles.statusButtonActive]}
        onPress={() => handleStatusFilter(status)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.statusButtonText,
            isSelected && styles.statusButtonTextActive,
          ]}
        >
          {status.replace(/_/g, " ")}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderPolicyCard = ({ item }: { item: PrivacyPolicy }) => {
    const app = findApplicationById(item.applicationId);
    return (
      <View style={styles.policyCard}>
        <TouchableOpacity
          style={styles.cardContent}
          onPress={() => router.push(`/policy/${item.id}` as any)}
          activeOpacity={0.7}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.appIcon}>{app?.icon || "📱"}</Text>
            <View style={styles.cardTitle}>
              <Text style={styles.appName} numberOfLines={1}>
                {app?.name || "Unknown App"}
              </Text>
              <Text style={styles.permissionName} numberOfLines={1}>
                {item.permission}
              </Text>
            </View>
          </View>

          <View style={styles.cardFooter}>
            <View style={styles.actionBadge}>
              <Text style={styles.actionBadgeText}>{item.action}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusBadgeText}>{getStatusLabel(item.status)}</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push(`/policy/${item.id}/edit` as any)}
            activeOpacity={0.7}
          >
            <Text style={styles.actionIcon}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeletePolicy(item.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.actionIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Policies</Text>
          <Text style={styles.headerSubtitle}>Manage your privacy rules</Text>
        </View>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push("/policy/create" as any)}
          activeOpacity={0.7}
        >
          <Text style={styles.createButtonText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search policies..."
          placeholderTextColor={COLORS.dark.textMuted}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch("")} activeOpacity={0.7}>
            <Text style={styles.clearButton}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Status Filter */}
      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
          scrollEventThrottle={16}
        >
          {statuses.map((status) => renderStatusButton(status))}
        </ScrollView>
      </View>

      {/* Content */}
      {filteredPolicies.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>
            {policies.length === 0 ? "No policies yet" : "No matching policies"}
          </Text>
          <Text style={styles.emptyText}>
            {policies.length === 0
              ? "Create your first privacy policy using the AI Assistant"
              : "Try adjusting your search or filters"}
          </Text>
          {policies.length === 0 && (
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push("/(tabs)/assistant")}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyButtonText}>Create First Policy →</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredPolicies}
          renderItem={renderPolicyCard}
          keyExtractor={(item: { id: string }) => item.id}
          contentContainerStyle={styles.listContent}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Stats Footer */}
      {policies.length > 0 && (
        <View style={styles.statsFooter}>
          <Text style={styles.statsText}>
            Showing {filteredPolicies.length} of {policies.length} policies
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

function getStatusColor(status: PolicyStatus): string {
  switch (status) {
    case PolicyStatus.VERIFIED:
      return COLORS.success + "20";
    case PolicyStatus.NEEDS_USER_ACTION:
      return COLORS.warning + "20";
    case PolicyStatus.PENDING_VERIFICATION:
      return COLORS.info + "20";
    case PolicyStatus.UNSUPPORTED:
      return COLORS.error + "20";
    case PolicyStatus.FAILED:
      return COLORS.error + "20";
    default:
      return COLORS.dark.border;
  }
}

function getStatusLabel(status: PolicyStatus): string {
  switch (status) {
    case PolicyStatus.VERIFIED:
      return "✓ Verified";
    case PolicyStatus.NEEDS_USER_ACTION:
      return "⚠ Action";
    case PolicyStatus.PENDING_VERIFICATION:
      return "⏳ Pending";
    case PolicyStatus.UNSUPPORTED:
      return "❌ Unsupported";
    case PolicyStatus.FAILED:
      return "❌ Failed";
    default:
      return "Unknown";
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark.bg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    paddingTop: SPACING.LG,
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
  createButton: {
    backgroundColor: COLORS.primary.main,
    borderRadius: 8,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
  },
  createButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#000",
  },
  searchContainer: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.MD,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    paddingHorizontal: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: SPACING.SM,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.MD,
    fontSize: 14,
    color: COLORS.dark.text,
  },
  clearButton: {
    fontSize: 16,
    color: COLORS.dark.textMuted,
    padding: SPACING.XS,
  },
  filterSection: {
    marginBottom: SPACING.LG,
  },
  filterScroll: {
    paddingHorizontal: SPACING.LG,
    gap: SPACING.SM,
  },
  statusButton: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: 20,
    backgroundColor: COLORS.dark.card,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  statusButtonActive: {
    backgroundColor: COLORS.secondary.main,
    borderColor: COLORS.secondary.main,
  },
  statusButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.dark.textMuted,
    textTransform: "capitalize",
  },
  statusButtonTextActive: {
    color: "#fff",
  },
  listContent: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    gap: SPACING.MD,
  },
  policyCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    overflow: "hidden",
    flexDirection: "row",
  },
  cardContent: {
    flex: 1,
    padding: SPACING.MD,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.MD,
  },
  appIcon: {
    fontSize: 28,
    marginRight: SPACING.MD,
  },
  cardTitle: {
    flex: 1,
  },
  appName: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  permissionName: {
    fontSize: 11,
    color: COLORS.primary.main,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  cardFooter: {
    flexDirection: "row",
    gap: SPACING.SM,
  },
  actionBadge: {
    backgroundColor: COLORS.info + "20",
    borderRadius: 6,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 2,
  },
  actionBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.info,
    textTransform: "uppercase",
  },
  statusBadge: {
    borderRadius: 6,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 2,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.dark.text,
  },
  cardActions: {
    paddingRight: SPACING.MD,
    justifyContent: "center",
    gap: SPACING.SM,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: COLORS.dark.bg,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: COLORS.error + "15",
  },
  actionIcon: {
    fontSize: 14,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.LG,
  },
  loadingText: {
    marginTop: SPACING.MD,
    color: COLORS.dark.textMuted,
    fontSize: 14,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.MD,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    textAlign: "center",
    marginBottom: SPACING.LG,
  },
  emptyButton: {
    backgroundColor: COLORS.primary.main,
    borderRadius: 8,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.SM,
  },
  emptyButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000",
  },
  statsFooter: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
    backgroundColor: COLORS.dark.card,
  },
  statsText: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    textAlign: "center",
  },
});
