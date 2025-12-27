import React from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients } from '@/constants/designSystem';

const { width } = Dimensions.get('window');

interface SplashScreenProps {
  message?: string;
}

export default function SplashScreen({ message }: SplashScreenProps) {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradients.primary}
        style={styles.gradient}
      >
        <Image
          source={require('@/assets/images/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: width * 0.4,
    height: width * 0.4,
  },
});
