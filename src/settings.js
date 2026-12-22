import { File, Paths } from 'expo-file-system';

export const settings = {
  sound: true,
  music: true,
  difficulty: 'Normal',
  camera: 'Normal',
  character: 'lis',
  bestKills: 0,
  bestWave: 0,
};
export const DIFFICULTY = { Easy: 0.7, Normal: 1, Hard: 1.35 };
export const CAMERA = { Close: 0.8, Normal: 1, Far: 1.3 };

const file = () => new File(Paths.document, 'settings.json');

export async function loadSettings() {
  try {
    if (file().exists) Object.assign(settings, JSON.parse(await file().text()));
  } catch (e) {
    console.warn('Could not load settings', e);
  }
}

export function saveSettings(changes) {
  Object.assign(settings, changes);
  try {
    file().write(JSON.stringify(settings));
  } catch (e) {
    console.warn('Could not save settings', e);
  }
}