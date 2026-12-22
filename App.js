import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import LoadingScreen from './src/screens/LoadingScreen';
import MenuScreen from './src/screens/MenuScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import AboutScreen from './src/screens/AboutScreen';
import { loadSettings } from './src/settings';

export default function App() {
  const [screen, setScreen] = useState('menu');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const minDelay = new Promise((resolve) => setTimeout(resolve, 2000));
    Promise.all([loadSettings(), minDelay]).finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <LoadingScreen />
      </GestureHandlerRootView>
    );
  }

  const menu = () => setScreen('menu');
  let content;
  if (screen === 'game') {
    const GameScreen = require('./src/screens/GameScreen').default;
    content = <GameScreen onExit={menu} />;
  } else if (screen === 'settings') {
    content = <SettingsScreen onBack={menu} />;
  } else if (screen === 'about') {
    content = <AboutScreen onBack={menu} />;
  } else {
    content = (
      <MenuScreen
        onPlay={() => setScreen('game')}
        onSettings={() => setScreen('settings')}
        onAbout={() => setScreen('about')}
      />
    );
  }
  return <GestureHandlerRootView style={{ flex: 1 }}>{content}</GestureHandlerRootView>;
}