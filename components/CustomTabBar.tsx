import React, { useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import { Tabs } from 'expo-router';
import { Heart, Brain, Plus, Trophy, User, Home, Gamepad2, TrendingUp } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '@/constants/designSystem';

const { width } = Dimensions.get('window');

export default function CustomTabBar({ state, descriptors, navigation }: any) {
  const isHomeScreen = state.routes[state.index]?.name === 'index';
  const slideAnim = useRef(new Animated.Value(isHomeScreen ? 1 : 0)).current;

  useEffect(() => {
    if (isHomeScreen) {
      // Hide tab bar on home screen - slide down
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      // Show tab bar on other screens - slide up from bottom
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }
  }, [isHomeScreen, slideAnim]);

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 150], // Slide down off screen when hidden
  });

  const opacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  return (
    <Animated.View 
      style={[
        styles.tabBar,
        {
          transform: [{ translateY }],
          opacity,
        }
      ]}
    >
      <View style={styles.tabContainer}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel !== undefined 
            ? options.tabBarLabel 
            : options.title !== undefined 
            ? options.title 
            : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const getIcon = () => {
            switch (route.name) {
              case 'index':
                return <Home size={24} color={isFocused ? '#AB47BC' : '#9CA3AF'} />;
              case 'games':
                return <Gamepad2 size={24} color={isFocused ? '#AB47BC' : '#9CA3AF'} />;
              case 'progress':
                return <TrendingUp size={24} color={isFocused ? '#AB47BC' : '#9CA3AF'} />;
              case 'profile':
                return <User size={24} color={isFocused ? '#AB47BC' : '#9CA3AF'} />;
              default:
                return <Home size={24} color={isFocused ? '#AB47BC' : '#9CA3AF'} />;            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={styles.tabButton}
            >
              <View style={styles.tabIconContainer}>
                {getIcon()}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    paddingBottom: 34, // Safe area
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 30,
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    minWidth: 44,
  },
  tabIconContainer: {
    padding: 8,
    borderRadius: 30,
  },
});
