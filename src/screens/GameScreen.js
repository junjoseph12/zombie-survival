import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Animated, View, Text, TextInput, Image, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { playSound, setInGame } from '../sounds';
import { createEffects } from '../effects';
import SettingsScreen from './SettingsScreen';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Terrain } from '../terrain';
import { settings, saveSettings, DIFFICULTY, CAMERA } from '../settings';
import { collide, loadWorld, Environment } from '../environment';
import styles from '../styles/GameScreen.styles';

const TYPES = {
  zombie: { hp: 1, speed: 1, damage: 10, walk: 'Walk', attack: 'Idle_Attack' },
  zombieFast: { hp: 0.5, speed: 1.6, damage: 7, walk: 'Run', attack: 'Idle' },
  zombieTank: { hp: 3, speed: 0.65, damage: 18, walk: 'Walk', attack: 'Idle_Attack' },
};

const ZOMBIE_GUIDE = [
  {
    key: 'zombie',
    name: 'WALKER',
    tag: 'STANDARD',
    color: '#84cc16',
    image: require('../../assets/models/zombies/zombie.png'),
    stats: '1x HP • 1x SPD • 10 DMG',
    desc: 'Relentless shambler. Dangerous when swarming together.',
  },
  {
    key: 'zombieFast',
    name: 'RUNNER',
    tag: 'FAST THREAT',
    color: '#f59e0b',
    image: require('../../assets/models/zombies/zombie_fast.png'),
    stats: '0.5x HP • 1.6x SPD • 7 DMG',
    desc: 'Sprints straight at you. Take them out before they close in.',
  },
  {
    key: 'zombieTank',
    name: 'TANK',
    tag: 'HEAVY BRUTE',
    color: '#ef4444',
    image: require('../../assets/models/zombies/zombie_tank.png'),
    stats: '3x HP • 0.65x SPD • 18 DMG',
    desc: 'Massive durability and heavy hits. Keep your distance.',
  },
];

const typeOf = (i) =>
  i % 8 === 5 ? 'zombieTank' : i % 5 === 3 ? 'zombieFast' : 'zombie';

// Weapon stats + relative dropChance weight (higher = more common)
const WEAPONS = {
  Pistol: { label: 'Pistol', damage: 1, rate: 0.45, range: 8, ammo: Infinity, melee: false, dropChance: 0 },
  SMG: { label: 'SMG', damage: 1, rate: 0.14, range: 8, ammo: 90, melee: false, dropChance: 22 },
  Knife: { label: 'Knife', damage: 2, rate: 0.28, range: 2.3, ammo: 35, melee: true, dropChance: 18 },
  Guitar: { label: 'Guitar', damage: 3, rate: 0.5, range: 2.5, ammo: 20, melee: true, dropChance: 14 },
  WoodenBat_Barbed: { label: 'Barbed Bat', damage: 4, rate: 0.48, range: 2.6, ammo: 25, melee: true, dropChance: 12 },
  Spear: { label: 'Spear', damage: 3, rate: 0.45, range: 3.4, ammo: 25, melee: true, dropChance: 10 },
  Shotgun: { label: 'Shotgun', damage: 3, rate: 0.78, range: 6, ammo: 20, melee: false, dropChance: 9 },
  Axe: { label: 'Axe', damage: 4, rate: 0.55, range: 2.6, ammo: 25, melee: true, dropChance: 6 },
  Rifle: { label: 'Rifle', damage: 3, rate: 0.38, range: 11, ammo: 40, melee: false, dropChance: 6 },
  WoodenBat_Saw: { label: 'Saw Bat', damage: 5, rate: 0.52, range: 2.6, ammo: 20, melee: true, dropChance: 3 },
};

const DROP_KILL_CHANCE = 0.25;
const DROPS = Object.keys(WEAPONS).filter((w) => WEAPONS[w].dropChance > 0);
const PLAYER_PARTS = Object.keys(WEAPONS);
const MAX_ZOMBIES = 12;

function pickWeightedDrop() {
  const total = DROPS.reduce((sum, key) => sum + WEAPONS[key].dropChance, 0);
  let roll = Math.random() * total;
  for (const key of DROPS) {
    roll -= WEAPONS[key].dropChance;
    if (roll <= 0) return key;
  }
  return DROPS[0];
}

if (!global.navigator.userAgent) global.navigator.userAgent = 'ReactNative';

async function loadModel(source) {
  const asset = Asset.fromModule(source);
  await asset.downloadAsync();
  const bytes = await new File(asset.localUri).bytes();
  return new Promise((resolve, reject) =>
    new GLTFLoader().parse(bytes.buffer, '', resolve, reject)
  );
}

function makeActor(gltf) {
  const model = clone(gltf.scene);
  model.traverse((o) => (o.frustumCulled = false));
  const mixer = new THREE.AnimationMixer(model);
  let current = null;
  let currentName = '';
  const play = (name) => {
    if (name === currentName) return;
    const clip = gltf.animations.find((a) => a.name === name);
    if (!clip) return;
    const next = mixer.clipAction(clip);
    next.reset();
    if (name === 'Death') {
      next.setLoop(THREE.LoopOnce);
      next.clampWhenFinished = true;
    }
    next.fadeIn(0.15).play();
    current?.fadeOut(0.15);
    current = next;
    currentName = name;
  };
  return { model, mixer, play };
}

function spawn(level, delay, type) {
  const a = Math.random() * Math.PI * 2;
  return {
    x: Math.cos(a) * 14,
    z: Math.sin(a) * 14,
    type,
    hp: Math.ceil((2 + Math.ceil(level / 2)) * TYPES[type].hp),
    delay,
  };
}

const newGame = () => ({
  player: { x: 0, z: 0, angle: 0 },
  stick: { x: 0, y: 0 },
  fire: null,
  zombies: Array.from({ length: MAX_ZOMBIES }, (_, i) => spawn(1, i * 0.8, typeOf(i))),
  hp: 100,
  score: 0,
  time: 0,
  weapon: 'Pistol',
  ammo: Infinity,
  drop: null,
  nextDrop: 5,
  cooldown: 0,
  flash: 0,
  swingTime: 0,
  swingDuration: 0.24,
  hurtWait: 0,
  paused: true,
});

function makePickup(gltf) {
  const item = gltf.scene.clone();
  item.position.set(0, 0, 0);
  item.quaternion.identity();
  item.scale.set(1, 1, 1);
  const box = new THREE.Box3().setFromObject(item);
  const size = box.getSize(new THREE.Vector3());
  item.position.sub(box.getCenter(new THREE.Vector3()));
  const holder = new THREE.Group();
  holder.add(item);
  holder.scale.setScalar(1.3 / Math.max(size.x, size.y, size.z, 0.01));
  return holder;
}

// Native-updated tactical HUD (zero React re-render delay)
const HudOverlay = forwardRef(function HudOverlay(_, ref) {
  const barFillRef = useRef(null);
  const hpTextRef = useRef(null);
  const scoreTextRef = useRef(null);
  const waveTextRef = useRef(null);
  const weaponTextRef = useRef(null);
  const ammoTextRef = useRef(null);

  useImperativeHandle(ref, () => ({
    update({ hp, score, level, weapon, ammo }) {
      const weaponDef = WEAPONS[weapon] || WEAPONS.Pistol;
      const bulletText = ammo === Infinity ? '∞' : `${ammo}/${weaponDef.ammo}`;

      barFillRef.current?.setNativeProps({ style: { width: `${hp}%` } });
      hpTextRef.current?.setNativeProps({ text: `${hp}%` });
      scoreTextRef.current?.setNativeProps({ text: `💀 ${score}` });
      waveTextRef.current?.setNativeProps({ text: `☣ W${level}` });
      weaponTextRef.current?.setNativeProps({
        text: `${weaponDef.melee ? '🪓' : '🔫'} ${weaponDef.label.toUpperCase()}`,
      });
      ammoTextRef.current?.setNativeProps({
        text: weaponDef.melee ? `USES ${bulletText}` : `AMMO ${bulletText}`,
      });
    },
  }));

  return (
    <View style={styles.hud} pointerEvents="none">
      {/* Health Bar Card */}
      <View style={styles.hpCard}>
        <Text style={styles.heart}>♥</Text>
        <View style={styles.bar}>
          <View ref={barFillRef} style={[styles.fill, { width: '100%' }]} />
        </View>
        <TextInput
          ref={hpTextRef}
          editable={false}
          defaultValue="100%"
          style={[styles.hpText, styles.nativeInput]}
        />
      </View>

      {/* Kills & Wave Chips */}
      <View style={styles.statRow}>
        <View style={styles.statChip}>
          <TextInput
            ref={scoreTextRef}
            editable={false}
            defaultValue="💀 0"
            style={[styles.statChipText, styles.nativeInput]}
          />
        </View>
        <View style={[styles.statChip, styles.waveChip]}>
          <TextInput
            ref={waveTextRef}
            editable={false}
            defaultValue="☣ W1"
            style={[styles.waveChipText, styles.nativeInput]}
          />
        </View>
      </View>

      {/* Weapon & Ammo Chips */}
      <View style={styles.statRow}>
        <View style={styles.weaponChip}>
          <TextInput
            ref={weaponTextRef}
            editable={false}
            defaultValue="🔫 PISTOL"
            style={[styles.weaponText, styles.nativeInput]}
          />
        </View>
        <View style={styles.ammoBadge}>
          <TextInput
            ref={ammoTextRef}
            editable={false}
            defaultValue="AMMO ∞"
            style={[styles.ammoText, styles.nativeInput]}
          />
        </View>
      </View>
    </View>
  );
});

const projVec = new THREE.Vector3();

function World({ game, hudRef, dropLabelPos, onDropName, onDanger, onDead, models }) {
  const player = useMemo(() => makeActor(models.player), [models]);
  const horde = useMemo(
    () => Array.from({ length: MAX_ZOMBIES }, (_, i) => makeActor(models[typeOf(i)])),
    [models]
  );
  const pickups = useMemo(
    () => DROPS.map((name) => makePickup(models.weapons[name])),
    [models]
  );
  const weaponRestRot = useMemo(() => {
    const map = {};
    PLAYER_PARTS.forEach((name) => {
      const part = player.model.getObjectByName(name);
      if (part) map[name] = part.rotation.clone();
    });
    return map;
  }, [player]);

  const hero = useRef();
  const dropRing = useRef();
  const dropLight = useRef();
  const fx = useMemo(createEffects, []);
  const meshes = useRef([]);
  const lastHud = useRef({
    hp: 100,
    score: 0,
    level: 1,
    weapon: 'Pistol',
    ammo: Infinity,
    dropName: '',
    danger: false,
    dead: false,
  });

  useFrame(({ camera, size }, delta) => {
    const g = game.current;
    if (g.paused) return;
    const dt = Math.min(delta, 0.05);
    const p = g.player;

    const level = 1 + Math.floor(g.time / 20);
    const count = Math.min(4 + level * 2, MAX_ZOMBIES);

    let guide = null;

    if (g.hp > 0) {
      g.time += dt;
      const { x, y } = g.stick;
      p.x = Math.max(-19, Math.min(19, p.x + x * 5 * dt));
      p.z = Math.max(-19, Math.min(19, p.z + y * 5 * dt));
      if (x || y) p.angle = Math.atan2(x, y);
      collide(p, models.colliders);

      g.nextDrop -= dt;
      if (!g.drop && g.nextDrop <= 0) {
        const a = Math.random() * Math.PI * 2;
        g.drop = {
          type: pickWeightedDrop(),
          x: Math.max(-18, Math.min(18, p.x + Math.cos(a) * 5)),
          z: Math.max(-18, Math.min(18, p.z + Math.sin(a) * 5)),
          ttl: 18,
        };
      }
      if (g.drop) {
        collide(g.drop, models.colliders);
        g.drop.ttl -= dt;
        const taken = Math.hypot(p.x - g.drop.x, p.z - g.drop.z) < 1.1;
        if (taken) {
          g.weapon = g.drop.type;
          g.ammo = WEAPONS[g.weapon].ammo;
          playSound('pickup');
        }
        if (taken || g.drop.ttl <= 0) {
          g.drop = null;
          g.nextDrop = 9;
        }
      }

      const gun = WEAPONS[g.weapon];
      const hard = DIFFICULTY[settings.difficulty];
      const speed = Math.min(1.5 + level * 0.25, 4) * hard;
      const alive = [];
      g.hurtWait -= dt;
      g.zombies.slice(0, count).forEach((z) => {
        if (z.delay > 0) {
          z.delay -= dt;
          return;
        }
        collide(z, models.colliders);
        const dx = p.x - z.x;
        const dz = p.z - z.z;
        const d = Math.hypot(dx, dz);
        z.attacking = d <= 1.35;
        if (d > 1.05) {
          z.x += (dx / d) * speed * TYPES[z.type].speed * dt;
          z.z += (dz / d) * speed * TYPES[z.type].speed * dt;
        }
        if (z.attacking && g.hurtWait <= 0) {
          const dmg = (TYPES[z.type].damage + Math.floor(level / 2)) * hard;
          g.hp = Math.max(0, g.hp - dmg);
          g.hurtWait = 0.6;
          playSound('hurt');
          fx.bleed(p.x, p.z);
        }
        if (d < gun.range) alive.push({ z, d, angle: Math.atan2(-dx, -dz) });
      });

      g.cooldown -= dt;
      g.flash -= dt;
      g.swingTime = Math.max(0, g.swingTime - dt);
      alive.sort((a, b) => a.d - b.d);
      const fire = g.fire;
      const manual = fire && Math.hypot(fire.x, fire.y) > 0.4;
      const aim = manual ? Math.atan2(fire.x, fire.y) : alive[0]?.angle;
      if (fire && !gun.melee) {
        const angle = aim ?? p.angle;
        const length = manual ? gun.range : (alive[0]?.d ?? gun.range);
        guide = { x: p.x, z: p.z, angle, length };
      }
      if (fire && aim !== undefined) {
        p.angle = aim;
        if (g.cooldown <= 0) {
          g.cooldown = gun.rate;
          g.flash = 0.08;
          const spread = g.weapon === 'Shotgun' || gun.melee;
          const cone = alive.filter(
            (n) => Math.cos(n.angle - aim) > (spread ? 0.65 : 0.97)
          );
          const hits = spread ? cone : cone.slice(0, 1);
          const length = hits[0]?.d ?? gun.range;
          if (!gun.melee) {
            fx.shoot(p.x, p.z, aim, length, g.weapon === 'Shotgun');
            playSound(g.weapon === 'Shotgun' ? 'shotgun' : 'shot');
          } else {
            g.swingDuration = Math.min(0.28, gun.rate * 0.75);
            g.swingTime = g.swingDuration;
            playSound('hurt');
          }
          hits.forEach(({ z }) => {
            z.hp -= gun.damage;
            fx.bleed(z.x, z.z, z.hp <= 0);
            if (z.hp <= 0) {
              const dropX = z.x;
              const dropZ = z.z;
              Object.assign(z, spawn(level, 1, z.type));
              g.score += 1;
              playSound('kill');
              if (!g.drop && Math.random() < DROP_KILL_CHANCE) {
                g.drop = {
                  type: pickWeightedDrop(),
                  x: Math.max(-18, Math.min(18, dropX)),
                  z: Math.max(-18, Math.min(18, dropZ)),
                  ttl: 18,
                };
              }
            }
          });
          if (g.ammo !== Infinity) {
            g.ammo -= 1;
            if (g.ammo <= 0) {
              g.weapon = 'Pistol';
              g.ammo = Infinity;
            }
          }
        }
      }
    }

    const swingProgress =
      g.swingTime > 0 ? 1 - g.swingTime / g.swingDuration : 0;
    const swingArc =
      g.swingTime > 0 ? Math.sin(swingProgress * Math.PI) : 0;

    PLAYER_PARTS.forEach((name) => {
      const part = player.model.getObjectByName(name);
      if (!part) return;
      part.visible = name === g.weapon;
      const rest = weaponRestRot[name];
      if (part.visible && rest) {
        if (WEAPONS[name].melee && g.swingTime > 0) {
          part.rotation.set(rest.x - swingArc * 0.9, rest.y + swingArc * 1.4, rest.z);
        } else {
          part.rotation.copy(rest);
        }
      }
    });

    pickups.forEach((item, i) => {
      item.visible = g.drop?.type === DROPS[i];
      if (item.visible) {
        const bob = Math.sin(g.time * 4) * 0.14;
        item.position.set(g.drop.x, 0.95 + bob, g.drop.z);
        item.rotation.y += dt * 3;
      }
    });

    if (dropRing.current) {
      dropRing.current.visible = !!g.drop;
      if (g.drop) {
        const pulse = 1 + Math.sin(g.time * 6) * 0.14;
        dropRing.current.position.set(g.drop.x, 0.08, g.drop.z);
        dropRing.current.scale.set(pulse, pulse, 1);
      }
    }
    if (dropLight.current) {
      dropLight.current.visible = !!g.drop;
      if (g.drop) dropLight.current.position.set(g.drop.x, 1.5, g.drop.z);
    }

    const activeWeapon = WEAPONS[g.weapon];
    const kick = !activeWeapon.melee && g.flash > 0 ? g.flash * 1.8 : 0;
    const lunge = activeWeapon.melee ? swingArc * 0.45 : 0;
    hero.current.position.set(
      p.x + Math.sin(p.angle) * (lunge - kick),
      0,
      p.z + Math.cos(p.angle) * (lunge - kick)
    );
    hero.current.rotation.y =
      p.angle +
      (activeWeapon.melee && g.swingTime > 0
        ? Math.sin(swingProgress * Math.PI * 2) * 0.45
        : 0);

    fx.update(dt, guide);
    const moving = g.stick.x || g.stick.y;
    const meleeSwingClip =
      g.swingTime > 0 && activeWeapon.melee ? 'Sword_Slash' : null;
    player.play(
      g.hp <= 0 ? 'Death' : meleeSwingClip || (moving ? 'Run_Gun' : 'Idle_Gun')
    );
    player.mixer.update(dt);

    g.zombies.forEach((z, i) => {
      const m = meshes.current[i];
      m.visible = i < count && z.delay <= 0;
      m.position.set(z.x, 0, z.z);
      m.rotation.y = Math.atan2(p.x - z.x, p.z - z.z);
      const kind = TYPES[z.type];
      horde[i].play(g.hp > 0 && z.attacking ? kind.attack : kind.walk);
      horde[i].mixer.update(dt);
    });

    const zoom = CAMERA[settings.camera];
    camera.position.set(p.x, 7.5 * zoom, p.z + 6.5 * zoom);
    camera.lookAt(p.x, 0, p.z);
    camera.updateMatrixWorld();

    if (g.drop) {
      projVec.set(g.drop.x, 1.85, g.drop.z).project(camera);
      dropLabelPos.setValue({
        x: (projVec.x * 0.5 + 0.5) * size.width,
        y: (-projVec.y * 0.5 + 0.5) * size.height,
      });
    }

    const hpClamped = Math.max(0, Math.min(100, Math.ceil(g.hp)));
    const dropName = g.drop ? WEAPONS[g.drop.type].label : '';
    const danger = hpClamped < 35;
    const dead = hpClamped <= 0;
    const prev = lastHud.current;

    if (
      prev.hp !== hpClamped ||
      prev.score !== g.score ||
      prev.level !== level ||
      prev.weapon !== g.weapon ||
      prev.ammo !== g.ammo
    ) {
      prev.hp = hpClamped;
      prev.score = g.score;
      prev.level = level;
      prev.weapon = g.weapon;
      prev.ammo = g.ammo;
      hudRef.current?.update({
        hp: hpClamped,
        score: g.score,
        level,
        weapon: g.weapon,
        ammo: g.ammo,
      });

      if (g.score > (settings.bestKills || 0) || level > (settings.bestWave || 0)) {
        saveSettings({
          bestKills: Math.max(settings.bestKills || 0, g.score),
          bestWave: Math.max(settings.bestWave || 0, level),
        });
      }
    }
    if (prev.dropName !== dropName) {
      prev.dropName = dropName;
      onDropName(dropName);
    }
    if (prev.danger !== danger) {
      prev.danger = danger;
      onDanger(danger);
    }
    if (prev.dead !== dead) {
      prev.dead = dead;
      onDead(dead);
    }
  });

  return (
    <>
      <ambientLight intensity={1.1} color="#b8c4d0" />
      <directionalLight position={[5, 10, 5]} intensity={1.1} color="#ffd0b0" />
      <color attach="background" args={['#262a2e']} />
      <fog attach="fog" args={['#262a2e', 14, 44]} />
      <Terrain />
      <Environment models={models} />
      <group ref={hero}>
        <primitive object={player.model} />
      </group>
      {Array.from({ length: MAX_ZOMBIES }, (_, i) => (
        <group key={i} ref={(m) => (meshes.current[i] = m)}>
          <primitive object={horde[i].model} />
        </group>
      ))}
      {pickups.map((item, i) => (
        <primitive key={DROPS[i]} object={item} />
      ))}
      <mesh ref={dropRing} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.75, 1.05, 28]} />
        <meshBasicMaterial color="#facc15" transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <pointLight ref={dropLight} color="#fde047" intensity={2.2} distance={5} visible={false} />
      <primitive object={fx.group} />
    </>
  );
}

// Styled fixed-position dual joysticks with throttled move updates
function Controls({ game }) {
  const fingers = useRef({ left: null, right: null });
  const lastPos = useRef({ left: { x: 0, y: 0 }, right: { x: 0, y: 0 } });
  const size = useRef({ width: 0, height: 0 });
  const centers = useRef({ left: { x: 110, y: 0 }, right: { x: 0, y: 0 } });
  const anim = useRef({
    left: { base: new Animated.ValueXY(), knob: new Animated.ValueXY() },
    right: { base: new Animated.ValueXY(), knob: new Animated.ValueXY() },
  }).current;

  const setKnob = (side, dx, dy) => {
    anim[side].knob.setValue({ x: dx, y: dy });
  };

  const set = (side, value) => {
    if (side === 'left') game.current.stick = value ?? { x: 0, y: 0 };
    else game.current.fire = value;
  };

  const update = (side, t) => {
    const prev = lastPos.current[side];
    if (Math.hypot(t.x - prev.x, t.y - prev.y) < 2) return;
    lastPos.current[side] = { x: t.x, y: t.y };

    const c = centers.current[side];
    let dx = t.x - c.x;
    let dy = t.y - c.y;
    const d = Math.hypot(dx, dy);
    const reach = 40;
    if (d > reach) {
      dx = (dx / d) * reach;
      dy = (dy / d) * reach;
    }
    setKnob(side, dx, dy);
    const still = d < 6;
    set(side, { x: still ? 0 : dx / reach, y: still ? 0 : dy / reach });
  };

  const release = (side) => {
    fingers.current[side] = null;
    lastPos.current[side] = { x: -999, y: -999 };
    set(side, null);
    setKnob(side, 0, 0);
  };

  const forFingers = (touches, run) =>
    touches.forEach((t) => {
      ['left', 'right'].forEach((side) => {
        if (fingers.current[side] === t.id) run(side, t);
      });
    });

  const gesture = useMemo(
    () =>
      Gesture.Manual()
        .runOnJS(true)
        .onTouchesDown((e) => {
          e.changedTouches.forEach((t) => {
            const side = t.x < size.current.width / 2 ? 'left' : 'right';
            fingers.current[side] = t.id;
            lastPos.current[side] = { x: -999, y: -999 };
            update(side, t);
          });
        })
        .onTouchesMove((e) => forFingers(e.allTouches, update))
        .onTouchesUp((e) => forFingers(e.changedTouches, release))
        .onTouchesCancelled(() => ['left', 'right'].forEach(release)),
    []
  );

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={StyleSheet.absoluteFill}
        collapsable={false}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          size.current = { width, height };
          centers.current = {
            left: { x: 110, y: height - 100 },
            right: { x: width - 110, y: height - 100 },
          };
          anim.left.base.setValue({ x: 110 - 70, y: height - 100 - 70 });
          anim.right.base.setValue({ x: width - 110 - 70, y: height - 100 - 70 });
          setKnob('left', 0, 0);
          setKnob('right', 0, 0);
        }}
      >
        {['left', 'right'].map((side) => (
          <Animated.View
            key={side}
            pointerEvents="none"
            style={[
              styles.stick,
              side === 'right' && styles.stickFire,
              { transform: anim[side].base.getTranslateTransform() },
            ]}
          >
            <Animated.View
              style={[
                styles.knob,
                side === 'right' && styles.knobFire,
                { transform: anim[side].knob.getTranslateTransform() },
              ]}
            >
              <Text style={[styles.knobText, side === 'right' && styles.knobFireText]}>
                {side === 'right' ? 'FIRE' : 'MOVE'}
              </Text>
            </Animated.View>
          </Animated.View>
        ))}
      </View>
    </GestureDetector>
  );
}

export default function GameScreen({ onExit }) {
  const game = useRef(newGame());
  const hudRef = useRef(null);
  const dropLabelPos = useRef(new Animated.ValueXY({ x: -999, y: -999 })).current;
  const [dropName, setDropName] = useState('');
  const [danger, setDanger] = useState(false);
  const [dead, setDead] = useState(false);
  const [models, setModels] = useState(null);
  const [error, setError] = useState('');
  const [pause, setPause] = useState('intro');

  useEffect(() => {
    loadWorld(loadModel, settings.character)
      .then(setModels)
      .catch((e) => setError(String(e)));
  }, []);

  const openPause = () => {
    Object.assign(game.current, { paused: true, stick: { x: 0, y: 0 }, fire: null });
    setPause('menu');
  };
  const resume = () => {
    game.current.paused = false;
    setPause(null);
  };
  const restart = () => {
    const fresh = newGame();
    fresh.paused = false;
    game.current = fresh;
    setDropName('');
    setDanger(false);
    setDead(false);
    hudRef.current?.update({ hp: 100, score: 0, level: 1, weapon: 'Pistol', ammo: Infinity });
  };

  useEffect(() => {
    setInGame(true);
    return () => setInGame(false);
  }, []);

  return (
    <View style={styles.screen}>
      <Canvas camera={{ fov: 55 }}>
        {models && (
          <World
            game={game}
            hudRef={hudRef}
            dropLabelPos={dropLabelPos}
            onDropName={setDropName}
            onDanger={setDanger}
            onDead={setDead}
            models={models}
          />
        )}
      </Canvas>

      {/* Floating name label above highlighted ground drop */}
      {!!dropName && !pause && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.dropTag,
            {
              transform: [
                { translateX: Animated.subtract(dropLabelPos.x, 52) },
                { translateY: Animated.subtract(dropLabelPos.y, 26) },
              ],
            },
          ]}
        >
          <Text style={styles.dropTagText}>★ {dropName.toUpperCase()}</Text>
        </Animated.View>
      )}

      {danger && <View pointerEvents="none" style={styles.danger} />}
      {!pause && <Controls game={game} />}

      <HudOverlay ref={hudRef} />

      {!models && (
        <View style={styles.loadingPill}>
          <Text style={styles.loadingText}>{error || 'LOADING ARENA...'}</Text>
        </View>
      )}

      <Pressable
        style={({ pressed }) => [styles.menuBtn, pressed && styles.btnPressed]}
        onPress={openPause}
      >
        <Text style={styles.menuBtnText}>❚❚  PAUSE</Text>
      </Pressable>

      {/* Startup Briefing Modal */}
      {pause === 'intro' && (
        <View style={styles.over}>
          <View style={styles.introModal}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.introKicker}>FIELD BRIEFING</Text>
              <Text style={styles.introTitle}>HOW TO SURVIVE</Text>

              <View style={styles.mechanicsGrid}>
                <View style={styles.mechCard}>
                  <Text style={styles.mechTitle}>🕹 MOVE</Text>
                  <Text style={styles.mechDesc}>Left joystick to dodge and kite hordes.</Text>
                </View>
                <View style={styles.mechCard}>
                  <Text style={styles.mechTitle}>🎯 FIRE / SWING</Text>
                  <Text style={styles.mechDesc}>Hold right stick to auto-aim, drag to aim.</Text>
                </View>
                <View style={styles.mechCard}>
                  <Text style={styles.mechTitle}>★ DROPS</Text>
                  <Text style={styles.mechDesc}>Walk over glowing weapons to equip them.</Text>
                </View>
                <View style={styles.mechCard}>
                  <Text style={styles.mechTitle}>☣ WAVES</Text>
                  <Text style={styles.mechDesc}>Speed & threat escalate every 20 seconds.</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>ZOMBIE INTEL  •  SWIPE →</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.zombieScroll}
              >
                {ZOMBIE_GUIDE.map((z) => (
                  <View key={z.key} style={[styles.zombieCard, { borderColor: z.color }]}>
                    <View style={[styles.threatBadge, { backgroundColor: z.color }]}>
                      <Text style={styles.threatText}>{z.tag}</Text>
                    </View>
                    <View style={[styles.zombieThumb, { borderColor: z.color }]}>
                      <Image source={z.image} style={styles.zombieImage} resizeMode="contain" />
                    </View>
                    <Text style={[styles.zombieName, { color: z.color }]}>{z.name}</Text>
                    <Text style={styles.zombieStats}>{z.stats}</Text>
                    <Text style={styles.zombieDesc}>{z.desc}</Text>
                  </View>
                ))}
              </ScrollView>
            </ScrollView>

            <Pressable
              style={({ pressed }) => [
                styles.startButton,
                !models && { opacity: 0.5 },
                pressed && styles.btnPressed,
              ]}
              disabled={!models}
              onPress={resume}
            >
              <Text style={styles.startText}>{models ? '▶  START MISSION' : 'LOADING...'}</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Game Over Overlay */}
      {dead && !pause && (
        <View style={styles.over}>
          <View style={styles.deadModal}>
            <Text style={styles.deadKicker}>SIGNAL LOST</Text>
            <Text style={styles.deadTitle}>YOU DIED</Text>
            <View style={styles.deadBtnRow}>
              <Pressable
                style={({ pressed }) => [styles.restartBtn, pressed && styles.btnPressed]}
                onPress={restart}
              >
                <Text style={styles.restartText}>↻  TRY AGAIN</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.deadMenuBtn, pressed && styles.btnPressed]}
                onPress={onExit}
              >
                <Text style={styles.deadMenuText}>⌂  MAIN MENU</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Pause Modal */}
      {pause === 'menu' && (
        <View style={styles.over}>
          <View style={styles.modal}>
            <Text style={styles.modalKicker}>MISSION HOLD</Text>
            <Text style={styles.modalTitle}>PAUSED</Text>
            <Pressable
              style={({ pressed }) => [styles.modalPrimaryBtn, pressed && styles.btnPressed]}
              onPress={resume}
            >
              <Text style={styles.modalPrimaryText}>▶  RESUME</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.modalButton, pressed && styles.btnPressed]}
              onPress={() => setPause('settings')}
            >
              <Text style={styles.modalBtnText}>⚙  SETTINGS</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.modalButton, styles.exitBtn, pressed && styles.btnPressed]}
              onPress={onExit}
            >
              <Text style={[styles.modalBtnText, { color: '#fca5a5' }]}>✕  MAIN MENU</Text>
            </Pressable>
          </View>
        </View>
      )}

      {pause === 'settings' && (
        <View style={StyleSheet.absoluteFill}>
          <SettingsScreen onBack={() => setPause('menu')} />
        </View>
      )}
    </View>
  );
}