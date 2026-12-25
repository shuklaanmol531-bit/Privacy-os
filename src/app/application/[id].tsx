/**
 * Application Details Screen
 * Display detailed information about a specific application
 * - Application icon and name
 * - Category badge
 * - Platform availability
 * - Supported permissions
 * - Quick action to create policy
 */

import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { findApplicationById, COLORS, SPACING, PERMISSION_METADATA } from "@/constants";
import { Application } from "@/types/application";

export default function ApplicationDetailsScreen(): React.ReactElement {
  const params = useLocalSearchParams<{ id: string }>();
  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (!params.id) {
          setError("Application ID not provided");
          setIsLoading(false);
          return;
        }

        const app = findApplicationById(params.id);
        if (!app) {
          setError("Application not found");
          setIsLoading(false);
          return;
        }

        setApplication(app);
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load application");
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [params.id]);

  const handleCreatePolicy = () => {
    if (application) {
      router.push(`/policy/create?appId=${application.id}` as any);
    }
  };

  const getPlatformName = (platform: string): string => {
    return platform === "ios" ? "iOS" : "Android";
  };

  const getPermissionInfo = (permission: string) => {
    return PERMISSION_METADATA[permission as keyof typeof PERMISSION_METADATA];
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
          <Text style={styles.loadingText}>Loading application...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !application) {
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
          <Text style={styles.errorText}>{error || "Application not found"}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        {/* Application Card */}
        <View style={styles.appHeaderCard}>
          <Text style={styles.appIcon}>{application.icon}</Text>
          <View style={styles.appHeaderContent}>
            <Text style={styles.appName}>{application.name}</Text>
            <View style={styles.appBadges}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>
                  {application.category.replace(/_/g, " ")}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Platform Availability */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available On</Text>
          <View style={styles.platformsContainer}>
            {application.platformAvailability.map((platform) => (
              <View key={platform} style={styles.platformItem}>
                <Text style={styles.platformIcon}>{platform === "ios" ? "🍎" : "🤖"}</Text>
                <Text style={styles.platformName}>{getPlatformName(platform)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Permissions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Permissions Used</Text>
          <View style={styles.permissionsContainer}>
            {application.supportedPermissions.length === 0 ? (
              <Text style={styles.emptyText}>No permissions required</Text>
            ) : (
              application.supportedPermissions.map((permission) => {
                const permInfo = getPermissionInfo(permission);
                return (
                  <View key={permission} style={styles.permissionItem}>
                    <View style={styles.permissionIconContainer}>
                      <Text style={styles.permissionIcon}>{permInfo?.icon || "📋"}</Text>
                    </View>
                    <View style={styles.permissionInfo}>
                      <Text style={styles.permissionName}>{permInfo?.label || permission}</Text>
                      <Text style={styles.permissionDescription} numberOfLines={2}>
                        {permInfo?.description}
                      </Text>
                    </View>
                    {permInfo?.dangerous && (
                      <View style={styles.dangerousBadge}>
                        <Text style={styles.dangerousBadgeText}>⚠️ Sensitive</Text>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Privacy Summary</Text>
          <Text style={styles.summaryText}>
            This application requests access to{" "}
            <Text style={styles.summaryHighlight}>
              {application.supportedPermissions.length} permission
              {application.supportedPermissions.length !== 1 ? "s" : ""}
            </Text>
            . You can create a privacy policy to control how this app accesses your sensitive data.
          </Text>
        </View>

        {/* CTA Button */}
        <TouchableOpacity style={styles.createButton} onPress={handleCreatePolicy} activeOpacity={0.8}>
          <Text style={styles.createButtonIcon}>✨</Text>
          <Text style={styles.createButtonText}>Create Policy for This App</Text>
          <Text style={styles.createButtonArrow}>→</Text>
        </TouchableOpacity>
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
  appHeaderCard: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.XL,
    backgroundColor: COLORS.dark.card,
    borderRadius: 16,
    padding: SPACING.LG,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  appIcon: {
    fontSize: 64,
    marginBottom: SPACING.MD,
  },
  appHeaderContent: {
    alignItems: "center",
    width: "100%",
  },
  appName: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  appBadges: {
    flexDirection: "row",
    gap: SPACING.SM,
  },
  categoryBadge: {
    backgroundColor: COLORS.primary.main + "20",
    borderRadius: 8,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.primary.main,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primary.main,
    textTransform: "capitalize",
  },
  section: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.XL,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.MD,
  },
  platformsContainer: {
    flexDirection: "row",
    gap: SPACING.MD,
  },
  platformItem: {
    flex: 1,
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    paddingVertical: SPACING.MD,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  platformIcon: {
    fontSize: 24,
    marginBottom: SPACING.SM,
  },
  platformName: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.dark.text,
  },
  permissionsContainer: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  emptyText: {
    padding: SPACING.LG,
    textAlign: "center",
    color: COLORS.dark.textMuted,
    fontSize: 13,
  },
  permissionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  permissionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: COLORS.dark.bg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.MD,
  },
  permissionIcon: {
    fontSize: 20,
  },
  permissionInfo: {
    flex: 1,
  },
  permissionName: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  permissionDescription: {
    fontSize: 11,
    color: COLORS.dark.textMuted,
    lineHeight: 14,
  },
  dangerousBadge: {
    backgroundColor: COLORS.error + "20",
    borderRadius: 6,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 2,
    marginLeft: SPACING.SM,
  },
  dangerousBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.error,
  },
  summaryCard: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.XL,
    backgroundColor: COLORS.secondary.main + "15",
    borderRadius: 12,
    padding: SPACING.LG,
    borderWidth: 1,
    borderColor: COLORS.secondary.main + "30",
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.secondary.light,
    marginBottom: SPACING.SM,
  },
  summaryText: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    lineHeight: 18,
  },
  summaryHighlight: {
    color: COLORS.secondary.light,
    fontWeight: "600",
  },
  createButton: {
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
  createButtonIcon: {
    fontSize: 18,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
  },
  createButtonArrow: {
    fontSize: 16,
    color: "#000",
    fontWeight: "700",
  },
});
