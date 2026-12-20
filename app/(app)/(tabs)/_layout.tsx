import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { ComponentProps } from "react";
import { ColorValue, Text, View } from "react-native";
import { useApp, useT } from "@/src/store";
import { colors } from "@/src/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];
function TabIcon({ name, color, focused }: { name: string; color: ColorValue; focused: boolean }) {
  return <Ionicons name={(focused ? name : `${name}-outline`) as IconName} size={26} color={color as string} />;
}

function TabLabel({ label, color, focused }: { label: string; color: ColorValue; focused: boolean }) {
  return (
    <View style={{ alignItems: "center" }}>
      <Text style={{ fontSize: 12, fontWeight: focused ? "700" : "500", color: color as string }} numberOfLines={1}>
        {label}
      </Text>
      <View style={{ height: 3, width: 46, borderRadius: 2, marginTop: 4, backgroundColor: focused ? colors.accent : "transparent" }} />
    </View>
  );
}

export default function TabLayout() {
  const t = useT();
  const { state } = useApp();
  const unread = state.notifications.filter((n) => !n.read).length;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: "#6B7A93",
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 78, paddingTop: 8 },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="home" options={{ title: t("tab.home"), tabBarLabel: (p) => <TabLabel label={t("tab.home")} {...p} />, tabBarIcon: (p) => <TabIcon name="home" {...p} /> }} />
      <Tabs.Screen name="family" options={{ title: t("tab.family"), tabBarLabel: (p) => <TabLabel label={t("tab.family")} {...p} />, tabBarIcon: (p) => <TabIcon name="people" {...p} /> }} />
      <Tabs.Screen name="records" options={{ title: t("tab.records"), tabBarLabel: (p) => <TabLabel label={t("tab.records")} {...p} />, tabBarIcon: (p) => <TabIcon name="folder" {...p} /> }} />
      <Tabs.Screen
        name="notifications"
        options={{ title: t("tab.notifications"), tabBarLabel: (p) => <TabLabel label={t("tab.notifications")} {...p} />, tabBarIcon: (p) => <TabIcon name="notifications" {...p} />, tabBarBadge: unread || undefined, tabBarBadgeStyle: { backgroundColor: colors.danger, fontSize: 10 } }}
      />
      <Tabs.Screen name="profile" options={{ title: t("tab.profile"), tabBarLabel: (p) => <TabLabel label={t("tab.profile")} {...p} />, tabBarIcon: (p) => <TabIcon name="person" {...p} /> }} />
    </Tabs>
  );
}
