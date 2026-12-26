/**
 * App Scanner Screen
 * Scans installed apps and displays them with filtering and sorting
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
} from 'react-native';
import { useAppStore, AppSortOption } from '@/store/appStore';
import { InstalledApp } from '@/types/app';
import { appScanningService } from '@/services/appScanning';

export default function ScannerScreen() {
  const isScanning = useAppStore((state) => state.isScanning);
  const scanProgress = useAppStore((state) => state.scanProgress);
  const startScan = useAppStore((state) => state.startScan);
  const getFilteredApps = useAppStore((state) => state.getFilteredApps);
  const updateFilters = useAppStore((state) => state.updateFilters);
  const setSortBy = useAppStore((state) => state.setSortBy);
  const filters = useAppStore((state) => state.filters);
  const sortBy = useAppStore((state) => state.sortBy);
  const apps = useAppStore((state) => state.apps);

  const filteredApps = getFilteredApps();

  const handleScan = async () => {
    try {
      await startScan((progress) => {
        console.debug(`Scan progress: ${progress}%`);
      });
    } catch (error) {
      console.error('Scan failed:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>App Scanner</Text>
        <TouchableOpacity
          style={[styles.scanButton, isScanning && styles.scanButtonDisabled]}
          onPress={handleScan}
          disabled={isScanning}
        >
          <Text style={styles.scanButtonText}>
            {isScanning ? '🔄 Scanning...' : '🔍 Scan Apps'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Progress */}
      {isScanning && (
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${scanProgress}%` }]} />
          <Text style={styles.progressText}>{scanProgress}%</Text>
        </View>
      )}

      {/* Search and Filter */}
      <View style={styles.filterContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search apps..."
          placeholderTextColor="#999999"
          value={filters.searchQuery}
          onChangeText={(text) => updateFilters({ searchQuery: text })}
        />
        <View style={styles.filterButtons}>
          <SortButton label="Name" active={sortBy === 'name'} onPress={() => setSortBy('name')} />
          <SortButton label="Risk" active={sortBy === 'risk'} onPress={() => setSortBy('risk')} />
          <SortButton label="Perms" active={sortBy === 'permissions'} onPress={() => setSortBy('permissions')} />
        </View>
      </View>

      {/* App List */}
      <FlatList
        data={filteredApps}
        keyExtractor={(item) => item.packageId}
        renderItem={({ item }) => <AppListItem app={item} />}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          !isScanning ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {filteredApps.length === 0 && apps.length > 0
                  ? 'No apps match your filter'
                  : 'No apps scanned yet'}
              </Text>
              <Text style={styles.emptySubText}>Tap &quot;Scan Apps&quot; to get started</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

function SortButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.sortButton, active && styles.sortButtonActive]}
      onPress={onPress}
    >
      <Text style={[styles.sortButtonText, active && styles.sortButtonTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function AppListItem({ app }: { app: InstalledApp }) {
  const dangerousPerms = appScanningService.getDangerousPermissions(app.permissions || []);
  const riskLevel = dangerousPerms.length > 0 ? '🔴 High' : '🟢 Low';

  return (
    <TouchableOpacity style={styles.appItem} activeOpacity={0.7}>
      <View style={styles.appIcon}>
        <Text style={styles.appIconText}>📱</Text>
      </View>
      <View style={styles.appInfo}>
        <Text style={styles.appName}>{app.appName}</Text>
        <Text style={styles.appPackage}>{app.packageId}</Text>
        <Text style={styles.appPermCount}>
          {app.permissions?.length || 0} permissions
        </Text>
      </View>
      <View style={styles.appRisk}>
        <Text style={styles.riskText}>{riskLevel}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  scanButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  scanButtonDisabled: {
    backgroundColor: '#666666',
  },
  scanButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#2196F3',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#2196F3',
    marginTop: 4,
    textAlign: 'center',
  },
  filterContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  searchInput: {
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 10,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#333333',
  },
  sortButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  sortButtonText: {
    fontSize: 12,
    color: '#999999',
  },
  sortButtonTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  appItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#262626',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  appIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  appIconText: {
    fontSize: 20,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  appPackage: {
    fontSize: 12,
    color: '#999999',
    marginTop: 2,
  },
  appPermCount: {
    fontSize: 12,
    color: '#2196F3',
    marginTop: 2,
  },
  appRisk: {
    marginLeft: 10,
  },
  riskText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 14,
    color: '#999999',
    marginTop: 8,
    textAlign: 'center',
  },
});
