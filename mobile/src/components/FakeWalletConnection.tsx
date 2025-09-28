import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { NeoButton } from './ui/NeoButton';
import { NeoCard } from './ui/NeoCard';
import { colors } from '../utils/colors';
import { typography } from '../utils/typography';
import { TESTNET_CONFIG } from '../config/testnet-config';

interface FakeWalletConnectionProps {
  visible: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}

export const FakeWalletConnection: React.FC<FakeWalletConnectionProps> = ({
  visible,
  onSuccess,
  onCancel,
}) => {
  const [step, setStep] = useState<'connecting' | 'success'>('connecting');
  const [progress] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));

  useEffect(() => {
    if (visible) {
      // Reset state when modal opens
      setStep('connecting');
      
      // Start animations
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
      ]).start();

      // Simulate connection process
      const timer = setTimeout(() => {
        setStep('success');
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const handleSuccess = () => {
    onSuccess();
    setStep('connecting'); // Reset for next time
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <NeoCard style={styles.card}>
            {step === 'connecting' ? (
              <View style={styles.connectingContent}>
                <View style={styles.iconContainer}>
                  <Text style={styles.walletIcon}>🔗</Text>
                  <ActivityIndicator 
                    size="large" 
                    color={colors.primary} 
                    style={styles.spinner}
                  />
                </View>
                
                <Text style={styles.title}>Connecting Wallet...</Text>
                <Text style={styles.subtitle}>
                  Establishing secure connection to your wallet
                </Text>
                
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <Animated.View
                      style={[
                        styles.progressFill,
                        {
                          width: progress.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', '100%'],
                          }),
                        },
                      ]}
                    />
                  </View>
                </View>
                
                <View style={styles.stepsContainer}>
                  <Text style={styles.stepText}>🔍 Detecting wallet...</Text>
                  <Text style={styles.stepText}>🤝 Requesting connection...</Text>
                  <Text style={styles.stepText}>✅ Verifying credentials...</Text>
                </View>

                <NeoButton
                  title="Cancel"
                  onPress={onCancel}
                  variant="outline"
                  size="medium"
                  style={styles.cancelButton}
                />
              </View>
            ) : (
              <View style={styles.successContent}>
                <View style={styles.successIconContainer}>
                  <Text style={styles.successIcon}>🎉</Text>
                </View>
                
                <Text style={styles.successTitle}>Wallet Connected!</Text>
                <Text style={styles.successMessage}>
                  Successfully connected to your Hedera testnet wallet
                </Text>
                
                <View style={styles.walletDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Address:</Text>
                    <Text style={styles.detailValue}>
                      {TESTNET_CONFIG.EVM_ADDRESS.slice(0, 6)}...{TESTNET_CONFIG.EVM_ADDRESS.slice(-4)}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Balance:</Text>
                    <Text style={styles.detailValue}>10.5 HBAR</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Network:</Text>
                    <Text style={styles.detailValue}>Hedera Testnet</Text>
                  </View>
                </View>
                
                <NeoButton
                  title="🎮 Start Challenge"
                  onPress={handleSuccess}
                  variant="electric"
                  size="large"
                  style={styles.startButton}
                />
              </View>
            )}
          </NeoCard>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 400,
  },
  card: {
    padding: 32,
  },
  connectingContent: {
    alignItems: 'center',
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  walletIcon: {
    fontSize: 64,
    textAlign: 'center',
  },
  spinner: {
    position: 'absolute',
    top: 50,
    left: 50,
    transform: [{ translateX: -12 }, { translateY: -12 }],
  },
  title: {
    ...typography.heading2,
    color: colors.foreground,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginBottom: 32,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 24,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.muted,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  stepsContainer: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  stepText: {
    ...typography.caption,
    color: colors.mutedForeground,
  },
  cancelButton: {
    width: '100%',
  },
  successContent: {
    alignItems: 'center',
  },
  successIconContainer: {
    marginBottom: 24,
  },
  successIcon: {
    fontSize: 80,
    textAlign: 'center',
  },
  successTitle: {
    ...typography.heading1,
    color: colors.success,
    marginBottom: 16,
    textAlign: 'center',
  },
  successMessage: {
    ...typography.body,
    color: colors.foreground,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  walletDetails: {
    width: '100%',
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    ...typography.body,
    color: colors.mutedForeground,
  },
  detailValue: {
    ...typography.body,
    color: colors.foreground,
    fontWeight: '600',
  },
  startButton: {
    width: '100%',
  },
});
