import { router, Stack } from "expo-router";
import { useEffect, useRef } from "react";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AppProvider, useApp } from "@/src/store";
import { colors } from "@/src/theme";
import "../global.css";

function RootNavigator() {
  const { state } = useApp();
  const ready = state.session === "ready";
  // A guard flip drops the user on the anchor route; move them once the new guard is committed.
  const wasReady = useRef(ready);
  useEffect(() => {
    if (wasReady.current === ready) return;
    wasReady.current = ready;
    router.replace(ready ? "/home" : "/welcome");
  }, [ready]);
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="index" />
        <Stack.Screen name="help" />
      <Stack.Protected guard={!ready}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={ready}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AppProvider>
    </GestureHandlerRootView>
  );
}
