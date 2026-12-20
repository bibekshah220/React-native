import { Href, router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Chips, Empty, Header, Icon, IconName, Screen, T, Tone, toneColors } from "@/src/components/ui";
import { useTodayDoses } from "@/src/features/medicines/screens";
import { useApp, useT } from "@/src/store";
import { colors, radius, space } from "@/src/theme";
import type { AppNotification } from "@/src/types";
import { fmtClock, relative } from "@/src/utils";

const kindStyle: Record<AppNotification["kind"], [IconName, Tone]> = {
  report: ["checkmark-circle", "success"],
  access: ["shield-half", "warning"],
  reminder: ["calendar", "info"],
  family: ["people", "teal"],
  system: ["information-circle", "info"],
};

type Item = { key: string; icon: IconName; tone: Tone; title: string; when: string; body: string; unread: boolean; reminder: boolean; onPress: () => void };
type Tab = "all" | "alerts" | "reminders";

export function NotificationsScreen() {
  const t = useT();
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState<Tab>("all");
  const unread = state.notifications.filter((n) => !n.read).length;
  const doses = useTodayDoses([state.profile.id]).filter((d) => !d.status);
  const items: Item[] = [
    ...doses.map((d) => ({
      key: d.key,
      icon: "medkit" as IconName,
      tone: "danger" as Tone,
      title: "Medicine Reminder",
      when: `Today • ${fmtClock(d.time)}`,
      body: `${d.medicine.name} ${d.medicine.strength} – ${d.medicine.instructions}`,
      unread: false,
      reminder: true,
      onPress: () => router.push("/medicines"),
    })),
    ...state.notifications.map((n) => ({
      key: n.id,
      icon: kindStyle[n.kind][0],
      tone: kindStyle[n.kind][1],
      title: n.title,
      when: relative(n.at),
      body: n.body,
      unread: !n.read,
      reminder: n.kind === "reminder",
      onPress: () => {
        dispatch({ type: "readNotification", id: n.id });
        if (n.href) router.push(n.href as Href);
      },
    })),
  ];
  const shown = items.filter((i) => tab === "all" || (tab === "reminders") === i.reminder);
  return (
    <Screen
      header={
        <Header
          bell={false}
          title={t("notifications.title")}
          subtitle="Stay updated with your health"
          right={
            unread ? (
              <Pressable onPress={() => dispatch({ type: "readAll" })} accessibilityRole="button" hitSlop={8}>
                <T style={{ color: colors.accent, fontWeight: "600", fontSize: 13 }}>Mark all read</T>
              </Pressable>
            ) : undefined
          }
        />
      }
    >
      <Chips<Tab>
        label="Filter notifications"
        value={tab}
        onChange={setTab}
        options={[
          { value: "all", label: `All (${items.length})` },
          { value: "alerts", label: "Alerts" },
          { value: "reminders", label: "Reminders" },
        ]}
      />
      {!shown.length ? (
        <Empty icon="notifications-outline" title="You're all caught up" body="New reports, access requests, reminders and family updates show up here." />
      ) : (
        <View style={{ gap: space.md, marginTop: space.lg }}>
          {shown.map((n) => {
            const c = toneColors[n.tone];
            return (
              <Pressable key={n.key} onPress={n.onPress} accessibilityRole="button" accessibilityLabel={`${n.unread ? "Unread. " : ""}${n.title}. ${n.body}`} style={st.card}>
                <View style={[st.icon, { backgroundColor: c.bg }]}>
                  <Icon name={n.icon} size={22} color={c.fg} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="h3" style={!n.unread && { fontWeight: "600" }}>{n.title}</T>
                  <T v="small" style={{ marginTop: 2 }}>{n.when}</T>
                  <T style={{ color: colors.ink, marginTop: 6 }}>{n.body}</T>
                </View>
                <View style={{ alignItems: "center", gap: space.sm }}>
                  <Icon name="chevron-forward" size={20} color={colors.inkSoft} />
                  {n.unread && <View style={st.dot} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: "row", gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: "flex-start" },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
});
