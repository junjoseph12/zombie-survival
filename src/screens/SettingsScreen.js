import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { settings, saveSettings } from '../settings';
import { updateMusic } from '../sounds';
import styles from '../styles/SettingsScreen.styles';

const ROWS = [
  ['MUSIC', 'music', [['ON', true], ['OFF', false]]],
  ['SFX AUDIO', 'sound', [['ON', true], ['OFF', false]]],
  ['DIFFICULTY', 'difficulty', [['EASY', 'Easy'], ['NORMAL', 'Normal'], ['HARD', 'Hard']]],
  ['CAMERA', 'camera', [['CLOSE', 'Close'], ['NORMAL', 'Normal'], ['FAR', 'Far']]],
];

export default function SettingsScreen({ onBack }) {
  const [, refresh] = useState(0);

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.glowGreen} />
      <View style={styles.card}>
        <Text style={styles.kicker}>SYSTEM CONFIG</Text>
        <Text style={styles.title}>SETTINGS</Text>

        <View style={styles.divider} />

        {ROWS.map(([label, key, options]) => (
          <View key={key} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.optionsGroup}>
              {options.map(([name, value]) => {
                const isActive = settings[key] === value;
                return (
                  <Pressable
                    key={name}
                    style={({ pressed }) => [
                      styles.option,
                      isActive && styles.active,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => {
                      saveSettings({ [key]: value });
                      updateMusic();
                      refresh((n) => n + 1);
                    }}
                  >
                    <Text style={[styles.text, isActive && styles.activeText]}>{name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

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