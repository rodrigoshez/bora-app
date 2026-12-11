import { Redirect, Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useAppState } from '@/lib/store';
import { dueCards } from '@/engine/progress';
import { colors, fonts } from '@/theme';

const icon = (emoji: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>;
  };

export default function TabsLayout() {
  const state = useAppState();
  if (!state.profile.onboarded) return <Redirect href="/onboarding" />;
  const due = dueCards(state).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarLabelStyle: { fontFamily: fonts.w800, fontSize: 11 },
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: colors.line, borderTopWidth: 2 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Aprender', tabBarIcon: icon('🏠') }} />
      <Tabs.Screen
        name="review"
        options={{ title: 'Repaso', tabBarIcon: icon('🧠'), tabBarBadge: due > 0 ? due : undefined, tabBarBadgeStyle: { backgroundColor: colors.orange } }}
      />
      <Tabs.Screen name="phrases" options={{ title: 'Frases', tabBarIcon: icon('💬') }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: icon('🦜') }} />
    </Tabs>
  );
}
