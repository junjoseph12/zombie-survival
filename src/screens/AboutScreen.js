import { View, Text, Image, Pressable, ScrollView, Linking } from 'react-native';
import styles from '../styles/AboutScreen.styles';

export default function AboutScreen({ onBack }) {
  const openGithub = () => {
    Linking.openURL('https://github.com/junjoseph12').catch((e) =>
      console.warn('Could not open link', e)
    );
  };

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.glowRed} />
      <View pointerEvents="none" style={styles.glowGreen} />

      <View style={styles.card}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.kicker}>INTEL & CREDITS</Text>
          <Text style={styles.title}>
            ABOUT <Text style={styles.titleAccent}>THE GAME</Text>
          </Text>

          <View style={styles.divider} />

          {/* Game Description */}
          <View style={styles.sectionBox}>
            <Text style={styles.sectionLabel}>MISSION BRIEF</Text>
            <Text style={styles.bodyText}>
              <Text style={styles.bold}>Zombie Survival</Text> is a fast-paced 3D arena survival
              shooter built with React Native and Three.js. Pick your survivor, dodge relentless
              waves of Walkers, Runners, and Tanks, and scavenge glowing weapon drops—from SMGs and
              Shotguns to Axes and Saw Bats—to push your kill count and survive as long as you can.
            </Text>
          </View>

          {/* Developer Card (GitHub link only) */}
          <View style={styles.devCard}>
            <View style={styles.devHeader}>
              <View style={styles.avatarWrap}>
                <Image
                  source={require('../../assets/profile.jpg')}
                  style={styles.avatar}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.devMeta}>
                <Text style={styles.devRole}>DEVELOPED BY</Text>
                <Text style={styles.devName}>superrsuaveee</Text>
                <Text style={styles.devHandle}>@junjoseph12</Text>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [styles.githubBtn, pressed && styles.pressed]}
              onPress={openGithub}
            >
              <Text style={styles.githubBtnText}>↗  VIEW GITHUB (junjoseph12)</Text>
            </Pressable>
          </View>
        </ScrollView>

        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          onPress={onBack}
        >
          <Text style={styles.backText}>←  BACK</Text>
        </Pressable>
      </View>
    </View>
  );
}