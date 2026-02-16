import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';

export default function WelcomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Image
        source={require('@/assets/images/icon.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={[styles.title, isDark && styles.textDark]}>Cronos</Text>
      <Text style={[styles.subtitle, isDark && styles.textMuted]}>
        Organize os horários escolares de forma simples e inteligente.
      </Text>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
        ]}
        onPress={() => router.replace('/(tabs)/turma')}
      >
        <Text style={styles.buttonText}>Iniciar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
  },
  containerDark: {
    backgroundColor: '#151718',
  },
  title: {
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#0a7ea4',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
    color: '#687076',
    marginBottom: 48,
    paddingHorizontal: 16,
  },
  textDark: {
    color: '#0a7ea4',
  },
  textMuted: {
    color: '#9BA1A6',
  },
  button: {
    backgroundColor: '#0a7ea4',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  logo: {
    width: 140,
    height: 140,
    marginBottom: 24,
  },
});
