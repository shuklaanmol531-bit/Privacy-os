/**
 * Activity Logs Screen
 * Timeline of activities including:
 * - Policy created/deleted/updated
 * - Permission verification attempts
 * - User actions required
 * - Errors and unsupported operations
 */

import React, { useMemo, useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  SectionList,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "@/constants";
import {
  activityLogService,
  initializeSampleActivities,
  ActivityType,
  type ActivityLogEntryExtended,
} from "@/services/activityLog/activityLog";

type ActivityTypeFilter = ActivityType | "all";

export default function ActivityLogsScreen(): React.ReactElement {
  const [activities, setActivities] = useState<ActivityLogEntryExtended[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<ActivityTypeFilter>("all");

  // Initialize sample activities on first load
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        // Initialize with sample activities if empty
        if (activityLogService.getAllActivities().length === 0) {
          initializeSampleActivities();
        }
        const allActivities = activityLogService.getAllActivities();
        setActivities(allActivities);
        setIsLoading(false);
      } catch {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  // Filter and search activities using useMemo
  const filteredActivities = useMemo(() => {
    let filtered = [...activities];

    // Apply filter by activity type
    if (selectedFilter !== "all") {
      filtered = filtered.filter((a) => a.eventType === selectedFilter);
    }

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.message.toLowerCase().includes(query) ||
          a.applicationName?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [activities, searchQuery, selectedFilter]);

  // Group activities by date
  const groupedActivities = groupActivitiesByDate(filteredActivities);

  const handleClearAll = () => {
    if (confirm("Are you sure you want to clear all activity logs?")) {
      activityLogService.clearAllActivities();
      setActivities([]);
    }
  };

  const handleExportLogs = () => {
    // For now, just show a toast-like message
    alert("Export functionality coming in Phase 2");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Activity Logs</Text>
        <Text style={styles.subtitle}>Timeline of privacy operations</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary.main} />
          <Text style={styles.loadingText}>Loading activities...</Text>
        </View>
      ) : filteredActivities.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyTitle}>No activities found</Text>
          <Text style={styles.emptyText}>
            {searchQuery
              ? "Try adjusting your search query"
              : "No logs to display yet. Create policies to generate activity."}
          </Text>
        </View>
      ) : (
        <>
          {/* Search and Filter Bar */}
          <View style={styles.controlsSection}>
            {/* Search Input */}
            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search activities..."
                placeholderTextColor={COLORS.dark.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Text style={styles.clearIcon}>✕</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Filter Dropdown */}
            <View style={styles.filterContainer}>
              <FilterButton
                label="All"
                isActive={selectedFilter === "all"}
                onPress={() => setSelectedFilter("all")}
              />
              <FilterButton
                label="Policies"
                isActive={selectedFilter === ActivityType.POLICY_CREATED}
                onPress={() => setSelectedFilter(ActivityType.POLICY_CREATED)}
              />
              <FilterButton
                label="Verified"
                isActive={selectedFilter === ActivityType.PERMISSION_VERIFIED}
                onPress={() => setSelectedFilter(ActivityType.PERMISSION_VERIFIED)}
              />
              <FilterButton
                label="Errors"
                isActive={selectedFilter === ActivityType.ERROR_OCCURRED}
                onPress={() => setSelectedFilter(ActivityType.ERROR_OCCURRED)}
              />
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity style={styles.actionButton} onPress={handleExportLogs}>
                <Text style={styles.actionButtonText}>📤 Export</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.dangerButton]}
                onPress={handleClearAll}
              >
                <Text style={styles.dangerButtonText}>🗑️ Clear</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Timeline */}
          <View style={styles.timelineContainer}>
            <SectionList
              sections={groupedActivities}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ActivityTimelineItem activity={item} />
              )}
              renderSectionHeader={({ section: { title } }) => (
                <Text style={styles.dateHeader}>{title}</Text>
              )}
              scrollEnabled={false}
              contentContainerStyle={{ paddingBottom: SPACING.LG }}
            />
          </View>

          {/* Info Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Showing {filteredActivities.length} of {activities.length} activities
            </Text>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

/**
 * Activity Timeline Item Component
 */
function ActivityTimelineItem({ activity }: { activity: ActivityLogEntryExtended }) {
  const getActivityIcon = (eventType: string): string => {
    switch (eventType) {
      case ActivityType.POLICY_CREATED:
        return "✨";
      case ActivityType.POLICY_DELETED:
        return "🗑️";
      case ActivityType.POLICY_UPDATED:
        return "✏️";
      case ActivityType.PERMISSION_VERIFIED:
        return "✓";
      case ActivityType.PERMISSION_VERIFICATION_FAILED:
        return "✗";
      case ActivityType.USER_ACTION_REQUIRED:
        return "⏳";
      case ActivityType.ERROR_OCCURRED:
        return "⚠️";
      case ActivityType.UNSUPPORTED_OPERATION:
        return "❌";
      default:
        return "•";
    }
  };

  const getActivityColor = (eventType: string): string => {
    switch (eventType) {
      case ActivityType.POLICY_CREATED:
        return COLORS.success;
      case ActivityType.POLICY_DELETED:
        return COLORS.warning;
      case ActivityType.POLICY_UPDATED:
        return COLORS.info;
      case ActivityType.PERMISSION_VERIFIED:
        return COLORS.success;
      case ActivityType.PERMISSION_VERIFICATION_FAILED:
        return COLORS.error;
      case ActivityType.USER_ACTION_REQUIRED:
        return COLORS.warning;
      case ActivityType.ERROR_OCCURRED:
        return COLORS.error;
      case ActivityType.UNSUPPORTED_OPERATION:
        return COLORS.error;
      default:
        return COLORS.dark.textMuted;
    }
  };

  const activityColor = getActivityColor(activity.eventType);

  return (
    <View style={styles.timelineItem}>
      {/* Timeline dot and line */}
      <View style={styles.timelineIndicator}>
        <View style={[styles.timelineDot, { borderColor: activityColor }]}>
          <Text style={styles.timelineIcon}>{getActivityIcon(activity.eventType)}</Text>
        </View>
      </View>

      {/* Activity content */}
      <View style={styles.timelineContent}>
        <View style={styles.activityHeader}>
          <Text style={styles.activityMessage}>{activity.message}</Text>
          <Text style={styles.activityTime}>{formatTime(activity.timestamp)}</Text>
        </View>

        {/* Application name and permission if available */}
        <View style={styles.activityMetadata}>
          {activity.applicationName ? (
            <View style={styles.metadataTag}>
              <Text style={styles.metadataTagIcon}>📱</Text>
              <Text style={styles.metadataTagText}>{activity.applicationName}</Text>
            </View>
          ) : null}
          {activity.permissionName ? (
            <View style={styles.metadataTag}>
              <Text style={styles.metadataTagIcon}>🔐</Text>
              <Text style={styles.metadataTagText}>{activity.permissionName}</Text>
            </View>
          ) : null}
        </View>

        {/* Status badge */}
        <View style={[styles.statusBadge, { backgroundColor: activityColor + "20" }]}>
          <Text style={[styles.statusBadgeText, { color: activityColor }]}>
            {formatActivityType(activity.eventType)}
          </Text>
        </View>
      </View>
    </View>
  );
}

/**
 * Filter Button Component
 */
function FilterButton({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[
        styles.filterButton,
        isActive && styles.filterButtonActive,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.filterButtonText,
          isActive && styles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Helper function to group activities by date
 */
function groupActivitiesByDate(
  activities: ActivityLogEntryExtended[]
): {
  title: string;
  data: ActivityLogEntryExtended[];
}[] {
  const groups: Record<string, ActivityLogEntryExtended[]> = {};

  for (const activity of activities) {
    const date = new Date(activity.timestamp);
    const dateKey = date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
    });

    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(activity);
  }

  // Sort by date descending (newest first)
  return Object.entries(groups)
    .sort(([a], [b]) => {
      const dateA = new Date(a);
      const dateB = new Date(b);
      return dateB.getTime() - dateA.getTime();
    })
    .map(([title, data]) => ({
      title,
      data: data.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
    }));
}

/**
 * Helper function to format time
 */
function formatTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) {
    return "Just now";
  } else if (diffMins < 60) {
    return `${diffMins}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else if (diffDays < 7) {
    return `${diffDays}d ago`;
  } else {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
}

/**
 * Helper function to format activity type for display
 */
function formatActivityType(eventType: string): string {
  const typeMap: Record<string, string> = {
    [ActivityType.POLICY_CREATED]: "Policy Created",
    [ActivityType.POLICY_DELETED]: "Policy Deleted",
    [ActivityType.POLICY_UPDATED]: "Policy Updated",
    [ActivityType.PERMISSION_VERIFIED]: "Verified",
    [ActivityType.PERMISSION_VERIFICATION_FAILED]: "Verification Failed",
    [ActivityType.USER_ACTION_REQUIRED]: "Action Required",
    [ActivityType.ERROR_OCCURRED]: "Error",
    [ActivityType.UNSUPPORTED_OPERATION]: "Unsupported",
  };

  return typeMap[eventType] || "Activity";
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
    marginBottom: SPACING.XS,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.LG,
  },
  loadingText: {
    marginTop: SPACING.MD,
    fontSize: 14,
    color: COLORS.dark.textMuted,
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
  },
  controlsSection: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    paddingHorizontal: SPACING.MD,
    marginBottom: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: SPACING.SM,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.SM,
    fontSize: 14,
    color: COLORS.dark.text,
  },
  clearIcon: {
    fontSize: 16,
    color: COLORS.dark.textMuted,
  },
  filterContainer: {
    flexDirection: "row",
    marginBottom: SPACING.MD,
    gap: SPACING.SM,
  },
  filterButton: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    backgroundColor: COLORS.dark.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary.main,
    borderColor: COLORS.primary.main,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.dark.textMuted,
  },
  filterButtonTextActive: {
    color: "#000",
  },
  actionButtonsContainer: {
    flexDirection: "row",
    gap: SPACING.SM,
  },
  actionButton: {
    flex: 1,
    paddingVertical: SPACING.SM,
    backgroundColor: COLORS.dark.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    alignItems: "center",
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.dark.text,
  },
  dangerButton: {
    backgroundColor: COLORS.error + "20",
    borderColor: COLORS.error,
  },
  dangerButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.error,
  },
  timelineContainer: {
    flex: 1,
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  dateHeader: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary.light,
    textTransform: "uppercase",
    marginTop: SPACING.MD,
    marginBottom: SPACING.MD,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: SPACING.LG,
  },
  timelineIndicator: {
    width: 32,
    alignItems: "center",
    marginRight: SPACING.MD,
  },
  timelineDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.dark.card,
  },
  timelineIcon: {
    fontSize: 16,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    padding: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  activityHeader: {
    marginBottom: SPACING.SM,
  },
  activityMessage: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  activityTime: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },
  activityMetadata: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.SM,
    marginBottom: SPACING.SM,
  },
  metadataTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.dark.bg,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 4,
    borderRadius: 4,
  },
  metadataTagIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  metadataTagText: {
    fontSize: 11,
    color: COLORS.dark.textMuted,
  },
  statusBadge: {
    paddingHorizontal: SPACING.SM,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  footer: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },
});
