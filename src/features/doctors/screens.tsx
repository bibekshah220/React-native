import { router, useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { RecordRow } from "@/src/components/medical";
import { Avatar, Banner, Button, Card, Check, Chips, Empty, ErrorView, Header, Icon, IconName, Pill, Row, Screen, Section, Segmented, T } from "@/src/components/ui";
import { doctorById, grantStatus, useApp } from "@/src/store";
import { colors, radius, shadow, space } from "@/src/theme";
import type { AccessGrant, AccessScope, AuditKind } from "@/src/types";
import { ageFrom, categoryLabel, confirm, fmtDate, fmtDate2, fmtTime, notify, relative, timeLeft } from "@/src/utils";

function DoctorCard({ doctorId }: { doctorId: string }) {
  const { state } = useApp();
  const doc = doctorById(doctorId);
  const hospital = state.hospitals.find((h) => h.id === doc?.hospitalId);
  if (!doc) return null;
  return (
    <View style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
      <Avatar name={doc.name.replace("Dr. ", "")} size={44} />
      <View style={{ flex: 1 }}>
        <T v="h3">{doc.name}</T>
        <T v="small">{doc.specialty} · {hospital?.name}</T>
      </View>
    </View>
  );
}

type QrRef = { toDataURL: (cb: (data: string) => void) => void } | null;

export function HealthIdScreen() {
  const { state, dispatch } = useApp();
  const { profile } = state;
  const qr = useRef<QrRef>(null);
  const contact = profile.emergencyContacts[0];
  const simulate = () => {
    dispatch({ type: "simulateRequest" });
    router.push("/doctor-access");
  };
  const exportQr = (mode: "share" | "download") => {
    const ref = qr.current;
    if (!ref) return;
    ref.toDataURL(async (data) => {
      const name = `HealthSathi-${profile.healthId}.png`;
      try {
        if (Platform.OS === "web") {
          const a = document.createElement("a");
          a.href = `data:image/png;base64,${data}`;
          a.download = name;
          a.click();
        } else {
          const file = new File(Paths.cache, name);
          file.create({ overwrite: true });
          file.write(data, { encoding: "base64" });
          await Sharing.shareAsync(file.uri, { mimeType: "image/png", dialogTitle: mode === "share" ? "Share QR code" : "Save QR code" });
        }
        dispatch({ type: "audit", kind: "share", detail: mode === "share" ? "Shared Health ID QR code" : "Saved Health ID QR code" });
      } catch {
        notify("Couldn't export the QR code", "Try again, or show the code on screen instead.");
      }
    });
  };
  const copy = async () => {
    await Clipboard.setStringAsync(profile.healthId);
    notify("Copied", "Your HealthSathi ID is on the clipboard.");
  };
  const facts: [IconName, string, string, string][] = [
    ["water", "Blood Group", profile.bloodGroup === "Unknown" ? "Not set" : profile.bloodGroup, "#EAF2FD"],
    ["resize", "Height", profile.heightCm ? `${profile.heightCm} cm` : "Not set", "#E6F6EE"],
    ["scale", "Weight", profile.weightKg ? `${profile.weightKg} kg` : "Not set", "#EEF0FB"],
  ];
  return (
    <Screen header={<Header />}>
      <View style={st.idHero}>
        <View style={{ flex: 1 }}>
          <Text style={st.idTitle} accessibilityRole="header">My Health ID</Text>
          <T style={{ color: colors.inkSoft, marginTop: 4 }}>Your unique health identity for lifelong care</T>
        </View>
        <View style={st.qr} accessible accessibilityLabel={`QR code for HealthSathi ID ${profile.healthId}`}>
          <QRCode value={`healthsathi://patient/${profile.healthId}`} size={112} color={colors.ink} backgroundColor={colors.white} getRef={(r) => (qr.current = r as QrRef)} />
        </View>
        <View style={[st.idBox, { width: "100%" }]}>
          <View style={st.idIcon}>
            <Icon name="person" size={20} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="small" style={{ color: colors.inkSoft }}>HealthSathi ID</T>
            <Text style={st.id} selectable>{profile.healthId}</Text>
            <Pill label="Active" tone="success" icon="checkmark-circle" />
          </View>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: space.sm, marginTop: space.lg }}>
        <Button label="Share QR" icon="share-social-outline" variant="secondary" small style={{ flex: 1, paddingHorizontal: 6 }} onPress={() => exportQr("share")} />
        <Button label="Download" icon="download-outline" variant="secondary" small style={{ flex: 1, paddingHorizontal: 6 }} onPress={() => exportQr("download")} />
        <Button label="Copy ID" icon="copy-outline" variant="secondary" small style={{ flex: 1, paddingHorizontal: 6 }} onPress={copy} />
      </View>

      <View style={[st.panel, { marginTop: space.lg }]}>
        <View style={st.panelHead}>
          <Icon name="person" size={24} color={colors.accent} />
          <T v="h2" style={{ flex: 1 }}>Personal Information</T>
          <Button label="Edit" icon="pencil" variant="secondary" small style={{ height: 36 }} onPress={() => router.push("/edit-profile")} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.lg, padding: space.lg }}>
          <Avatar name={profile.name} uri={profile.photoUri} size={96} solid />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={st.person} numberOfLines={2}>{profile.name}</Text>
            <T style={{ color: colors.muted }}>
              {profile.gender}
              {profile.dob ? `  •  ${ageFrom(profile.dob)} years` : ""}
            </T>
            {!!profile.dob && (
              <View style={st.fact}>
                <Icon name="calendar-outline" size={17} color={colors.muted} />
                <T style={{ color: colors.muted }}>{fmtDate2(profile.dob)}</T>
              </View>
            )}
            {profile.bloodGroup !== "Unknown" && (
              <View style={st.fact}>
                <Icon name="water" size={17} color={colors.danger} />
                <T style={{ color: colors.muted }}>{profile.bloodGroup}</T>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={[st.panel, { marginTop: space.lg, padding: space.lg }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, marginBottom: space.md }}>
          <Icon name="heart" size={24} color={colors.accent} />
          <T v="h2">Quick Health Info</T>
        </View>
        <View style={{ flexDirection: "row", gap: space.sm }}>
          {facts.map(([icon, label, value, bg]) => (
            <View key={label} style={[st.factTile, { backgroundColor: bg }]}>
              <Icon name={icon} size={26} color={colors.accent} />
              <T v="small" style={{ color: colors.inkSoft, marginTop: 6 }}>{label}</T>
              <Text style={st.factValue}>{value}</Text>
            </View>
          ))}
        </View>
      </View>

      <Pressable onPress={() => router.push("/emergency")} accessibilityRole="button" style={st.emergency}>
        <Icon name="medkit" size={30} color={colors.danger} />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
            <T v="h2" style={{ flex: 1 }}>Emergency Information</T>
            <Pill label="Important" tone="danger" />
          </View>
          <T style={{ color: colors.inkSoft, marginTop: 4 }}>{contact ? "In case of emergency, contact:" : "Add someone to call in an emergency"}</T>
          {contact && <Text style={st.emPhone}>+977 {contact.phone.slice(0, 3)}-{contact.phone.slice(3)}</Text>}
        </View>
        <Icon name="chevron-forward" size={22} color={colors.ink} />
      </Pressable>

      <Banner style={{ marginTop: space.lg }} icon="shield-checkmark" title="Scanning does not give access" body="A doctor who scans this code can only send you a request. You choose what to share." onPress={() => router.push("/consents")} />
      <Button label="Simulate a doctor scan (demo)" variant="soft" icon="flask-outline" style={{ marginTop: space.lg }} onPress={simulate} />
    </Screen>
  );
}

export function DoctorAccessScreen() {
  const { state } = useApp();
  const pending = state.requests.filter((r) => r.status === "pending");
  const active = state.grants.filter((g) => grantStatus(g) === "active");
  return (
    <Screen header={<Header title="Doctor access" />}>
      <Card onPress={() => router.push("/health-id")} label="Show my QR code" style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
        <View style={st.qrIcon}>
          <Icon name="qr-code-outline" size={24} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="h3">Show my QR to a doctor</T>
          <T v="small">They request access; you approve</T>
        </View>
        <Icon name="chevron-forward" size={18} color={colors.faint} />
      </Card>

      <Section title={`Pending requests (${pending.length})`}>
        {pending.length ? (
          <View style={{ gap: space.md }}>
            {pending.map((r) => (
              <Card key={r.id}>
                <DoctorCard doctorId={r.doctorId} />
                <T v="small" style={{ marginTop: space.md }}>{r.purpose}</T>
                <T v="caption" style={{ marginTop: 4 }}>Requested {relative(r.at)}</T>
                <Button label="Review request" small style={{ marginTop: space.md }} onPress={() => router.push(`/consent/${r.id}`)} />
              </Card>
            ))}
          </View>
        ) : (
          <Card>
            <T v="small">No pending requests. When a doctor scans your QR, the request appears here.</T>
          </Card>
        )}
      </Section>

      <Section title={`Doctors with access (${active.length})`} action="Manage" onAction={() => router.push("/consents")}>
        <Card style={{ paddingVertical: 0 }}>
          {active.length ? (
            active.map((g, i) => (
              <Row
                key={g.id}
                leading={<Avatar name={doctorById(g.doctorId)?.name.replace("Dr. ", "") ?? "?"} size={36} />}
                title={doctorById(g.doctorId)?.name ?? "Doctor"}
                subtitle={`${g.scope === "full" ? "Full history" : `${g.recordIds.length} record(s)`} · ${timeLeft(g.expiresAt)}`}
                onPress={() => router.push("/consents")}
                last={i === active.length - 1}
              />
            ))
          ) : (
            <Row title="No doctor has access right now" last />
          )}
        </Card>
      </Section>
      <Card style={{ marginTop: space.xxl, paddingVertical: 0 }}>
        <Row icon="list-outline" title="Access history" subtitle="Every view, approval and revocation" onPress={() => router.push("/access-history")} last />
      </Card>
    </Screen>
  );
}

const EXPIRY = [
  { value: "1", label: "24 hours" },
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
];

export function ConsentRequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useApp();
  const req = state.requests.find((r) => r.id === id);
  const [scope, setScope] = useState<AccessScope>("selected");
  const [selected, setSelected] = useState<string[]>([]);
  const [days, setDays] = useState("7");
  const [error, setError] = useState("");
  const doc = req && doctorById(req.doctorId);
  if (!req || !doc)
    return (
      <Screen header={<Header />}>
        <ErrorView title="Request not found" body="It may have expired or been withdrawn by the doctor." onRetry={() => router.replace("/doctor-access")} />
      </Screen>
    );
  const hospital = state.hospitals.find((h) => h.id === doc.hospitalId);
  const mine = state.records.filter((r) => r.memberId === state.profile.id);

  if (req.status !== "pending")
    return (
      <Screen header={<Header back={false} />} footer={<Button label="Done" onPress={() => router.replace("/doctor-access")} />}>
        <View style={{ alignItems: "center", paddingTop: 60 }}>
          <View style={[st.bigIcon, { backgroundColor: req.status === "approved" ? colors.successSoft : colors.surfaceAlt }]}>
            <Icon name={req.status === "approved" ? "checkmark" : "close"} size={36} color={req.status === "approved" ? colors.success : colors.muted} />
          </View>
          <T v="title" style={{ marginTop: space.xl }}>{req.status === "approved" ? "Access granted" : "Request declined"}</T>
          <T style={{ textAlign: "center", marginTop: space.sm, maxWidth: 300 }}>
            {req.status === "approved" ? `${doc.name} can view what you shared until it expires. You can revoke it any time in Consent management.` : `${doc.name} cannot see any of your records.`}
          </T>
        </View>
      </Screen>
    );

  const approve = () => {
    if (scope === "selected" && !selected.length) return setError("Select at least one record, or choose full history.");
    dispatch({ type: "approve", id: req.id, scope, recordIds: selected, days: Number(days) });
  };
  const reject = () => confirm("Decline this request?", `${doc.name} won't be able to see your records. They can send a new request later.`, "Decline", () => dispatch({ type: "reject", id: req.id }));

  return (
    <Screen
      header={<Header title="Access request" />}
      footer={
        <View style={{ flexDirection: "row", gap: space.sm }}>
          <Button label="Decline" variant="secondary" style={{ flex: 1 }} onPress={reject} />
          <Button label="Approve" style={{ flex: 1 }} onPress={approve} />
        </View>
      }
    >
      <Card>
        <DoctorCard doctorId={doc.id} />
        <View style={{ marginTop: space.lg, gap: 8 }}>
          <View style={st.verifyRow}>
            <Icon name="checkmark-circle" size={16} color={colors.success} />
            <T v="small" style={{ flex: 1 }}>Nepal Medical Council reg. no. {doc.nmcNumber}</T>
          </View>
          <View style={st.verifyRow}>
            <Icon name="checkmark-circle" size={16} color={colors.success} />
            <T v="small" style={{ flex: 1 }}>Practising at {hospital?.name}, {hospital?.city}</T>
          </View>
        </View>
        <T v="caption" style={{ marginTop: space.md }}>Identity checks shown are sample data in this demo build.</T>
      </Card>
      <Section title="Reason given">
        <Card>
          <T style={{ color: colors.ink }}>{req.purpose}</T>
          <T v="caption" style={{ marginTop: 4 }}>{fmtDate(req.at)} at {fmtTime(req.at)}</T>
        </Card>
      </Section>
      <Section title="What to share">
        <Segmented
          value={scope}
          onChange={(v) => {
            setScope(v);
            setError("");
          }}
          options={[
            { value: "selected", label: "Selected records" },
            { value: "full", label: "Full history" },
          ]}
        />
        {scope === "selected" ? (
          <Card style={{ marginTop: space.md, paddingVertical: space.sm }}>
            {mine.length ? (
              mine.map((r) => (
                <Check
                  key={r.id}
                  label={r.title}
                  body={`${categoryLabel[r.category]} · ${fmtDate(r.date)}`}
                  value={selected.includes(r.id)}
                  onChange={(on) => {
                    setError("");
                    setSelected((s) => (on ? [...s, r.id] : s.filter((x) => x !== r.id)));
                  }}
                />
              ))
            ) : (
              <T v="small">You have no records to share yet.</T>
            )}
          </Card>
        ) : (
          <Banner style={{ marginTop: space.md }} tone="warning" icon="eye-outline" body={`${doc.name} will see all ${mine.length} of your records, and any new ones added before access expires. Family members' records are not included.`} />
        )}
        {!!error && <T v="small" style={{ color: colors.danger, marginTop: space.sm }}>{error}</T>}
      </Section>
      <Section title="Access expires after">
        <Chips label="Access expiry" value={days} onChange={setDays} options={EXPIRY} />
      </Section>
    </Screen>
  );
}

function GrantCard({ g }: { g: AccessGrant }) {
  const { state, dispatch } = useApp();
  const status = grantStatus(g);
  const doc = doctorById(g.doctorId);
  const records = state.records.filter((r) => g.recordIds.includes(r.id));
  const revoke = () => confirm("Revoke access?", `${doc?.name} will immediately lose access to your records.`, "Revoke", () => dispatch({ type: "revoke", id: g.id }));
  return (
    <Card>
      <DoctorCard doctorId={g.doctorId} />
      <View style={{ flexDirection: "row", gap: 6, marginTop: space.md, flexWrap: "wrap" }}>
        <Pill label={g.scope === "full" ? "Full history" : `${g.recordIds.length} selected record${g.recordIds.length === 1 ? "" : "s"}`} />
        {status === "active" && <Pill label={timeLeft(g.expiresAt)} tone="primary" icon="time-outline" />}
        {status === "expired" && <Pill label={`Expired ${fmtDate(g.expiresAt)}`} />}
        {status === "revoked" && <Pill label={`Revoked ${fmtDate(g.revokedAt!)}`} tone="danger" />}
      </View>
      {!!records.length && (
        <View style={{ marginTop: space.sm }}>
          {records.map((r, i) => (
            <RecordRow key={r.id} record={r} last={i === records.length - 1} />
          ))}
        </View>
      )}
      <T v="caption" style={{ marginTop: space.sm }}>Granted {fmtDate(g.grantedAt)}</T>
      {status === "active" && <Button label="Revoke access" variant="secondary" small icon="close-circle-outline" style={{ marginTop: space.md }} onPress={revoke} />}
    </Card>
  );
}

export function ConsentsScreen() {
  const { state } = useApp();
  const [tab, setTab] = useState<"active" | "past">("active");
  const list = state.grants.filter((g) => (tab === "active" ? grantStatus(g) === "active" : grantStatus(g) !== "active"));
  return (
    <Screen header={<Header title="Consent management" />}>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "active", label: "Active" },
          { value: "past", label: "Expired & revoked" },
        ]}
      />
      <View style={{ gap: space.md, marginTop: space.lg }}>
        {list.map((g) => (
          <GrantCard key={g.id} g={g} />
        ))}
      </View>
      {!list.length && (
        <Empty
          icon="shield-checkmark-outline"
          title={tab === "active" ? "No active access" : "Nothing here yet"}
          body={tab === "active" ? "No doctor can see your records right now." : "Expired and revoked access will be listed here."}
          action={tab === "active" ? "Show my QR" : undefined}
          onAction={() => router.push("/health-id")}
        />
      )}
    </Screen>
  );
}

const auditIcon: Record<AuditKind, IconName> = {
  view: "eye-outline",
  grant: "shield-checkmark-outline",
  revoke: "close-circle-outline",
  reject: "hand-left-outline",
  upload: "cloud-upload-outline",
  login: "log-in-outline",
  share: "share-outline",
  request: "mail-unread-outline",
};

type AuditFilter = "all" | "view" | "consent" | "files";

export function AccessHistoryScreen() {
  const { state } = useApp();
  const [filter, setFilter] = useState<AuditFilter>("all");
  const match: Record<AuditFilter, AuditKind[]> = {
    all: Object.keys(auditIcon) as AuditKind[],
    view: ["view"],
    consent: ["grant", "revoke", "reject", "request"],
    files: ["upload", "share"],
  };
  const list = state.audit.filter((a) => match[filter].includes(a.kind));
  return (
    <Screen header={<Header title="Access history" />}>
      <T style={{ marginBottom: space.lg }}>{"Every time someone views your records or access changes, it's logged here. Entries can't be edited or deleted."}</T>
      <Chips<AuditFilter>
        label="Filter history"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: "view", label: "Views" },
          { value: "consent", label: "Consent" },
          { value: "files", label: "Uploads & shares" },
        ]}
      />
      {!list.length && <Empty icon="list-outline" title="No entries" body="Nothing matches this filter yet." />}
      {list.map((a, i) => {
        const day = fmtDate(a.at);
        const show = i === 0 || fmtDate(list[i - 1].at) !== day;
        return (
          <View key={a.id}>
            {show && <T v="overline" style={{ marginTop: space.xl, marginBottom: space.xs }}>{day}</T>}
            <Row icon={auditIcon[a.kind]} iconTone={a.kind === "view" ? "info" : a.kind === "revoke" || a.kind === "reject" ? "danger" : "neutral"} title={a.detail} subtitle={`${a.actor} · ${fmtTime(a.at)}`} />
          </View>
        );
      })}
    </Screen>
  );
}

const st = StyleSheet.create({
  idHero: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: "#EAF2FC", borderWidth: 1, borderColor: "#D3E3F8" },
  idTitle: { fontSize: 28, fontWeight: "800", color: colors.ink, letterSpacing: -0.5 },
  idBox: { flexDirection: "row", gap: space.sm, marginTop: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: "rgba(255,255,255,0.7)" },
  idIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  panel: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  panelHead: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md, backgroundColor: "#EAF2FC" },
  person: { fontSize: 22, fontWeight: "800", color: colors.ink },
  fact: { flexDirection: "row", alignItems: "center", gap: 6 },
  factTile: { flex: 1, alignItems: "center", paddingVertical: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: "rgba(30,111,217,0.12)" },
  factValue: { fontSize: 18, fontWeight: "800", color: colors.ink, marginTop: 2 },
  emergency: { marginTop: space.lg, flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: "#FDEFF1", borderWidth: 1, borderColor: "#F8D5DA" },
  emPhone: { fontSize: 19, fontWeight: "800", color: colors.ink, marginTop: 2 },
  id: { fontSize: 19, fontWeight: "800", color: colors.ink, letterSpacing: 0.3, marginVertical: 2 },
  qr: { padding: 10, backgroundColor: colors.white, borderRadius: radius.lg, ...shadow },
  qrIcon: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" },
  verifyRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  bigIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
});
