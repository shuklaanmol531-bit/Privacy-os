/**
 * Settings Screen
 * App configuration and information
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { mlService } from '@/services/mlService';
import Constants from 'expo-constants';

export default function SettingsScreen() {
  const [enableNotifications, setEnableNotifications] = React.useState(true);
  const mlStats = mlService.getModelStats();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      {/* App Info Section */}
      <Section title="App Information">
        <SettingItem
          label="App Version"
          value={Constants.expoConfig?.version || '1.0.0'}
        />
        <SettingItem
          label="Build Number"
          value={Constants.expoConfig?.version || '1'}
        />
      </Section>

      {/* ML Model Section */}
      <Section title="ML Model Status">
        <SettingItem
          label="Training Status"
          value={mlStats.isTrained ? '✅ Trained' : '⏳ Training'}
        />
        <SettingItem
          label="Training Examples"
          value={mlStats.trainingExamplesCount.toString()}
        />
        <SettingItem
          label="Confidence Threshold"
          value={(mlStats.confidenceThreshold * 100).toFixed(0) + '%'}
        />
      </Section>

      {/* Privacy Section */}
      <Section title="Privacy & Notifications">
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Permission Notifications</Text>
          <Switch
            value={enableNotifications}
            onValueChange={setEnableNotifications}
            trackColor={{ false: '#767577', true: '#81C784' }}
            thumbColor={enableNotifications ? '#4CAF50' : '#f4f3f4'}
          />
        </View>
      </Section>

      {/* Data Management Section */}
      <Section title="Data Management">
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>📥 Export Logs</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.dangerButton]}>
          <Text style={styles.buttonText}>🗑️ Clear All Data</Text>
        </TouchableOpacity>
      </Section>

      {/* About Section */}
      <Section title="About">
        <Text style={styles.description}>
          PrivacyOS is a production-grade privacy protection system that monitors app permissions and enforces personalized policies.
        </Text>
        <TouchableOpacity>
          <Text style={styles.link}>Privacy Policy →</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={styles.link}>Terms of Service →</Text>
        </TouchableOpacity>
      </Section>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Made with 🔒 for your privacy
        </Text>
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

function SettingItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Text style={styles.settingValue}>{value}</Text>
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
  section: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  settingValue: {
    fontSize: 14,
    color: '#999999',
  },
  button: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  description: {
    fontSize: 14,
    color: '#999999',
    lineHeight: 20,
    marginBottom: 12,
  },
  link: {
    fontSize: 14,
    color: '#2196F3',
    marginBottom: 8,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  footerText: {
    fontSize: 12,
    color: '#666666',
  },
});
