/**
 * Onboarding Screen
 * Welcome and product introduction
 * - Explains product functionality
 * - Auto-detects platform (Android/iOS)
 * - Shows platform-specific limitations
 * - Introduces privacy policy creation
 * - Navigation to main app
 */
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  SafeAreaView,
} from "react-native";
import { router } from "expo-router";
import { COLORS, SPACING } from "@/constants";
import { usePolicyStore } from "@/store/policyStore";

type PlatformType = "android" | "ios" | "unknown";

export default function OnboardingScreen(): React.ReactElement {
  const [isAnimated, setIsAnimated] = useState(false);
  const completeOnboarding = usePolicyStore((state) => state.completeOnboarding);

  const getPlatformDetected = (): PlatformType => {
    if (Platform.OS === "android") {
      return "android";
    } else if (Platform.OS === "ios") {
      return "ios";
    }
    return "unknown";
  };

  const platformDetected = getPlatformDetected();

  useEffect(() => {
    // Trigger animation
    const timer = setTimeout(() => setIsAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleGetStarted = () => {
    completeOnboarding();
    router.replace("/(tabs)");
  };

  const getPlatformInfo = () => {
    switch (platformDetected) {
      case "android":
        return {
          icon: "🤖",
          name: "Android",
          info: "PRIVACY OS has full support for Android 6.0+. You can manage permissions for most applications.",
          limitations: [
            "Some system applications have restricted access",
            "Some permissions may require manual verification",
            "Background monitoring requires additional setup",
          ],
        };
      case "ios":
        return {
          icon: "🍎",
          name: "iOS",
          info: "PRIVACY OS has limited support for iOS. Apple restricts app discovery and permission management.",
          limitations: [
            "Cannot enumerate installed applications",
            "Cannot directly revoke app permissions",
            "Limited to system-level privacy settings",
            "Requires manual verification through Settings",
          ],
        };
      default:
        return {
          icon: "💻",
          name: "Web/Desktop",
          info: "PRIVACY OS works best on Android or iOS devices.",
          limitations: [
            "Some features may not be available on this platform",
            "Full functionality requires a mobile device",
          ],
        };
    }
  };

  const platform = getPlatformInfo();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo and Header */}
        <View style={[styles.header, isAnimated && styles.headerAnimated]}>
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>🔐</Text>
          </View>
          <Text style={styles.title}>PRIVACY OS</Text>
          <Text style={styles.tagline}>Your AI-Powered Privacy Manager</Text>
        </View>

        {/* Product Explanation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What is PRIVACY OS?</Text>
          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionText}>
              PRIVACY OS empowers you to define privacy policies in natural language and manage app
              permissions with precision.
            </Text>
            <Text style={styles.descriptionText}>
              Simply describe what you want—&quot;Block Instagram from accessing my
              contacts&quot;—and we&apos;ll guide you through the process.
            </Text>
          </View>
        </View>

        {/* Key Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Features</Text>
          <View style={styles.featureGrid}>
            <FeatureCard icon="🤖" title="AI Assistant" description="Natural language policy creation" />
            <FeatureCard icon="📊" title="Privacy Dashboard" description="See all your policies at a glance" />
            <FeatureCard icon="🛡️" title="Permission Control" description="Manage app permissions safely" />
            <FeatureCard icon="⚡" title="Quick Actions" description="Create policies in seconds" />
          </View>
        </View>

        {/* Platform Detection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Platform</Text>
          <View style={styles.platformCard}>
            <Text style={styles.platformIcon}>{platform.icon}</Text>
            <Text style={styles.platformName}>{platform.name}</Text>
            <Text style={styles.platformInfo}>{platform.info}</Text>

            {platform.limitations.length > 0 && (
              <View style={styles.limitationsSection}>
                <Text style={styles.limitationsTitle}>Platform Limitations</Text>
                {platform.limitations.map((limitation, idx) => (
                  <View key={idx} style={styles.limitationItem}>
                    <Text style={styles.limitationBullet}>•</Text>
                    <Text style={styles.limitationText}>{limitation}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Important Notice */}
        <View style={styles.section}>
          <View style={styles.warningCard}>
            <Text style={styles.warningTitle}>⚠️ Important</Text>
            <Text style={styles.warningText}>
              PRIVACY OS guides you through permission management but does not automatically block
              permissions. You must verify changes in your device settings.
            </Text>
            <Text style={styles.warningText}>
              All policy enforcement requires explicit user confirmation.
            </Text>
          </View>
        </View>

        {/* Privacy Policy */}
        <View style={styles.section}>
          <View style={styles.privacyCard}>
            <Text style={styles.privacyTitle}>Privacy First</Text>
            <Text style={styles.privacyText}>
              Your policies are stored locally on your device. PRIVACY OS never transmits your
              personal data or policy decisions to external servers without explicit consent.
            </Text>
          </View>
        </View>

        {/* CTA */}
        <View style={styles.ctaSection}>
          <Text style={styles.readyText}>Ready to take control of your privacy?</Text>
          <TouchableOpacity style={styles.ctaButton} onPress={handleGetStarted}>
            <Text style={styles.ctaButtonText}>Get Started</Text>
          </TouchableOpacity>
          <Text style={styles.ctaSubtext}>You can skip this anytime from Settings</Text>
        </View>

        <View style={{ height: SPACING.XXL }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}): React.ReactElement {
  return (
    <View style={styles.featureCard}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark.bg,
  },
  scrollContent: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.LG,
  },
  header: {
    alignItems: "center",
    marginBottom: SPACING.XXL,
    opacity: 0,
  },
  headerAnimated: {
    opacity: 1,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.dark.card,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.LG,
    borderWidth: 2,
    borderColor: COLORS.primary.main,
  },
  logo: {
    fontSize: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: COLORS.primary.light,
    fontWeight: "600",
  },
  section: {
    marginBottom: SPACING.XL,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.MD,
  },
  descriptionCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary.main,
    gap: SPACING.MD,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.dark.textMuted,
    lineHeight: 20,
  },
  featureGrid: {
    gap: SPACING.MD,
  },
  featureCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  featureIcon: {
    fontSize: 32,
    marginBottom: SPACING.SM,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.XS,
  },
  featureDescription: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    textAlign: "center",
  },
  platformCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.primary.main,
  },
  platformIcon: {
    fontSize: 48,
    marginBottom: SPACING.MD,
  },
  platformName: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.primary.light,
    marginBottom: SPACING.SM,
  },
  platformInfo: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: SPACING.LG,
  },
  limitationsSection: {
    width: "100%",
    paddingTop: SPACING.LG,
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
  },
  limitationsTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.dark.textMuted,
    textTransform: "uppercase",
    marginBottom: SPACING.SM,
  },
  limitationItem: {
    flexDirection: "row",
    marginBottom: SPACING.SM,
    alignItems: "flex-start",
  },
  limitationBullet: {
    color: COLORS.secondary.main,
    fontSize: 14,
    marginRight: SPACING.SM,
    fontWeight: "700",
  },
  limitationText: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    flex: 1,
    lineHeight: 16,
  },
  warningCard: {
    backgroundColor: "rgba(255, 193, 7, 0.1)",
    borderRadius: 12,
    padding: SPACING.LG,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.warning,
    marginBottom: SPACING.SM,
  },
  warningText: {
    fontSize: 13,
    color: COLORS.dark.text,
    lineHeight: 18,
    marginBottom: SPACING.SM,
  },
  privacyCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.LG,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.secondary.main,
  },
  privacyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.secondary.light,
    marginBottom: SPACING.SM,
  },
  privacyText: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    lineHeight: 18,
  },
  ctaSection: {
    alignItems: "center",
    marginTop: SPACING.XL,
    marginBottom: SPACING.XL,
  },
  readyText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.dark.text,
    marginBottom: SPACING.LG,
    textAlign: "center",
  },
  ctaButton: {
    backgroundColor: COLORS.primary.main,
    paddingHorizontal: SPACING.XXL,
    paddingVertical: SPACING.MD,
    borderRadius: 12,
    marginBottom: SPACING.MD,
    minWidth: 200,
    alignItems: "center",
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
  },
  ctaSubtext: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
  },
});
