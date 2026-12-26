/**
 * Application Manager Screen
 * Browse and search through installed applications
 * - Searchable application catalogue
 * - Filter by category
 * - Application cards with icons and permissions
 * - Tap to view details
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useApplicationStore } from "@/store/applicationStore";
import { SAMPLE_APPLICATIONS, getAllCategories, COLORS, SPACING } from "@/constants";
import { ApplicationCategory } from "@/types/application";

export default function ApplicationManagerScreen(): React.ReactElement {
  const setApplications = useApplicationStore((state) => state.setApplications);
  const setSearchQuery = useApplicationStore((state) => state.setSearchQuery);
  const setSelectedCategory = useApplicationStore((state) => state.setSelectedCategory);
  const getFilteredApplications = useApplicationStore((state) => state.getFilteredApplications);
  const searchQuery = useApplicationStore((state) => state.searchQuery);
  const selectedCategory = useApplicationStore((state) => state.selectedCategory);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const categories = getAllCategories();
  const filteredApps = getFilteredApplications();

  useEffect(() => {
    // Initialize applications
    const timer = setTimeout(() => {
      try {
        setApplications(SAMPLE_APPLICATIONS);
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load applications");
        setIsLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [setApplications]);

  const handleCategoryFilter = (category: ApplicationCategory | null) => {
    setSelectedCategory(category);
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
  };

  const handleAppSelect = (appId: string) => {
    router.push(`/application/${appId}` as any);
  };

  const renderCategoryButton = (category: ApplicationCategory) => {
    const isSelected = selectedCategory === category;
    return (
      <TouchableOpacity
        key={category}
        style={[
          styles.categoryButton,
          isSelected && styles.categoryButtonActive,
        ]}
        onPress={() => handleCategoryFilter(isSelected ? null : category)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.categoryButtonText,
            isSelected && styles.categoryButtonTextActive,
          ]}
        >
          {category.replace(/_/g, " ")}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderApplicationCard = ({
    item,
  }: {
    item: (typeof SAMPLE_APPLICATIONS)[0];
  }) => (
    <TouchableOpacity
      style={styles.appCard}
      onPress={() => handleAppSelect(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        <Text style={styles.appIcon}>{item.icon}</Text>
        <View style={styles.appInfo}>
          <Text style={styles.appName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.appMeta}>
            <Text style={styles.appCategory}>
              {item.category.replace(/_/g, " ")}
            </Text>
            <Text style={styles.appPermissionCount}>
              {item.supportedPermissions.length} permissions
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.cardPlatforms}>
        {item.platformAvailability.map((platform) => (
          <Text key={platform} style={styles.platformBadge}>
            {platform === "ios" ? "🍎" : "🤖"}
          </Text>
        ))}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Applications</Text>
        <Text style={styles.headerSubtitle}>Browse and manage your apps</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search applications..."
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

      {/* Categories Filter */}
      <View style={styles.categoriesSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
          scrollEventThrottle={16}
        >
          <TouchableOpacity
            style={[
              styles.categoryButton,
              !selectedCategory && styles.categoryButtonActive,
            ]}
            onPress={() => handleCategoryFilter(null)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.categoryButtonText,
                !selectedCategory && styles.categoryButtonTextActive,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>
          {categories.map((category) => renderCategoryButton(category))}
        </ScrollView>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary.main} />
          <Text style={styles.loadingText}>Loading applications...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : filteredApps.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyIcon}>📱</Text>
          <Text style={styles.emptyTitle}>No applications found</Text>
          <Text style={styles.emptyText}>
            {searchQuery
              ? "Try adjusting your search"
              : "Try selecting a different category"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredApps}
          renderItem={renderApplicationCard}
          keyExtractor={(item: { id: string }) => item.id}
          contentContainerStyle={styles.listContent}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Stats Footer */}
      {!isLoading && !error && (
        <View style={styles.statsFooter}>
          <Text style={styles.statsText}>
            Showing {filteredApps.length} of {SAMPLE_APPLICATIONS.length} apps
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark.bg,
  },
  header: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
    paddingBottom: SPACING.LG,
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
  searchContainer: {
    marginHorizontal: SPACING.LG,
    marginBottom: SPACING.LG,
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
  categoriesSection: {
    marginBottom: SPACING.LG,
  },
  categoriesScroll: {
    paddingHorizontal: SPACING.LG,
    gap: SPACING.SM,
  },
  categoryButton: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: 20,
    backgroundColor: COLORS.dark.card,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary.main,
    borderColor: COLORS.primary.main,
  },
  categoryButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.dark.textMuted,
    textTransform: "capitalize",
  },
  categoryButtonTextActive: {
    color: "#000",
  },
  listContent: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    gap: SPACING.MD,
  },
  appCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.MD,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  cardContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  appIcon: {
    fontSize: 32,
    marginRight: SPACING.MD,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  appMeta: {
    flexDirection: "row",
    gap: SPACING.SM,
  },
  appCategory: {
    fontSize: 11,
    color: COLORS.primary.main,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  appPermissionCount: {
    fontSize: 11,
    color: COLORS.dark.textMuted,
  },
  cardPlatforms: {
    flexDirection: "row",
    gap: SPACING.SM,
  },
  platformBadge: {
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
