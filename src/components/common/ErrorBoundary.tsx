import React, { ReactNode, ErrorInfo } from 'react';
import { View as RNView, Text as RNText, ScrollView } from 'react-native';
import { Button } from './Button';

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: (error: Error, retry: () => void) => ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
};

/**
 * ErrorBoundary Component
 * 
 * Error boundary to catch and display component errors gracefully.
 * Prevents entire app crash and provides recovery mechanism.
 * 
 * @param children - Components to wrap
 * @param fallback - Optional custom error UI
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  retry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.retry);
      }

      return (
        <ScrollView
          className="flex-1 bg-slate-950 px-4 py-8"
          contentContainerStyle={{ paddingVertical: 32 }}
        >
          <RNView className="gap-4">
            <RNView className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 gap-3">
              <RNText className="text-lg font-bold text-red-300">
                Something went wrong
              </RNText>
              <RNText className="text-sm text-red-200">
                {this.state.error.message}
              </RNText>
              {__DEV__ && (
                <RNView className="mt-4 bg-slate-900 rounded-lg p-3 max-h-32 overflow-hidden">
                  <RNText className="text-xs text-slate-300 font-mono">
                    {this.state.error.stack?.slice(0, 300)}...
                  </RNText>
                </RNView>
              )}
            </RNView>
            <Button
              label="Try Again"
              variant="primary"
              onPress={this.retry}
            />
          </RNView>
        </ScrollView>
      );
    }

    return this.props.children;
  }
}
