import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RovantaColors, RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[ErrorBoundary] Uncaught error:', error, info.componentStack);
  }

  private handleRecover = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  public render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Ionicons name="shield-half-outline" size={32} color={RovantaColors.accent} />
          </View>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{this.state.errorMessage}</Text>
          <Pressable
            onPress={this.handleRecover}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          >
            <Text style={styles.buttonText}>Reload Screen</Text>
          </Pressable>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RovantaColors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: RovantaSpacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: RovantaColors.bgCard,
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    borderColor: RovantaColors.border,
    padding: RovantaSpacing.xl,
    alignItems: 'center',
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: RovantaRadius.pill,
    backgroundColor: RovantaColors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: RovantaSpacing.md,
  },
  title: {
    ...RovantaTypography.title,
    color: RovantaColors.textPrimary,
    marginBottom: RovantaSpacing.xs,
    textAlign: 'center',
  },
  message: {
    ...RovantaTypography.body,
    color: RovantaColors.textSecondary,
    textAlign: 'center',
    marginBottom: RovantaSpacing.lg,
  },
  button: {
    backgroundColor: RovantaColors.accent,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: RovantaRadius.md,
    width: '100%',
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    ...RovantaTypography.label,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
