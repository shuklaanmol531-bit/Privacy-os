/**
 * App Detail Modal
 * Shows detailed information about an app including permissions and policies
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAppStore } from '@/store/appStore';
import { usePolicyStore } from '@/store/policyStore';
import { appScanningService } from '@/services/appScanning';

export default function AppDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const selectedApp = useAppStore((state) => state.selectedApp);
  const apps = useAppStore((state) => state.apps);
  const getPoliciesForApp = usePolicyStore((state) => state.getPoliciesForApp);

  const app = selectedApp || apps.find((a) => a.packageId === id);
  const policies = app ? getPoliciesForApp(app.packageId) : [];
  const dangerousPerms = app ? appScanningService.getDangerousPermissions(app.permissions || []) : [];

  if (!app) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>App not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Close Button */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => router.back()}
      >
        <Text style={styles.closeButtonText}>✕</Text>
      </TouchableOpacity>

      {/* App Header */}
      <View style={styles.header}>
        <View style={styles.appIcon}>
          <Text style={styles.appIconText}>📱</Text>
        </View>
        <View style={styles.appHeaderInfo}>
          <Text style={styles.appName}>{app.appName}</Text>
          <Text style={styles.appVersion}>{app.version || 'Unknown'}</Text>
          <Text style={styles.appPackage}>{app.packageId}</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <StatBox label="Permissions" value={(app.permissions?.length || 0).toString()} />
        <StatBox label="Risk" value={dangerousPerms.length > 0 ? '🔴' : '🟢'} />
        <StatBox label="Category" value={appScanningService.categorizeApp(app)} />
      </View>

      {/* Permissions Section */}
      <Section title={`Permissions (${app.permissions?.length || 0})`}>
        {app.permissions?.map((perm) => {
          const riskLevel = appScanningService.getPermissionRiskLevel(perm);
          const riskColor = {
            critical: '#F44336',
            high: '#FF9800',
            medium: '#FFC107',
            low: '#4CAF50',
          }[riskLevel];

          return (
            <View key={perm} style={styles.permissionItem}>
              <View style={styles.permissionInfo}>
                <Text style={styles.permissionName}>{perm}</Text>
                <Text style={[styles.riskBadge, { color: riskColor }]}>
                  {riskLevel.toUpperCase()}
                </Text>
              </View>
            </View>
          );
        })}
      </Section>

      {/* Policies Section */}
      <Section title={`Policies (${policies.length})`}>
        {policies.length > 0 ? (
          policies.map((policy) => (
            <View key={policy.id} style={styles.policyItem}>
              <Text style={styles.policyPermission}>{policy.permission}</Text>
              <Text style={[styles.policyAction, { color: '#2196F3' }]}>
                {policy.action}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.noPoliciesText}>No policies set for this app</Text>
        )}
      </Section>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.createPolicyButton}>
          <Text style={styles.createPolicyButtonText}>+ Create Policy</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    alignItems: 'flex-start',
  },
  appIcon: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#262626',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  appIconText: {
    fontSize: 32,
  },
  appHeaderInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  appVersion: {
    fontSize: 12,
    color: '#999999',
    marginTop: 2,
  },
  appPackage: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#262626',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#999999',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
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
  permissionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#262626',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  permissionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flex: 1,
    alignItems: 'center',
  },
  permissionName: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  riskBadge: {
    fontSize: 11,
    fontWeight: '600',
  },
  policyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#262626',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  policyPermission: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  policyAction: {
    fontSize: 12,
    fontWeight: '600',
  },
  noPoliciesText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  actionButtons: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 30,
  },
  createPolicyButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  createPolicyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  errorText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 50,
  },
});
