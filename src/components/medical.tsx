import { Image } from "expo-image";
import { demoThumbs } from "@/src/mocks/images";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Polyline, Text as SvgText } from "react-native-svg";
import { useApp } from "@/src/store";
import { colors, radius, space } from "@/src/theme";
import type { FamilyMember, LabResult, MedicalRecord, RecordCategory } from "@/src/types";
import { categoryLabel, fmtDate, fmtDate2, fmtShort, fmtSize, labLevel, rangeText } from "@/src/utils";
import { Avatar, Icon, IconName, Pill, T, Tone } from "./ui";

const tileIcon: Record<RecordCategory, [IconName, string, string]> = {
  lab: ["flask", "#1E6FD9", "#E7F0FD"],
  radiology: ["scan", "#1E6FD9", "#E7F0FD"],
  prescription: ["receipt", "#0B3C82", "#EDF2FA"],
  discharge: ["clipboard", "#1E6FD9", "#E7F0FD"],
  diagnosis: ["pulse", "#16A6A8", "#E1F5F4"],
};

export function RecordThumb({ record, size = 64 }: { record: MedicalRecord; size?: number }) {
  const src = demoThumbs[record.id] ?? (record.file.kind === "image" && record.file.uri ? { uri: record.file.uri } : undefined);
  if (src) return <Image source={src} style={{ width: size, height: size, borderRadius: 12, backgroundColor: "#000" }} contentFit="cover" accessibilityIgnoresInvertColors />;
  const [icon, fg, bg] = tileIcon[record.category];
  return (
    <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
      <Icon name={icon} size={size * 0.46} color={fg} />
    </View>
  );
}

export function RecordCard({ record, trailing }: { record: MedicalRecord; trailing?: React.ReactNode }) {
  const { state } = useApp();
  const hospital = state.hospitals.find((h) => h.id === record.hospitalId);
  const size = fmtSize(record.file.sizeKb);
  return (
    <Pressable
      onPress={() => router.push(`/record/${record.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${record.title}, ${hospital?.name ?? "uploaded"}, ${fmtDate(record.date)}`}
      style={({ pressed }) => [st.card, pressed && { opacity: 0.75 }]}
    >
      <RecordThumb record={record} />
      <View style={{ flex: 1, gap: 5 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 6 }}>
          <Text style={st.cardTitle} numberOfLines={2}>{record.title}</Text>
          <Pill label={record.source === "upload" ? "Uploaded" : "Available"} tone={record.source === "upload" ? "info" : "success"} />
        </View>
        <View style={st.meta}>
          <Icon name="business-outline" size={15} color={colors.accent} />
          <Text style={st.metaText} numberOfLines={1}>{hospital?.name ?? "Uploaded by you"}</Text>
        </View>
        <View style={st.meta}>
          <Icon name="calendar-outline" size={15} color={colors.accent} />
          <Text style={st.metaText}>{fmtDate2(record.date)}{size ? ` • ${size}` : ""}</Text>
        </View>
      </View>
      {trailing ?? <Icon name="chevron-forward" size={22} color={colors.primary} />}
    </Pressable>
  );
}

export const categoryIcon: Record<RecordCategory, IconName> = {
  lab: "flask-outline",
  radiology: "scan-outline",
  prescription: "document-text-outline",
  discharge: "bed-outline",
  diagnosis: "clipboard-outline",
};

export function RecordRow({ record, last }: { record: MedicalRecord; last?: boolean }) {
  const { state } = useApp();
  const hospital = state.hospitals.find((h) => h.id === record.hospitalId);
  const flagged = record.results?.filter((r) => labLevel(r) !== "normal").length ?? 0;
  return (
    <Pressable
      onPress={() => router.push(`/record/${record.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${record.title}, ${hospital?.name ?? ""}, ${fmtDate(record.date)}`}
      style={({ pressed }) => [st.recordRow, !last && st.border, pressed && { opacity: 0.6 }]}
    >
      <View style={st.recordIcon}>
        <Icon name={categoryIcon[record.category]} size={18} color={colors.primaryDark} />
      </View>
      <View style={{ flex: 1 }}>
        <T v="h3" numberOfLines={1}>{record.title}</T>
        <T v="small" numberOfLines={1}>{hospital?.name ?? "Unknown facility"}</T>
        <View style={{ flexDirection: "row", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
          <Pill label={categoryLabel[record.category]} />
          {flagged > 0 && <Pill label={`${flagged} outside range`} tone="warning" />}
          {record.source === "upload" && <Pill label="Uploaded by you" tone="info" />}
        </View>
      </View>
      <T v="caption">{fmtShort(record.date)}</T>
    </Pressable>
  );
}

const levelTone: Record<string, Tone> = { normal: "success", low: "warning", high: "warning" };

export function RangeBar({ r }: { r: LabResult }) {
  const lo = r.low ?? (r.high !== undefined ? r.high * 0.5 : 0);
  const hi = r.high ?? (r.low !== undefined ? r.low * 1.5 : 1);
  const span = hi - lo || 1;
  const min = lo - span * 0.5;
  const max = hi + span * 0.5;
  const pos = Math.min(1, Math.max(0, (r.value - min) / (max - min)));
  const left = (lo - min) / (max - min);
  const width = (hi - lo) / (max - min);
  const level = labLevel(r);
  return (
    <View style={st.rangeTrack} accessibilityElementsHidden>
      <View style={[st.rangeOk, { left: `${left * 100}%`, width: `${width * 100}%` }]} />
      <View style={[st.rangeDot, { left: `${pos * 100}%`, backgroundColor: level === "normal" ? colors.success : colors.warning }]} />
    </View>
  );
}

export function ResultRow({ r, last }: { r: LabResult; last?: boolean }) {
  const level = labLevel(r);
  return (
    <View style={[{ paddingVertical: 14 }, !last && st.border]} accessible accessibilityLabel={`${r.name} ${r.value} ${r.unit}, reference ${rangeText(r)}, ${level}`}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <T v="h3">{r.name}</T>
          <T v="caption">Reference {rangeText(r)} {r.unit}</T>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={st.value}>
            {r.value} <Text style={st.unit}>{r.unit}</Text>
          </Text>
          <Pill label={level === "normal" ? "In range" : level === "low" ? "Low" : "High"} tone={levelTone[level]} />
        </View>
      </View>
      <View style={{ marginTop: 10 }}>
        <RangeBar r={r} />
      </View>
    </View>
  );
}

export function MemberSwitcher({ value, onChange, members }: { value: string; onChange: (id: string) => void; members: FamilyMember[] }) {
  if (members.length < 2) return null;
  return (
    <View style={{ flexDirection: "row", gap: space.md, flexWrap: "wrap" }} accessibilityRole="radiogroup" accessibilityLabel="Family member">
      {members.map((m) => {
        const on = m.id === value;
        return (
          <Pressable key={m.id} onPress={() => onChange(m.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={m.name} style={[st.member, on && st.memberOn]}>
            <Avatar name={m.name} size={26} tone={on ? "primary" : "neutral"} />
            <Text style={[st.memberText, on && { color: colors.ink }]}>{m.relation === "You" ? "You" : m.name.split(" ")[0]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function LineChart({
  series,
  dates,
  height = 180,
  band,
}: {
  series: { values: number[]; color: string; label: string }[];
  dates: string[];
  height?: number;
  band?: [number, number];
}) {
  const [w, setW] = useState(0);
  const all = series.flatMap((x) => x.values).concat(band ?? []);
  if (!all.length) return null;
  const pad = { l: 34, r: 8, t: 10, b: 22 };
  const min = Math.floor((Math.min(...all) - 8) / 10) * 10;
  const max = Math.ceil((Math.max(...all) + 8) / 10) * 10;
  const n = dates.length;
  const x = (i: number) => pad.l + (n === 1 ? (w - pad.l - pad.r) / 2 : (i / (n - 1)) * (w - pad.l - pad.r));
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (height - pad.t - pad.b);
  const ticks = [min, Math.round((min + max) / 2), max];
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height }} accessibilityLabel={`Chart of ${series.map((x) => x.label).join(" and ")} over ${n} readings`}>
      {w > 0 && (
        <Svg width={w} height={height}>
          {ticks.map((t) => (
            <Line key={t} x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke={colors.border} strokeWidth={1} />
          ))}
          {ticks.map((t) => (
            <SvgText key={`l${t}`} x={pad.l - 6} y={y(t) + 4} fontSize={10} fill={colors.faint} textAnchor="end">
              {t}
            </SvgText>
          ))}
          {band && <Line x1={pad.l} x2={w - pad.r} y1={y(band[1])} y2={y(band[1])} stroke={colors.success} strokeDasharray="4 4" strokeWidth={1} />}
          {band && <Line x1={pad.l} x2={w - pad.r} y1={y(band[0])} y2={y(band[0])} stroke={colors.success} strokeDasharray="4 4" strokeWidth={1} />}
          {series.map((sr) => (
            <Polyline key={sr.label} points={sr.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={sr.color} strokeWidth={2} strokeLinejoin="round" />
          ))}
          {series.map((sr) => sr.values.map((v, i) => <Circle key={`${sr.label}${i}`} cx={x(i)} cy={y(v)} r={3} fill={colors.surface} stroke={sr.color} strokeWidth={2} />))}
          {[0, n - 1].filter((i, k, arr) => arr.indexOf(i) === k).map((i) => (
            <SvgText key={`d${i}`} x={x(i)} y={height - 6} fontSize={10} fill={colors.faint} textAnchor={i === 0 ? "start" : "end"}>
              {fmtShort(dates[i])}
            </SvgText>
          ))}
        </Svg>
      )}
    </View>
  );
}

// Renders the stored document. Hospital-issued demo records have no scan, so a faithful
// layout of the structured report is drawn instead and labelled as a demo document.
export function DocumentPreview({ record, compact }: { record: MedicalRecord; compact?: boolean }) {
  const { state } = useApp();
  const hospital = state.hospitals.find((h) => h.id === record.hospitalId);
  const patient = record.memberId === state.profile.id ? state.profile.name : state.family.find((m) => m.id === record.memberId)?.name;

  if (record.file.kind === "image" && record.file.uri) {
    return <Image source={{ uri: record.file.uri }} style={{ width: "100%", aspectRatio: 0.75, borderRadius: radius.md, backgroundColor: colors.surfaceAlt }} contentFit="contain" accessibilityLabel={`Scanned document: ${record.title}`} />;
  }
  if (record.file.kind === "pdf") {
    return (
      <View style={[st.paper, { alignItems: "center", paddingVertical: 40 }]}>
        <Icon name="document-attach-outline" size={40} color={colors.danger} />
        <T v="h3" style={{ marginTop: space.md }} numberOfLines={1}>{record.file.name}</T>
        <T v="small">PDF · {record.file.sizeKb ? `${record.file.sizeKb} KB` : "size unknown"}</T>
      </View>
    );
  }

  const rows = compact ? record.results?.slice(0, 3) : record.results;
  return (
    <View style={st.paper} accessibilityLabel={`Document preview: ${record.title}`}>
      <View style={st.paperHead}>
        <View style={{ flex: 1 }}>
          <Text style={st.paperHosp}>{hospital?.name ?? "Facility"}</Text>
          <Text style={st.paperSmall}>{hospital?.city} · Tel {hospital?.phone}</Text>
        </View>
        <Text style={st.demoStamp}>DEMO</Text>
      </View>
      <View style={st.paperMeta}>
        <Text style={st.paperSmall}>Patient: {patient}</Text>
        <Text style={st.paperSmall}>Date: {fmtDate(record.date)}</Text>
      </View>
      <Text style={st.paperTitle}>{record.title.toUpperCase()}</Text>
      {rows?.map((r) => (
        <View key={r.name} style={st.paperRow}>
          <Text style={[st.paperCell, { flex: 2 }]}>{r.name}</Text>
          <Text style={[st.paperCell, { flex: 1, fontWeight: labLevel(r) === "normal" ? "400" : "700" }]}>
            {r.value} {labLevel(r) === "high" ? "H" : labLevel(r) === "low" ? "L" : ""}
          </Text>
          <Text style={[st.paperCell, { flex: 1 }]}>{r.unit}</Text>
          {!compact && <Text style={[st.paperCell, { flex: 1 }]}>{rangeText(r)}</Text>}
        </View>
      ))}
      {!!record.findings && !compact && <Text style={st.paperText}>FINDINGS: {record.findings}</Text>}
      {!!record.impression && <Text style={st.paperText}>IMPRESSION: {record.impression}</Text>}
      {record.medications?.map((m, i) => (
        <Text key={m.name} style={st.paperText}>
          {i + 1}. {m.name} — {m.dose}, {m.frequency} × {m.duration}
        </Text>
      ))}
      {!!record.summary && !record.results && !compact && <Text style={st.paperText}>{record.summary}</Text>}
      {!compact && <Text style={[st.paperSmall, { marginTop: 16 }]}>{record.doctor ? `Signed: ${record.doctor}` : "Electronically generated report"}</Text>}
    </View>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: "700", color: colors.ink },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { fontSize: 13.5, color: colors.inkSoft, flexShrink: 1 },
  border: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  recordRow: { flexDirection: "row", gap: space.md, paddingVertical: 14, alignItems: "flex-start" },
  recordIcon: { width: 38, height: 38, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  value: { fontSize: 17, fontWeight: "700", color: colors.ink, marginBottom: 4 },
  unit: { fontSize: 12, fontWeight: "400", color: colors.muted },
  rangeTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt },
  rangeOk: { position: "absolute", height: 6, backgroundColor: "#CBE7D6", borderRadius: 3 },
  rangeDot: { position: "absolute", top: -3, width: 12, height: 12, marginLeft: -6, borderRadius: 6, borderWidth: 2, borderColor: colors.surface },
  member: { flexDirection: "row", alignItems: "center", gap: 6, paddingLeft: 4, paddingRight: 12, height: 36, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  memberOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  memberText: { fontSize: 13, fontWeight: "600", color: colors.muted },
  paper: { backgroundColor: "#FFFEFB", borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: space.lg },
  paperHead: { flexDirection: "row", borderBottomWidth: 2, borderBottomColor: colors.ink, paddingBottom: 8 },
  paperHosp: { fontSize: 13, fontWeight: "700", color: colors.ink },
  paperSmall: { fontSize: 10, color: colors.muted },
  paperMeta: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  paperTitle: { fontSize: 11, fontWeight: "700", color: colors.ink, textAlign: "center", marginVertical: 12, letterSpacing: 1 },
  paperRow: { flexDirection: "row", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border, paddingVertical: 5 },
  paperCell: { fontSize: 10, color: colors.ink },
  paperText: { fontSize: 10, lineHeight: 15, color: colors.ink, marginTop: 6 },
  demoStamp: { fontSize: 9, fontWeight: "700", color: colors.danger, borderWidth: 1, borderColor: colors.danger, paddingHorizontal: 4, alignSelf: "flex-start", letterSpacing: 1 },
});
