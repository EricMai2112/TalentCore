import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getDevHost = (): string | undefined =>
  (
    Constants.expoConfig?.hostUri ||
    (Constants as any).expoGoConfig?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost
  )?.split(':')[0];

const getBaseUrl = (): string => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');
  if (envUrl) {
    // "localhost" trên điện thoại/emulator trỏ về chính thiết bị -> thay bằng host phù hợp
    const match = envUrl.match(/^(https?:\/\/)(localhost|127\.0\.0\.1)(:\d+)?(.*)$/i);
    if (match && Platform.OS !== 'web') {
      const [, scheme, , port = '', rest] = match;
      const devHost = getDevHost();
      const isTunnel = !!devHost && /[a-z]/i.test(devHost);
      if (devHost && !isTunnel) return `${scheme}${devHost}${port}${rest}`;
      if (Platform.OS === 'android') return `${scheme}10.0.2.2${port}${rest}`;
    }
    return envUrl;
  }

  const devHost = getDevHost();
  if (devHost) return `http://${devHost}:4000`;

  if (Platform.OS === 'web') return 'http://localhost:4000';
  if (Platform.OS === 'android') return 'http://10.0.2.2:4000';

  return 'http://localhost:4000';
};

export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  TIMEOUT: 15000,
};
