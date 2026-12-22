import { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, View, Text, Pressable } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber/native';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { CHARACTERS } from '../environment';
import { settings, saveSettings } from '../settings';
import styles from '../styles/MenuScreen.styles';

const WEAPON_MESHES = [
  'Axe', 'Guitar', 'Knife', 'Pistol', 'Rifle', 'Shotgun', 'SMG', 'Spear',
  'WoodenBat_Barbed', 'WoodenBat_Saw',
];

if (!global.navigator.userAgent) global.navigator.userAgent = 'ReactNative';

async function loadPreviewModel(source) {
  const asset = Asset.fromModule(source);
  await asset.downloadAsync();
  const bytes = await new File(asset.localUri).bytes();
  return new Promise((resolve, reject) =>
    new GLTFLoader().parse(bytes.buffer, '', resolve, reject)
  );
}

function SpinningCharacter({ gltf }) {
  const ref = useRef();
  const model = useMemo(() => {
    const m = clone(gltf.scene);
    m.traverse((obj) => {
      if (WEAPON_MESHES.includes(obj.name)) {
        obj.visible = false;
      }
    });
    return m;
  }, [gltf]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.85;
  });

  return (
    <group ref={ref} position={[0, -0.9, 0]} scale={1.18}>
      <primitive object={model} />
    </group>
  );
}

function CornerBrackets({ color = '#84cc16' }) {
  return (
    <>
      <View style={[styles.corner, styles.tl, { borderColor: color }]} />
      <View style={[styles.corner, styles.tr, { borderColor: color }]} />
      <View style={[styles.corner, styles.bl, { borderColor: color }]} />
      <View style={[styles.corner, styles.br, { borderColor: color }]} />
    </>
  );
}

export default function MenuScreen({ onPlay, onSettings, onAbout }) {
  const initialIndex = Math.max(
    0,
    CHARACTERS.findIndex((c) => c.id === settings.character)
  );
  const [index, setIndex] = useState(initialIndex);
  const [preview, setPreview] = useState(null);
  const [showExit, setShowExit] = useState(false);
  const current = CHARACTERS[index];

  useEffect(() => {
    const onBackPress = () => {
      setShowExit((prev) => !prev);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    let active = true;
    setPreview(null);
    loadPreviewModel(current.file)
      .then((gltf) => {
        if (active) setPreview(gltf);
      })
      .catch((e) => console.warn('Character preview failed:', e));
    return () => {
      active = false;
    };
  }, [current]);

  const change = (dir) => {
    const next = (index + dir + CHARACTERS.length) % CHARACTERS.length;
    setIndex(next);
    saveSettings({ character: CHARACTERS[next].id });
  };

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.glowRed} />
      <View pointerEvents="none" style={styles.glowGreen} />

      <View style={styles.header}>
        <View style={styles.statusPill}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>OUTBREAK ZONE • ACTIVE</Text>
        </View>
        <Text style={styles.title}>
          ZOMBIE <Text style={styles.titleAccent}>SURVIVAL</Text>
        </Text>
        <Text style={styles.subtitle}>HOLD THE LINE. SCAVENGE. STAY ALIVE.</Text>
      </View>

      <View style={styles.content}>
        {/* Left: Command Panel + Personal Records */}
        <View style={styles.menuCol}>
          <View style={styles.recordsRow}>
            <View style={styles.recordCard}>
              <Text style={styles.recordLabel}>HIGHEST KILLS</Text>
              <Text style={styles.recordValue}>💀 {settings.bestKills || 0}</Text>
            </View>
            <View style={[styles.recordCard, styles.recordWaveCard]}>
              <Text style={styles.recordLabel}>LONGEST WAVE</Text>
              <Text style={styles.recordWaveValue}>☣ W{settings.bestWave || 0}</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [styles.playBtn, pressed && styles.btnPressed]}
            onPress={onPlay}
          >
            <Text style={styles.playLabel}>▶  DEPLOY</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.btnPressed]}
            onPress={onSettings}
          >
            <Text style={styles.secondaryLabel}>⚙  SETTINGS</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.btnPressed]}
            onPress={onAbout}
          >
            <Text style={styles.secondaryLabel}>ℹ  ABOUT</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.exitBtn, pressed && styles.btnPressed]}
            onPress={() => setShowExit(true)}
          >
            <Text style={styles.exitLabel}>✕  EXIT</Text>
          </Pressable>
        </View>

        {/* Right: Character Pedestal */}
        <View style={styles.characterBox}>
          <View style={styles.canvasWrap}>
            <CornerBrackets />
            <Text style={styles.unitTag}>SURVIVOR {String(index + 1).padStart(2, '0')}</Text>
            <Canvas camera={{ position: [0, 0.78, 3.15], fov: 45 }}>
              <ambientLight intensity={1.3} />
              <directionalLight position={[3, 5, 4]} intensity={1.25} color="#fff5e6" />
              <pointLight position={[-2, 1, 2]} intensity={0.7} color="#84cc16" />
              {preview && <SpinningCharacter gltf={preview} />}
            </Canvas>
            <View pointerEvents="none" style={styles.pedestalGlow} />
          </View>

          <View style={styles.pickerRow}>
            <Pressable
              style={({ pressed }) => [styles.arrow, pressed && styles.btnPressed]}
              onPress={() => change(-1)}
            >
              <Text style={styles.arrowText}>‹</Text>
            </Pressable>
            <View style={styles.namePlate}>
              <Text style={styles.charName}>{current.name.toUpperCase()}</Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.arrow, pressed && styles.btnPressed]}
              onPress={() => change(1)}
            >
              <Text style={styles.arrowText}>›</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Exit Confirmation Modal */}
      {showExit && (
        <View style={styles.modalOverlay}>
          <View style={styles.exitModal}>
            <Text style={styles.exitKicker}>CONFIRM</Text>
            <Text style={styles.exitTitle}>EXIT GAME?</Text>
            <Text style={styles.exitDesc}>Are you sure you want to close Zombie Survival?</Text>
            <View style={styles.modalBtnRow}>
              <Pressable
                style={({ pressed }) => [styles.stayBtn, pressed && styles.btnPressed]}
                onPress={() => setShowExit(false)}
              >
                <Text style={styles.stayText}>CANCEL</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.confirmExitBtn, pressed && styles.btnPressed]}
                onPress={() => BackHandler.exitApp()}
              >
                <Text style={styles.confirmExitText}>EXIT</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}