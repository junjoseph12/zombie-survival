import { useEffect, useRef } from 'react';
import { Animated, View, Text, Image } from 'react-native';
import styles from '../styles/LoadingScreen.styles';

export default function LoadingScreen() {
  const pulse = useRef(new Animated.Value(0.96)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.04,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.96,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.timing(progress, {
      toValue: 1,
      duration: 1800,
      useNativeDriver: false,
    }).start();
  }, [pulse, progress]);

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.glowRed} />
      <View pointerEvents="none" style={styles.glowGreen} />

      <Animated.View style={[styles.iconWrap, { transform: [{ scale: pulse }] }]}>
        <Image
          source={require('../../assets/app-icon.png')}
          style={styles.icon}
          resizeMode="cover"
        />
      </Animated.View>

      <Text style={styles.title}>
        ZOMBIE <Text style={styles.titleAccent}>SURVIVAL</Text>
      </Text>
      <Text style={styles.subtitle}>HOLD THE LINE</Text>

      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, { width: barWidth }]} />
      </View>
      <Text style={styles.loadingText}>INITIALIZING...</Text>
    </View>
  );
}