/**
 * Activity Monitor Screen
 * Displays permission access logs
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useActivityStore } from '@/store/activityStore';

export default function ActivityScreen() {
  const activityLogs = useActivityStore((state) => state.activityLogs);
  const isLoading = useActivityStore((state) => state.isLoading);
  const loadActivityLogs = useActivityStore((state) => state.loadActivityLogs);
  const refresh = useActivityStore((state) => state.refresh);
  const loadMore = useActivityStore((state) => state.loadMore);

  useEffect(() => {
    loadActivityLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Activity Log</Text>
      </View>

      <FlatList
        data={activityLogs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ActivityItem log={item} />}
        contentContainerStyle={styles.listContainer}
        onEndReached={() => loadMore()}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No activity logs</Text>
          </View>
        }
      />
    </View>
  );
}

function ActivityItem({ log }: { log: any }) {
  const getActionColor = (action: string) => {
    switch (action) {
      case 'GRANTED':
        return '#4CAF50';
      case 'DENIED':
        return '#F44336';
      case 'PROMPTED':
        return '#2196F3';
      default:
        return '#999999';
    }
  };

  return (
    <View style={styles.activityItem}>
      <View style={[styles.actionDot, { backgroundColor: getActionColor(log.actionTaken) }]} />
      <View style={styles.activityContent}>
        <Text style={styles.appName}>{log.appId || 'Unknown App'}</Text>
        <Text style={styles.permissionName}>{log.permissionId || 'Unknown Permission'}</Text>
        <Text style={styles.timestamp}>
          {new Date(log.timestamp).toLocaleString()}
        </Text>
      </View>
      <View style={[styles.actionBadge, { backgroundColor: getActionColor(log.actionTaken) }]}>
        <Text style={styles.actionBadgeText}>{log.actionTaken}</Text>
      </View>
    </View>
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
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#262626',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  actionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  appName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  permissionName: {
    fontSize: 12,
    color: '#2196F3',
    marginTop: 2,
  },
  timestamp: {
    fontSize: 11,
    color: '#999999',
    marginTop: 4,
  },
  actionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  actionBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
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
  },
});
