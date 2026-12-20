import { Href, router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RecordCard } from "@/src/components/medical";
import { Avatar, Backdrop, Button, Card, Empty, Icon, IconButton, IconName, LogoLockup, Pill, Row, Section, Sheet, T } from "@/src/components/ui";
import { active, useTodayDoses } from "@/src/features/medicines/screens";
import { doctorById, useApp, useT } from "@/src/store";
import { colors, radius, shadow, space } from "@/src/theme";
import { fmtClock } from "@/src/utils";

const SKYLINE = require("@/assets/images/nepal-skyline.png");

export const maskId = (id: string) => id.replace(/\d{4}-\d{4}$/, "••••-••••");

const MORE: [IconName, string, Href][] = [
  ["medkit-outline", "Medicines", "/medicines"],
  ["alarm-outline", "Today's reminders", "/reminders"],
  ["people-circle-outline", "Doctor access", "/doctor-access"],
  ["shield-checkmark-outline", "Consent management", "/consents"],
  ["heart-circle-outline", "Emergency profile", "/emergency"],
  ["git-commit-outline", "Medical timeline", "/timeline"],
];

export function HomeScreen() {
  const t = useT();
  const { state } = useApp();
  const { profile } = state;
  const [more, setMore] = useState(false);
  const hour = new Date().getHours();
  const greet = t(hour < 12 ? "greet.morning" : hour < 17 ? "greet.afternoon" : "greet.evening");
  const unread = state.notifications.filter((n) => !n.read).length;
  const pending = state.requests.filter((r) => r.status === "pending");
  const mine = state.records.filter((r) => r.memberId === profile.id).sort((a, b) => b.date.localeCompare(a.date));
  const meds = state.medicines.filter((m) => m.memberId === profile.id && active(m));
  const linked = state.hospitals.filter((h) => h.link === "linked").length;
  const doses = useTodayDoses([profile.id]);
  const next = doses.find((d) => !d.status);
  const latestLab = mine.find((r) => r.results?.length);
  const go = (href: Href) => () => router.push(href);

  const tiles: [IconName, number, string, string, string, Href][] = [
    ["document-text", mine.length, "Total Reports", colors.accent, "#EAF2FD", "/records"],
    ["medkit", meds.length, "Active Medicines", colors.teal, "#E3F6F5", "/medicines"],
    ["people", state.family.length, "Family Members", "#16A36B", "#E6F6EE", "/family"],
    ["business", linked, "Connected Hospitals", colors.primary, "#EEF0FB", "/hospitals"],
  ];
  const actions: [IconName, string, () => void][] = [
    ["cloud-upload", "Upload Report", go("/upload")],
    ["medkit-outline", "Find Hospital", go("/hospitals")],
    ["stats-chart", "Health Tracking", go("/tracking")],
    ["chatbubble-ellipses", "Ask AI", latestLab ? go(`/record/${latestLab.id}/explain`) : go("/records")],
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Backdrop wave={false} />
      <ScrollView contentContainerStyle={{ padding: space.xl, paddingTop: space.sm, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Image source={SKYLINE} style={st.skyline} resizeMode="contain" accessible={false} />
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ flex: 1 }}>
            <LogoLockup />
          </View>
          <IconButton name="notifications-outline" label={`Notifications, ${unread} unread`} badge={unread} onPress={go("/notifications")} />
        </View>

        <View style={{ marginTop: space.xl }}>
          <Text style={st.greet}>{greet},</Text>
          <Text style={st.name} numberOfLines={1}>
            {profile.name} <Text accessibilityElementsHidden>👋</Text>
          </Text>
          <T style={{ color: colors.muted }}>HealthSathi ID: {state.prefs.maskHealthId ? maskId(profile.healthId) : profile.healthId}</T>
        </View>

        {pending.map((r) => (
          <Card key={r.id} style={st.request} onPress={go(`/consent/${r.id}`)} label="Review access request">
            <Icon name="shield-half" size={26} color={colors.warning} />
            <View style={{ flex: 1 }}>
              <T v="h3">{doctorById(r.doctorId)?.name} requests access</T>
              <T v="small">No records are shared until you approve.</T>
            </View>
            <Text style={{ color: colors.accent, fontWeight: "700" }}>Review</Text>
          </Card>
        ))}

        <View style={st.idCard}>
          <Icon name="qr-code" size={64} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <T v="h2" style={{ fontSize: 20 }}>My Health ID</T>
            <T v="small" style={{ color: colors.inkSoft }}>Show your QR code to share records securely</T>
          </View>
          <Button label="View QR" iconRight="arrow-forward" small onPress={go("/health-id")} style={{ height: 46, paddingHorizontal: 16 }} />
        </View>

        <Section title="Health Overview" action="View All" onAction={go("/records")}>
          <View style={{ flexDirection: "row", gap: space.sm }}>
            {tiles.map(([icon, value, label, fg, bg, href]) => (
              <Pressable key={label} onPress={go(href)} accessibilityRole="button" accessibilityLabel={`${value} ${label}`} style={[st.tile, { backgroundColor: bg }]}>
                <Icon name={icon} size={30} color={fg} />
                <Text style={st.tileValue}>{value}</Text>
                <Text style={st.tileLabel} numberOfLines={2}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </Section>

        <Pressable onPress={go(next ? "/reminders" : "/medicines")} accessibilityRole="button" style={st.reminder}>
          <View style={st.reminderIcon}>
            <Icon name="calendar" size={26} color={colors.teal} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="h3" style={{ fontSize: 16 }}>Medicine Reminder</T>
            <T v="small" numberOfLines={1} style={{ color: colors.inkSoft }}>
              {next ? `${next.medicine.name} ${next.medicine.strength} – ${next.medicine.instructions}` : doses.length ? "All of today's doses are logged" : "No medicines due today"}
            </T>
          </View>
          {next && <Text style={st.reminderTime}>Today, {fmtClock(next.time)}</Text>}
          <Icon name="chevron-forward" size={20} color={colors.accent} />
        </Pressable>

        <Section title="Recent Medical Records" action={mine.length ? "View All" : undefined} onAction={go("/records")}>
          {mine.length ? (
            <View style={{ gap: space.md }}>
              {mine.slice(0, 2).map((r) => (
                <RecordCard key={r.id} record={r} trailing={<Icon name="download-outline" size={22} color={colors.accent} />} />
              ))}
            </View>
          ) : (
            <Card>
              <Empty icon="folder-open-outline" title="No reports yet" body="Reports from linked hospitals appear here once finalised. You can also upload your own." action="Upload a report" onAction={go("/upload")} />
            </Card>
          )}
        </Section>

        <Section title="Family Health" action="View All" onAction={go("/family")}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.lg, paddingVertical: 4 }}>
            <Pressable onPress={go("/profile")} accessibilityRole="button" accessibilityLabel="You, primary account" style={st.member}>
              <View style={st.ring}>
                <Avatar name={profile.name} uri={profile.photoUri} size={64} solid />
              </View>
              <Text style={st.memberName}>You</Text>
              <Pill label="Primary" tone="primary" />
            </Pressable>
            {state.family.map((m) => (
              <Pressable key={m.id} onPress={go(`/member/${m.id}`)} accessibilityRole="button" accessibilityLabel={`${m.name}, ${m.relation}`} style={st.member}>
                <View style={st.ring}>
                  <Avatar name={m.name} size={64} solid />
                </View>
                <Text style={st.memberName} numberOfLines={1}>{m.relation}</Text>
              </Pressable>
            ))}
            <Pressable onPress={go("/member/add")} accessibilityRole="button" accessibilityLabel="Add family member" style={st.member}>
              <View style={[st.ring, st.addRing]}>
                <Icon name="add" size={34} color={colors.accent} />
              </View>
              <Text style={st.memberName}>Add{"\n"}Member</Text>
            </Pressable>
          </ScrollView>
        </Section>

        <View style={st.quick}>
          <Text style={st.quickTitle}>Quick Actions</Text>
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: space.md }}>
            {actions.map(([icon, label, onPress], i) => (
              <Pressable key={label} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={[st.quickItem, i > 0 && st.quickDivider]}>
                <Icon name={icon} size={26} color="#CFE0FA" />
                <Text style={st.quickLabel}>{label}</Text>
              </Pressable>
            ))}
            <Pressable onPress={() => setMore(true)} accessibilityRole="button" accessibilityLabel="More actions" hitSlop={10} style={{ paddingLeft: 6 }}>
              <Icon name="chevron-forward" size={22} color={colors.white} />
            </Pressable>
          </View>
        </View>

        {state.isDemo && <T v="caption" style={{ textAlign: "center", marginTop: space.xl }}>Demo account · sample data, not real medical records</T>}
      </ScrollView>
      <Sheet visible={more} onClose={() => setMore(false)} title="More">
        {MORE.map(([icon, label, href], i) => (
          <Row
            key={label}
            icon={icon}
            title={label}
            last={i === MORE.length - 1}
            onPress={() => {
              setMore(false);
              router.push(href);
            }}
          />
        ))}
      </Sheet>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  skyline: { position: "absolute", right: 0, top: 40, width: 150, height: 300, opacity: 0.9 },
  greet: { fontSize: 21, fontWeight: "600", color: colors.ink },
  name: { fontSize: 31, fontWeight: "800", color: colors.ink, letterSpacing: -0.6, marginTop: 2 },
  request: { marginTop: space.lg, flexDirection: "row", alignItems: "center", gap: space.md, borderLeftWidth: 4, borderLeftColor: colors.warning },
  idCard: { marginTop: space.xl, flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: "rgba(255,255,255,0.92)", borderWidth: 1, borderColor: "#D6E3F5", ...shadow },
  tile: { flex: 1, alignItems: "center", paddingVertical: space.lg, paddingHorizontal: 4, borderRadius: radius.md, borderWidth: 1, borderColor: "rgba(30,111,217,0.12)" },
  tileValue: { fontSize: 26, fontWeight: "800", color: colors.ink, marginTop: space.sm },
  tileLabel: { fontSize: 12, color: colors.inkSoft, textAlign: "center", marginTop: 2, fontWeight: "500" },
  reminder: { marginTop: space.lg, flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md, borderRadius: radius.lg, backgroundColor: "#E1F4F7", borderWidth: 1, borderColor: "#CBEAEE" },
  reminderIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: "#C9ECEB", alignItems: "center", justifyContent: "center" },
  reminderTime: { fontSize: 13, fontWeight: "600", color: colors.ink },
  member: { alignItems: "center", width: 72, gap: 4 },
  ring: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: "#DCE8F8", alignItems: "center", justifyContent: "center", backgroundColor: colors.white },
  addRing: { borderStyle: "dashed", borderColor: "#B9CFEE" },
  memberName: { fontSize: 14, fontWeight: "600", color: colors.ink, textAlign: "center" },
  quick: { marginTop: space.xxl, backgroundColor: colors.primary, borderRadius: radius.lg, padding: space.lg, ...shadow },
  quickTitle: { color: colors.white, fontSize: 19, fontWeight: "700" },
  quickItem: { flex: 1, alignItems: "center", gap: 6, paddingHorizontal: 2 },
  quickDivider: { borderLeftWidth: 1, borderLeftColor: "rgba(255,255,255,0.25)" },
  quickLabel: { color: colors.white, fontSize: 12, textAlign: "center", fontWeight: "500" },
});
