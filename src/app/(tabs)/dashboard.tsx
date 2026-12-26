/**
 * Dashboard Screen
 * Displays summary statistics and quick actions
 * - App monitoring stats
 * - Active policies count
 * - Recent activity feed
 * - Quick action buttons
 */

import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useAppStore } from '@/store/appStore';
import { usePolicyStore } from '@/store/policyStore';
import { useActivityStore } from '@/store/activityStore';
import { policyService } from '@/services/policyService';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const [dashboardStats, setDashboardStats] = useState({
    totalApps: 0,
    totalPolicies: 0,
    verifiedPolicies: 0,
    recentLogs: [] as any[],
  });
  const [refreshing, setRefreshing] = useState(false);

  const apps = useAppStore((state) => state.apps);
  const policies = usePolicyStore((state) => state.policies);
  const activityLogs = useActivityStore((state) => state.activityLogs);

  useEffect(() => {
    const loadData = async () => {
      try {
        const stats = await policyService.getDashboardStats();

        setDashboardStats({
          totalApps: apps.length,
          totalPolicies: stats.totalPolicies,
          verifiedPolicies: stats.verifiedPolicies,
          recentLogs: activityLogs.slice(0, 5),
        });
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      }
    };

    loadData();
  }, [apps.length, policies.length, activityLogs.length]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const stats = await policyService.getDashboardStats();
      setDashboardStats({
        totalApps: apps.length,
        totalPolicies: stats.totalPolicies,
        verifiedPolicies: stats.verifiedPolicies,
        recentLogs: activityLogs.slice(0, 5),
      });
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>PrivacyOS</Text>
        <Text style={styles.subtitle}>Privacy Protection Dashboard</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        <StatCard
          title="Apps Monitored"
          value={dashboardStats.totalApps.toString()}
          color="#2196F3"
        />
        <StatCard
          title="Policies Active"
          value={dashboardStats.totalPolicies.toString()}
          color="#4CAF50"
        />
        <StatCard
          title="Verified"
          value={dashboardStats.verifiedPolicies.toString()}
          color="#FF9800"
        />
        <StatCard
          title="ML Model"
          value="Active"
          color="#9C27B0"
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionButtons}>
          <QuickActionButton
            label="Scan Apps"
            icon="📱"
            onPress={() => {}}
          />
          <QuickActionButton
            label="Create Policy"
            icon="🛡️"
            onPress={() => {}}
          />
          <QuickActionButton
            label="View Logs"
            icon="📋"
            onPress={() => {}}
          />
          <QuickActionButton
            label="Settings"
            icon="⚙️"
            onPress={() => {}}
          />
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {dashboardStats.recentLogs.length > 0 ? (
          dashboardStats.recentLogs.map((log, index) => (
            <ActivityLogItem key={index} log={log} />
          ))
        ) : (
          <Text style={styles.emptyText}>No recent activity</Text>
        )}
      </View>

      {/* Info Card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>🔒 Your Privacy is Protected</Text>
        <Text style={styles.infoText}>
          PrivacyOS actively monitors and controls app permissions based on your policies.
        </Text>
      </View>
    </ScrollView>
  );
}

function StatCard({ title, value, color }: { title: string; value: string; color: string }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{title}</Text>
    </View>
  );
}

function QuickActionButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.actionButton}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function ActivityLogItem({ log }: { log: any }) {
  return (
    <View style={styles.logItem}>
      <View style={styles.logIconContainer}>
        <Text style={styles.logIcon}>📌</Text>
      </View>
      <View style={styles.logContent}>
        <Text style={styles.logTitle}>{log.appId || 'Unknown'}</Text>
        <Text style={styles.logTime}>
          {new Date(log.timestamp).toLocaleTimeString()}
        </Text>
      </View>
      <View style={[styles.logBadge, { backgroundColor: '#E8F5E9' }]}>
        <Text style={[styles.logBadgeText, { color: '#4CAF50' }]}>
          {log.actionTaken || 'LOGGED'}
        </Text>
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
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#999999',
    marginTop: 4,
  },
  statsGrid: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  statCard: {
    backgroundColor: '#262626',
    borderRadius: 12,
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 10,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: (width - 50) / 2,
    backgroundColor: '#262626',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#262626',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  logIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logIcon: {
    fontSize: 20,
  },
  logContent: {
    flex: 1,
  },
  logTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  logTime: {
    fontSize: 12,
    color: '#999999',
    marginTop: 2,
  },
  logBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  logBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  infoCard: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 30,
    backgroundColor: '#1A73E8',
    borderRadius: 12,
    padding: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#E3F2FD',
    lineHeight: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 20,
  },
});
