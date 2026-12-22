import { createAudioPlayer } from 'expo-audio';
import { settings } from './settings';

let players;

export function playSound(name) {
  if (!settings.sound) return;
  players ??= {
    shot: createAudioPlayer(require('../assets/sounds/shot.wav')),
    shotgun: createAudioPlayer(require('../assets/sounds/shotgun.wav')),
    pickup: createAudioPlayer(require('../assets/sounds/pickup.wav')),
    hurt: createAudioPlayer(require('../assets/sounds/hurt.wav')),
    kill: createAudioPlayer(require('../assets/sounds/kill.wav')),
  };
  players[name].seekTo(0);
  players[name].play();
}

let music;
let inGame = false;

// The game screen turns this on when it opens and off when it closes.
export function setInGame(value) {
  inGame = value;
  if (inGame || music) updateMusic();
}

export function updateMusic() {
  if (!music) {
    music = createAudioPlayer(require('../assets/sounds/music.wav'));
    music.loop = true;
    music.volume = 0.4;
  }
  if (inGame && settings.music) music.play();
  else music.pause();
}
