/**
 * AI Privacy Assistant Screen
 * Chat-style interface for creating policies with natural language
 * - Chat-style conversation interface
 * - Suggested example prompts
 * - Natural language input field
 * - Conversation history
 * - Policy interpretation preview
 * - Confirmation button to save policy
 * - Smooth animations and transitions
 */
import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePolicyStore } from "@/store/policyStore";
import { COLORS, SPACING } from "@/constants";
import { PrivacyPolicy, PolicyStatus } from "@/types";
import { parseNaturalLanguagePolicy, findAppByName } from "@/utils/policyParser";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
  metadata?: {
    policyPreview?: Partial<PrivacyPolicy>;
    isLoading?: boolean;
    parseErrors?: string[];
  };
}

export default function AssistantScreen(): React.ReactElement {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pendingPolicy, setPendingPolicy] = useState<Partial<PrivacyPolicy> | null>(null);
  const [showingSuggested, setShowingSuggested] = useState(true);
  const scrollViewRef = useRef<any>(null);
  const addPolicy = usePolicyStore((state) => state.addPolicy);

  const suggestedPrompts = [
    "Don't allow ChatGPT to access my location",
    "Block Instagram from accessing my contacts",
    "Allow microphone access only when necessary",
    "Prevent Chrome from tracking my location",
    "Don't allow TikTok to read my photos",
  ];

  const handleSuggestedPrompt = (prompt: string) => {
    setInput(prompt);
    setShowingSuggested(false);
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setShowingSuggested(false);
    setInput("");
    setIsProcessing(true);

    // Parse the natural language input
    setTimeout(() => {
      const parseResult = parseNaturalLanguagePolicy(userMessage.text);

      if (parseResult.errors.length > 0 || !parseResult.appName || !parseResult.permission || !parseResult.action) {
        // Show error message asking for clarification
        const errorMessage: Message = {
          id: `msg-${Date.now() + 1}`,
          role: "assistant",
          text: `I need more information to create this policy.\n\n${parseResult.errors.join("\n")}\n\nPlease try again with more specific details.`,
          timestamp: new Date(),
          metadata: {
            parseErrors: parseResult.errors,
          },
        };

        setMessages((prev) => [...prev, errorMessage]);
        setIsProcessing(false);
        return;
      }

      // Find the app object
      const app = findAppByName(parseResult.appName);

      // Create a policy based on parsed input
      const mockPolicy: Partial<PrivacyPolicy> = {
        id: `policy-${Date.now()}`,
        naturalLanguageInput: userMessage.text,
        applicationId: app?.id || `app-unknown`,
        permission: parseResult.permission,
        action: parseResult.action,
        status: PolicyStatus.PENDING_VERIFICATION,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setPendingPolicy(mockPolicy);

      const assistantMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        text: `✓ I understood your request!

App: ${parseResult.appName}
Permission: ${parseResult.permission}
Action: ${parseResult.action}

Here's your policy preview. Review it below and confirm to save.`,
        timestamp: new Date(),
        metadata: {
          policyPreview: mockPolicy,
        },
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsProcessing(false);
    }, 1200);
  };

  const handleSavePolicy = async () => {
    if (!pendingPolicy) return;

    try {
      const policy: PrivacyPolicy = {
        id: pendingPolicy.id!,
        naturalLanguageInput: pendingPolicy.naturalLanguageInput!,
        applicationId: pendingPolicy.applicationId!,
        permission: pendingPolicy.permission!,
        action: pendingPolicy.action!,
        status: pendingPolicy.status!,
        createdAt: pendingPolicy.createdAt || new Date(),
        updatedAt: pendingPolicy.updatedAt || new Date(),
      };

      await addPolicy(policy);

      const confirmationMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        text: `✓ Policy saved successfully!\n\nYour privacy policy has been created. You can now apply the changes in your device settings or use the Policies tab to review and manage it.`,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, confirmationMessage]);
      setPendingPolicy(null);
    } catch (error) {
      const errorMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        text: `⚠️ Error saving policy\n\n${error instanceof Error ? error.message : "Something went wrong. Please try again."}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  const handleClearPolicy = () => {
    setPendingPolicy(null);
  };

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Privacy Assistant</Text>
        <Text style={styles.subtitle}>Describe the permissions you want to manage</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.length === 0 && showingSuggested ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>💬</Text>
              <Text style={styles.emptyTitle}>Start a conversation</Text>
              <Text style={styles.emptySubtitle}>Choose a suggestion or type your own privacy request</Text>

              <View style={styles.suggestionsContainer}>
                {suggestedPrompts.map((prompt, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.suggestedPrompt}
                    onPress={() => handleSuggestedPrompt(prompt)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.suggestedIcon}>→</Text>
                    <Text style={styles.suggestedText}>{prompt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.messagesList}>
              {messages.map((msg) => (
                <View key={msg.id} style={styles.messageWrapper}>
                  {msg.role === "assistant" && <Text style={styles.assistantAvatar}>🤖</Text>}
                  <View
                    style={[
                      styles.message,
                      msg.role === "user"
                        ? [styles.userMessage, { marginLeft: SPACING.XXL }]
                        : [styles.assistantMessage, { marginRight: SPACING.XXL }],
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        msg.role === "user" && styles.userMessageText,
                      ]}
                    >
                      {msg.text}
                    </Text>
                    <Text style={styles.messageTime}>
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>
                </View>
              ))}

              {/* Policy Preview */}
              {pendingPolicy && (
                <View style={styles.policyPreviewContainer}>
                  <View style={styles.policyPreviewHeader}>
                    <Text style={styles.policyPreviewTitle}>Policy Preview</Text>
                    <Text style={styles.policyPreviewIcon}>✓</Text>
                  </View>

                  <View style={styles.policyDetails}>
                    <DetailRow label="App" value={pendingPolicy.applicationId?.replace('app-', '') || "Unknown"} />
                    <DetailRow label="Permission" value={pendingPolicy.permission || "UNKNOWN"} />
                    <DetailRow label="Action" value={pendingPolicy.action || "UNKNOWN"} />
                  </View>

                  <View style={styles.policyActions}>
                    <TouchableOpacity
                      style={[styles.confirmButton, isProcessing && styles.buttonDisabled]}
                      onPress={handleSavePolicy}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <ActivityIndicator color="#000" size="small" />
                      ) : (
                        <Text style={styles.confirmButtonText}>✓ Save Policy</Text>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={handleClearPolicy}
                      disabled={isProcessing}
                    >
                      <Text style={styles.cancelButtonText}>✕ Discard</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {isProcessing && (
                <View style={styles.processingMessage}>
                  <ActivityIndicator color={COLORS.primary.main} size="small" />
                  <Text style={styles.processingText}>Processing your request...</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputArea}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Describe the permission rule you want..."
              placeholderTextColor={COLORS.dark.textMuted}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={500}
              editable={!isProcessing}
            />
            <Text style={styles.charCount}>{input.length}/500</Text>
          </View>
          <TouchableOpacity
            style={[styles.sendButton, (!input.trim() || isProcessing) && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={!input.trim() || isProcessing}
          >
            <Text style={styles.sendButtonIcon}>→</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }): React.ReactElement {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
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
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: SPACING.XXL,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.MD,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark.text,
    marginBottom: SPACING.SM,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.dark.textMuted,
    marginBottom: SPACING.XL,
  },
  suggestionsContainer: {
    width: "100%",
    gap: SPACING.SM,
  },
  suggestedPrompt: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    padding: SPACING.MD,
    flexDirection: "row",
    alignItems: "center",
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary.main,
  },
  suggestedIcon: {
    color: COLORS.primary.main,
    marginRight: SPACING.SM,
    fontWeight: "700",
  },
  suggestedText: {
    color: COLORS.dark.text,
    fontSize: 13,
    flex: 1,
  },
  messagesList: {
    gap: SPACING.SM,
  },
  messageWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: SPACING.SM,
  },
  assistantAvatar: {
    fontSize: 20,
    marginRight: SPACING.SM,
    marginBottom: 4,
  },
  message: {
    maxWidth: "85%",
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: 12,
  },
  userMessage: {
    backgroundColor: COLORS.primary.main,
  },
  assistantMessage: {
    backgroundColor: COLORS.dark.card,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  messageText: {
    color: COLORS.dark.text,
    fontSize: 13,
    lineHeight: 18,
  },
  userMessageText: {
    color: "#000",
  },
  messageTime: {
    fontSize: 10,
    color: COLORS.dark.textMuted,
    marginTop: SPACING.XS,
  },
  policyPreviewContainer: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    padding: SPACING.MD,
    marginVertical: SPACING.MD,
    borderWidth: 2,
    borderColor: COLORS.primary.main,
  },
  policyPreviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.MD,
    paddingBottom: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  policyPreviewTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primary.light,
  },
  policyPreviewIcon: {
    fontSize: 16,
    color: COLORS.primary.main,
  },
  policyDetails: {
    gap: SPACING.SM,
    marginBottom: SPACING.MD,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  detailLabel: {
    fontSize: 12,
    color: COLORS.dark.textMuted,
    fontWeight: "600",
  },
  detailValue: {
    fontSize: 12,
    color: COLORS.primary.light,
    fontWeight: "600",
  },
  policyActions: {
    gap: SPACING.SM,
  },
  confirmButton: {
    backgroundColor: COLORS.primary.main,
    paddingVertical: SPACING.SM,
    borderRadius: 8,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  confirmButtonText: {
    color: "#000",
    fontWeight: "700",
    fontSize: 13,
  },
  cancelButton: {
    backgroundColor: COLORS.dark.border,
    paddingVertical: SPACING.SM,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButtonText: {
    color: COLORS.dark.text,
    fontWeight: "600",
    fontSize: 13,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  processingMessage: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.MD,
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    padding: SPACING.MD,
    marginVertical: SPACING.SM,
  },
  processingText: {
    color: COLORS.dark.textMuted,
    fontSize: 13,
  },
  inputArea: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
    flexDirection: "row",
    gap: SPACING.SM,
    alignItems: "flex-end",
  },
  inputWrapper: {
    flex: 1,
  },
  input: {
    backgroundColor: COLORS.dark.card,
    color: COLORS.dark.text,
    borderRadius: 8,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    paddingTop: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    minHeight: 44,
    maxHeight: 100,
  },
  charCount: {
    fontSize: 10,
    color: COLORS.dark.textMuted,
    marginTop: 4,
    marginLeft: SPACING.SM,
  },
  sendButton: {
    backgroundColor: COLORS.primary.main,
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
  sendButtonIcon: {
    color: "#000",
    fontWeight: "700",
    fontSize: 18,
  },
});
