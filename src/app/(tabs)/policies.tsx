/**
 * Policies Screen
 * Displays and manages privacy policies
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { usePolicyStore } from '@/store/policyStore';
import { PrivacyPolicy } from '@/types/policy';

export default function PoliciesScreen() {
  const policies = usePolicyStore((state) => state.policies);
  const loadPolicies = usePolicyStore((state) => state.loadPolicies);
  const selectPolicy = usePolicyStore((state) => state.selectPolicy);
  const deletePolicy = usePolicyStore((state) => state.deletePolicy);

  useEffect(() => {
    loadPolicies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Policies</Text>
        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>+ New Policy</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={policies}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PolicyCard
            policy={item}
            onPress={() => selectPolicy(item)}
            onDelete={() => deletePolicy(item.id)}
          />
        )}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No policies yet</Text>
            <Text style={styles.emptySubText}>Create your first policy to protect your privacy</Text>
          </View>
        }
      />
    </View>
  );
}

function PolicyCard({
  policy,
  onPress,
  onDelete,
}: {
  policy: PrivacyPolicy;
  onPress: () => void;
  onDelete: () => void;
}) {
  const actionColor = {
    ALLOW: '#4CAF50',
    BLOCK: '#F44336',
    ALLOW_ONCE: '#FF9800',
    ALLOW_ON_DEMAND: '#2196F3',
  }[policy.action] || '#999999';

  return (
    <TouchableOpacity style={styles.policyCard} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.policyHeader}>
        <View>
          <Text style={styles.policyApp}>{policy.applicationId}</Text>
          <Text style={styles.policyPermission}>{policy.permission}</Text>
        </View>
        <View style={[styles.actionBadge, { backgroundColor: actionColor }]}>
          <Text style={styles.actionText}>{policy.action}</Text>
        </View>
      </View>
      <Text style={styles.policyDescription}>{policy.naturalLanguageInput}</Text>
      <View style={styles.policyFooter}>
        <Text style={styles.policyStatus}>{policy.status}</Text>
        <TouchableOpacity onPress={onDelete}>
          <Text style={styles.deleteButton}>Delete</Text>
        </TouchableOpacity>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  addButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  policyCard: {
    backgroundColor: '#262626',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  policyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  policyApp: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  policyPermission: {
    fontSize: 12,
    color: '#2196F3',
    marginTop: 2,
  },
  actionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  actionText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  policyDescription: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 10,
    lineHeight: 16,
  },
  policyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  policyStatus: {
    fontSize: 11,
    color: '#FF9800',
    fontWeight: '500',
  },
  deleteButton: {
    fontSize: 11,
    color: '#F44336',
    fontWeight: '500',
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
  emptySubText: {
    fontSize: 14,
    color: '#999999',
    marginTop: 8,
    textAlign: 'center',
  },
});
