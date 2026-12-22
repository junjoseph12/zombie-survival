import { useMemo } from 'react';
import * as THREE from 'three';

export const CHARACTERS = [
  { id: 'lis', name: 'Lis', file: require('../assets/models/characters/Characters_Lis.gltf') },
  { id: 'matt', name: 'Matt', file: require('../assets/models/characters/Characters_Matt.gltf') },
  { id: 'sam', name: 'Sam', file: require('../assets/models/characters/Characters_Sam.gltf') },
  { id: 'shaun', name: 'Shaun', file: require('../assets/models/characters/Characters_Shaun.gltf') },
];

export const WEAPON_FILES = {
  Pistol: require('../assets/models/weapon/Pistol.gltf'),
  SMG: require('../assets/models/weapon/SMG.gltf'),
  Rifle: require('../assets/models/weapon/Rifle.gltf'),
  Shotgun: require('../assets/models/weapon/Shotgun.gltf'),
  Knife: require('../assets/models/weapon/Knife.gltf'),
  Axe: require('../assets/models/weapon/Axe.gltf'),
  Spear: require('../assets/models/weapon/Spear.gltf'),
  Guitar: require('../assets/models/weapon/Guitar.gltf'),
  WoodenBat_Barbed: require('../assets/models/weapon/WoodenBat_Barbed.gltf'),
  WoodenBat_Saw: require('../assets/models/weapon/WoodenBat_Saw.gltf'),
};

const FILES = {
  zombie: require('../assets/models/zombies/zombie.glb'),
  zombieFast: require('../assets/models/zombies/zombie_fast.glb'),
  zombieTank: require('../assets/models/zombies/zombie_tank.glb'),
  Street_Straight: require('../assets/models/environment/Street_Straight.gltf'),
  Container_Red: require('../assets/models/environment/Container_Red.gltf'),
  Container_Green: require('../assets/models/environment/Container_Green.gltf'),
  TrafficBarrier_1: require('../assets/models/environment/TrafficBarrier_1.gltf'),
  Barrel: require('../assets/models/environment/Barrel.gltf'),
  StreetLights: require('../assets/models/environment/StreetLights.gltf'),
  Vehicle_Pickup: require('../assets/models/vehicles/Vehicle_Pickup.gltf'),
  Vehicle_Sports: require('../assets/models/vehicles/Vehicle_Sports.gltf'),
};

const R = Math.PI / 2;
const PROPS = [
  ['Container_Red', -10, -8, 0],
  ['Container_Green', 11, 7, R],
  ['Container_Green', -12, 11, R],
  ['Container_Red', 10, -13, 0],
  ['Vehicle_Pickup', -5, 4, R],
  ['Vehicle_Sports', 6, -5, 0],
  ['TrafficBarrier_1', -3, -12, 0],
  ['TrafficBarrier_1', 3, 12, 0],
  ['Barrel', 7, 3, 0],
  ['Barrel', 7.8, 2.4, 0],
  ['Barrel', -8, -1, 0],
  ['StreetLights', -4.5, -7, 0],
  ['StreetLights', 4.5, 8, R * 2],
];

export async function loadWorld(loadModel, characterId = 'lis') {
  const chosen = CHARACTERS.find((c) => c.id === characterId) || CHARACTERS[0];

  const [worldEntries, weaponEntries] = await Promise.all([
    Promise.all(
      Object.entries({ ...FILES, player: chosen.file }).map(async ([name, file]) => [
        name,
        await loadModel(file),
      ])
    ),
    Promise.all(
      Object.entries(WEAPON_FILES).map(async ([name, file]) => [name, await loadModel(file)])
    ),
  ]);

  const models = Object.fromEntries(worldEntries);
  models.weapons = Object.fromEntries(weaponEntries);
  models.colliders = PROPS.filter(([name]) => name !== 'StreetLights').map(
    ([name, x, z, rotation]) => {
      const prop = models[name].scene.clone();
      prop.position.set(x, 0, z);
      prop.rotation.y = rotation;
      prop.updateMatrixWorld(true);
      return new THREE.Box3().setFromObject(prop);
    }
  );
  return models;
}

export function collide(body, boxes, radius = 0.4) {
  for (const { min, max } of boxes) {
    const left = body.x - (min.x - radius);
    const right = max.x + radius - body.x;
    const back = body.z - (min.z - radius);
    const front = max.z + radius - body.z;
    const least = Math.min(left, right, back, front);
    if (least <= 0) continue;
    if (least === left) body.x -= left;
    else if (least === right) body.x += right;
    else if (least === back) body.z -= back;
    else body.z += front;
  }
}

export function Environment({ models }) {
  const items = useMemo(() => {
    const road = [-16, -8, 0, 8, 16].map((z) => ['Street_Straight', 0, z, 0]);
    return [...road, ...PROPS].map(([name, x, z, rotation]) => {
      const object = models[name].scene.clone();
      object.position.set(x, name === 'Street_Straight' ? -0.08 : 0, z);
      object.rotation.y = rotation;
      return object;
    });
  }, [models]);

  return items.map((object) => <primitive key={object.uuid} object={object} />);
}