import React from 'react';
import { View, StyleSheet } from 'react-native';

interface SwipeableTabScreenProps {
  children: React.ReactNode;
  currentTab: 'index' | 'games' | 'progress' | 'profile';
}

export default function SwipeableTabScreen({ children, currentTab }: SwipeableTabScreenProps) {
  // Swipe navigation disabled by request; render children directly
  return <View style={styles.container}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});


