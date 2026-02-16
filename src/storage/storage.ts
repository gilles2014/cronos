import AsyncStorage from '@react-native-async-storage/async-storage';

export async function saveData(key: string, data: any) {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

export async function getData<T>(key: string): Promise<T | null> {
  const json = await AsyncStorage.getItem(key);
  return json ? JSON.parse(json) : null;
}
