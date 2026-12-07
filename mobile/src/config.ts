import { Platform } from 'react-native';

// Values come from .env (Expo inlines EXPO_PUBLIC_* variables at build time).
const override = process.env.EXPO_PUBLIC_API_URL;
const androidUrl = process.env.EXPO_PUBLIC_API_URL_ANDROID ?? 'http://10.15.167.60:5000';
const iosUrl = process.env.EXPO_PUBLIC_API_URL_IOS ?? 'http://localhost:5000';

export const API_BASE_URL = (override && override.trim()) || (Platform.OS === 'android' ? androidUrl : iosUrl);
