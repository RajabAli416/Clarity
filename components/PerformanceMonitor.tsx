import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/constants/designSystem';
import { textStyles } from '@/utils/textStyles';

interface PerformanceMonitorProps {
  label: string;
  startTime: number;
  threshold?: number; // Show warning if loading takes longer than this (ms)
}

export default function PerformanceMonitor({ 
  label, 
  startTime, 
  threshold = 1000 
}: PerformanceMonitorProps) {
  const [duration, setDuration] = useState(0);
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setDuration(elapsed);
      setIsSlow(elapsed > threshold);
    }, 100);

    return () => clearInterval(interval);
  }, [startTime, threshold]);

  // Only show in development
  if (__DEV__ && duration > 0) {
    return (
      <View style={[styles.container, isSlow && styles.slowContainer]}>
        <Text style={[styles.text, isSlow && styles.slowText]}>
          {label}: {duration}ms {isSlow && '⚠️'}
        </Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    right: 10,
    backgroundColor: colors.background.card,
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
    zIndex: 1000,
  },
  slowContainer: {
    backgroundColor: colors.semantic.warning,
    borderColor: colors.semantic.error,
  },
  text: {
    ...textStyles.caption,
    color: colors.text.secondary,
  },
  slowText: {
    color: colors.neutral.white,
    fontWeight: '600',
  },
});





































