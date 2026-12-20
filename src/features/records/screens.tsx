import { Image } from "expo-image";
import * as MailComposer from "expo-mail-composer";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { router, useLocalSearchParams } from "expo-router";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { categoryIcon, DocumentPreview, MemberSwitcher, RecordCard, RecordThumb, ResultRow } from "@/src/components/medical";
import { Banner, Button, Card, Chips, Empty, ErrorView, Header, Icon, IconButton, IconName, Loading, Option, Pill, Screen, Section, Select, T } from "@/src/components/ui";
import { demoImages } from "@/src/mocks/images";
import { api, ReportExplanation } from "@/src/services/api";
import { doctorById, useApp, useMembers, useT } from "@/src/store";
import { colors, radius, space } from "@/src/theme";
import type { MedicalRecord, RecordCategory } from "@/src/types";
import { categoryLabel, confirm, fmtDate, fmtDate2, fmtMonth, fmtShort, fmtSize, fmtTime, labLevel, modality, notify, rangeText } from "@/src/utils";

type CatFilter = RecordCategory | "all";
type DateFilter = "any" | "30" | "180" | "365";
type Modality = "all" | "xray" | "ct" | "mri" | "ultrasound";
const DAY = 86400000;
const CAT_TABS: Option<CatFilter>[] = [
  { value: "all", label: "All", icon: "albums" },
  { value: "lab", label: "Lab Reports", icon: "flask" },
  { value: "radiology", label: "Radiology", icon: "scan" },
  { value: "prescription", label: "Prescriptions", icon: "receipt" },
  { value: "discharge", label: "Discharge", icon: "clipboard" },
  { value: "diagnosis", label: "Diagnosis", icon: "pulse" },
];

export function RecordsScreen() {
  const t = useT();
  const { state } = useApp();
  const members = useMembers().filter((m) => m.permissions.viewRecords);
  const { member } = useLocalSearchParams<{ member?: string }>();
  const [memberId, setMemberId] = useState(member ?? state.profile.id);
  const [prevMember, setPrevMember] = useState(member);
  if (member !== prevMember) {
    setPrevMember(member);
    if (member) setMemberId(member);
  }
  const [now] = useState(Date.now);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CatFilter>("all");
  const [mod, setMod] = useState<Modality>("all");
  const [hospital, setHospital] = useState("all");
  const [range, setRange] = useState<DateFilter>("any");

  const mine = state.records.filter((r) => r.memberId === memberId).sort((a, b) => b.date.localeCompare(a.date));
  const hospitalsWithRecords = state.hospitals.filter((h) => mine.some((r) => r.hospitalId === h.id));
  const query = q.trim().toLowerCase();
  const list = mine.filter(
    (r) =>
      (cat === "all" || r.category === cat) &&
      (cat !== "radiology" || mod === "all" || modality(r.title) === mod) &&
      (hospital === "all" || r.hospitalId === hospital) &&
      (range === "any" || now - new Date(r.date).getTime() <= Number(range) * DAY) &&
      (!query ||
        [r.title, r.doctor ?? "", state.hospitals.find((h) => h.id === r.hospitalId)?.name ?? "", ...(r.results?.map((x) => x.name) ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(query)),
  );
  const clear = () => {
    setQ("");
    setCat("all");
    setMod("all");
    setHospital("all");
    setRange("any");
  };
  const radiology = cat === "radiology";

  return (
    <Screen
      wave={false}
      header={
        <Header
          title={radiology ? "Radiology Reports" : t("records.title")}
          subtitle={radiology ? "View your X-Ray, CT, MRI and other scans" : "All your medical records in one place"}
          right={<IconButton name="git-commit-outline" label="Medical timeline" onPress={() => router.push("/timeline")} />}
        />
      }
      overlay={
        !radiology && (
          <Pressable onPress={() => router.push("/upload")} accessibilityRole="button" accessibilityLabel="Upload report" style={st.fab}>
            <Icon name="cloud-upload-outline" size={28} color={colors.white} />
            <Text style={st.fabText}>Upload{"\n"}Report</Text>
          </Pressable>
        )
      }
    >
      <MemberSwitcher members={members} value={memberId} onChange={setMemberId} />
      <View style={[st.search, members.length > 1 && { marginTop: space.lg }]}>
        <Icon name="search" size={22} color={colors.primary} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={radiology ? "Search radiology reports..." : "Search records..."}
          placeholderTextColor={colors.faint}
          style={st.searchInput}
          accessibilityLabel="Search records"
          returnKeyType="search"
        />
        {!!q && (
          <Pressable onPress={() => setQ("")} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8}>
            <Icon name="close-circle" size={20} color={colors.faint} />
          </Pressable>
        )}
      </View>
      {!radiology && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, marginTop: space.md }}>
          <Select compact label="Hospital" icon="business" value={hospital} onChange={setHospital} options={[{ value: "all", label: "All Hospitals" }, ...hospitalsWithRecords.map((h) => ({ value: h.id, label: h.name }))]} />
          <Select compact label="Category" icon="grid" value={cat} onChange={setCat} options={[{ value: "all", label: "All Categories" }, ...CAT_TABS.slice(1)]} />
          <Select<DateFilter>
            compact
            label="Date"
            icon="calendar-outline"
            value={range}
            onChange={setRange}
            options={[
              { value: "any", label: "All Time" },
              { value: "30", label: "Last 30 days" },
              { value: "180", label: "Last 6 months" },
              { value: "365", label: "Last year" },
            ]}
          />
        </ScrollView>
      )}
      <View style={{ marginTop: space.md }}>
        <Chips<CatFilter> label="Category" value={cat} onChange={setCat} options={CAT_TABS} />
      </View>
      {radiology && (
        <View style={{ marginTop: space.md }}>
          <Chips<Modality>
            label="Scan type"
            value={mod}
            onChange={setMod}
            options={[
              { value: "all", label: "All" },
              { value: "xray", label: "X-Ray" },
              { value: "ct", label: "CT Scan" },
              { value: "mri", label: "MRI" },
              { value: "ultrasound", label: "Ultrasound" },
            ]}
          />
        </View>
      )}

      {mine.length === 0 ? (
        <Empty icon="folder-open-outline" title="No records yet" body="Finalised reports from linked hospitals appear here. You can upload older reports yourself." action="Upload a report" onAction={() => router.push("/upload")} />
      ) : list.length === 0 ? (
        <Empty icon="search-outline" title="No matching records" body="Try a different search or clear the filters." action="Clear filters" onAction={clear} />
      ) : (
        <View style={{ gap: space.md, marginTop: space.lg }}>
          {list.map((r) => (
            <RecordCard key={r.id} record={r} />
          ))}
        </View>
      )}
      {radiology ? (
        <>
          <Banner style={{ marginTop: space.lg }} icon="information-circle" body="Your radiology reports are stored with the original document and can be opened anytime." />
          <Button label="Upload New Report" icon="cloud-upload-outline" variant="soft" style={{ marginTop: space.lg }} onPress={() => router.push("/upload")} />
        </>
      ) : (
        <Banner style={{ marginTop: space.lg, marginRight: 86 }} icon="shield-checkmark" title="You control access" body="Only you and doctors you approve can see your records." onPress={() => router.push("/consents")} />
      )}
    </Screen>
  );
}

function useRecord() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useApp();
  return state.records.find((r) => r.id === id);
}

function NotFound() {
  return (
    <Screen header={<Header />}>
      <ErrorView title="Record not found" body="It may have been removed, or you no longer have access to it." onRetry={() => router.replace("/records")} />
    </Screen>
  );
}

const esc = (v: string) => v.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

function reportHtml(record: MedicalRecord, hospital: string, patient: string) {
  const rows = (record.results ?? [])
    .map((r) => `<tr><td>${esc(r.name)}</td><td><b>${r.value}</b> ${esc(r.unit)}</td><td>${esc(rangeText(r))}</td><td>${labLevel(r) === "normal" ? "In range" : labLevel(r) === "low" ? "Low" : "High"}</td></tr>`)
    .join("");
  const block = (title: string, body?: string) => (body ? `<h3>${title}</h3><p>${esc(body)}</p>` : "");
  return `<html><head><meta name="viewport" content="width=device-width"/><style>
body{font-family:-apple-system,Roboto,Arial,sans-serif;color:#0B1F44;padding:24px}h1{font-size:20px;margin:0}h3{font-size:14px;margin:18px 0 4px}
p,td,th{font-size:12px}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border-bottom:1px solid #DDE6F2;padding:6px;text-align:left}
.meta{color:#5A6B88;font-size:12px;margin-top:4px}.foot{margin-top:28px;color:#8A99B2;font-size:10px}</style></head><body>
<h1>${esc(record.title)}</h1><div class="meta">${esc(hospital)} · ${fmtDate(record.date)} · Patient: ${esc(patient)}${record.doctor ? ` · ${esc(record.doctor)}` : ""}</div>
${rows ? `<table><tr><th>Parameter</th><th>Result</th><th>Reference range</th><th>Status</th></tr>${rows}</table>` : ""}
${block("Findings", record.findings)}${block("Impression", record.impression)}
${record.medications?.length ? `<h3>Medicines</h3>${record.medications.map((m) => `<p>${esc(m.name)}: ${esc(m.dose)}, ${esc(m.frequency)} for ${esc(m.duration)}</p>`).join("")}` : ""}
${block(record.results ? "" : "Summary", record.results ? undefined : record.summary)}
${record.doctorNote ? block(`Doctor's note (${esc(record.doctorNote.by)})`, record.doctorNote.text) : ""}
<div class="foot">Exported from HealthSathi${record.source === "hospital" ? " from the hospital-issued report" : "; uploaded by the patient, not verified by a hospital"}.</div></body></html>`;
}

function useReportActions() {
  const { state, dispatch } = useApp();
  const meta = (r: MedicalRecord) => ({
    hospital: state.hospitals.find((h) => h.id === r.hospitalId)?.name ?? "Uploaded by patient",
    patient: r.memberId === state.profile.id ? state.profile.name : (state.family.find((m) => m.id === r.memberId)?.name ?? ""),
  });
  const html = (r: MedicalRecord) => {
    const m = meta(r);
    return reportHtml(r, m.hospital, m.patient);
  };
  const guarded = (r: MedicalRecord, what: string, run: () => Promise<void>) => {
    const go = async () => {
      try {
        await run();
        dispatch({ type: "audit", kind: "share", detail: `${what} ${r.title}` });
      } catch {
        notify("That didn't work", "Nothing was shared. Try again.");
      }
    };
    if (state.prefs.confirmShare) confirm("Take this report out of HealthSathi?", "Once it leaves the app, its access can no longer be tracked or revoked.", "Continue", go, false);
    else go();
  };
  const pdf = async (r: MedicalRecord) => (r.file.uri ? r.file.uri : (await Print.printToFileAsync({ html: html(r) })).uri);
  return {
    download: (r: MedicalRecord) =>
      guarded(r, "Downloaded", async () => {
        if (Platform.OS === "web") return Print.printAsync({ html: html(r) });
        await Sharing.shareAsync(await pdf(r), { mimeType: r.file.kind === "image" ? "image/jpeg" : "application/pdf", dialogTitle: "Save report" });
      }),
    share: (r: MedicalRecord) =>
      guarded(r, "Shared", async () => {
        if (Platform.OS !== "web" && (await Sharing.isAvailableAsync())) return Sharing.shareAsync(await pdf(r), { dialogTitle: "Share report" });
        const m = meta(r);
        const lines = r.results?.map((x) => `${x.name}: ${x.value} ${x.unit}`) ?? [];
        await Share.share({ title: r.title, message: [r.title, `${m.hospital} · ${fmtDate(r.date)}`, ...lines, r.impression ?? r.summary ?? ""].filter(Boolean).join("\n") });
      }),
    email: (r: MedicalRecord) =>
      guarded(r, "Emailed", async () => {
        if (Platform.OS !== "web" && (await MailComposer.isAvailableAsync())) {
          await MailComposer.composeAsync({ subject: r.title, body: `${r.title} — ${meta(r).hospital}, ${fmtDate(r.date)}`, attachments: [await pdf(r)] });
          return;
        }
        await Linking.openURL(`mailto:?subject=${encodeURIComponent(r.title)}&body=${encodeURIComponent(`${r.title} — ${meta(r).hospital}, ${fmtDate(r.date)}`)}`);
      }),
    print: (r: MedicalRecord) => guarded(r, "Printed", () => Print.printAsync({ html: html(r) })),
  };
}

function ActionBar({ record }: { record: MedicalRecord }) {
  const a = useReportActions();
  return (
    <>
      <Button label="Download Report (PDF)" icon="download-outline" variant="secondary" style={{ marginTop: space.xl, borderColor: colors.accent }} onPress={() => a.download(record)} />
      <View style={{ flexDirection: "row", gap: space.sm, marginTop: space.md }}>
        <Button label="Share" icon="share-social-outline" variant="secondary" small style={{ flex: 1 }} onPress={() => a.share(record)} />
        <Button label="Email" icon="mail-outline" variant="secondary" small style={{ flex: 1 }} onPress={() => a.email(record)} />
        <Button label="Print" icon="print-outline" variant="secondary" small style={{ flex: 1 }} onPress={() => a.print(record)} />
      </View>
    </>
  );
}

function SourceCard({ record }: { record: MedicalRecord }) {
  const { state } = useApp();
  const hospital = state.hospitals.find((h) => h.id === record.hospitalId);
  const member = record.memberId === state.profile.id ? undefined : state.family.find((m) => m.id === record.memberId);
  return (
    <View style={st.source}>
      <RecordThumb record={record} size={60} />
      <View style={{ flex: 1, gap: 3 }}>
        <T v="h3" style={{ fontSize: 16 }} numberOfLines={2}>{hospital?.name ?? "Uploaded by you"}</T>
        {!!hospital && <T v="small" style={{ color: colors.inkSoft }}>{hospital.city}</T>}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Icon name="calendar-outline" size={15} color={colors.accent} />
          <T v="small" style={{ color: colors.inkSoft }}>{fmtDate2(record.date)} • {fmtTime(record.date)}</T>
        </View>
        {member && <Pill label={member.name} tone="primary" />}
      </View>
      {record.source === "hospital" ? <Pill label="Available" tone="success" icon="checkmark-circle" /> : <Pill label="Uploaded" tone="info" icon="person" />}
    </View>
  );
}

function Panel({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <View style={st.panel}>
      <View style={st.panelHead}>
        <Icon name={icon} size={24} color={colors.accent} />
        <T v="h2">{title}</T>
      </View>
      <View style={{ padding: space.lg }}>{children}</View>
    </View>
  );
}

function LabBody({ record }: { record: MedicalRecord }) {
  const [tab, setTab] = useState<"report" | "summary" | "note">("report");
  const results = record.results ?? [];
  const flagged = results.filter((r) => labLevel(r) !== "normal").length;
  return (
    <>
      <View style={{ marginTop: space.lg }}>
        <Chips
          label="Report sections"
          value={tab}
          onChange={setTab}
          options={[
            { value: "report", label: "Report", icon: "document-text" },
            { value: "summary", label: "Summary", icon: "bar-chart" },
            { value: "note", label: "Doctor's Note", icon: "medical" },
          ]}
        />
      </View>
      {tab === "report" && (
        <>
          <View style={[st.summary, { marginTop: space.lg }]}>
            <Icon name="checkmark-circle" size={30} color={colors.accent} />
            <View style={{ flex: 1, gap: 6 }}>
              <T v="h2">Report Summary</T>
              <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
                <T style={{ color: colors.inkSoft, fontSize: 16 }}>Overall Status</T>
                <Pill big label={flagged ? `${flagged} outside range` : "Normal"} tone={flagged ? "warning" : "success"} />
              </View>
              <T style={{ color: colors.inkSoft }}>
                {flagged ? `${flagged} of ${results.length} values are outside the lab's reference range.` : "All values are within the lab's reference range."}
              </T>
            </View>
          </View>
          <View style={[st.panel, { marginTop: space.lg }]}>
            <View style={st.panelHead}>
              <Icon name="water" size={24} color={colors.accent} />
              <T v="h2">Detailed Results</T>
            </View>
            <View style={[st.tr, { backgroundColor: "#F6F9FE" }]}>
              {["Parameter", "Result", "Range", "Status"].map((h, i) => (
                <Text key={h} style={[st.th, { flex: COLS[i] }]}>{h}</Text>
              ))}
            </View>
            {results.map((r) => {
              const level = labLevel(r);
              return (
                <View key={r.name} style={st.tr} accessible accessibilityLabel={`${r.name} ${r.value} ${r.unit}, range ${rangeText(r)}, ${level}`}>
                  <Text style={[st.td, { flex: COLS[0] }]}>{r.name}</Text>
                  <Text style={[st.td, { flex: COLS[1] }]}>{r.value} {r.unit}</Text>
                  <Text style={[st.td, { flex: COLS[2] }]}>{rangeText(r)}</Text>
                  <View style={{ flex: COLS[3], flexDirection: "row", alignItems: "center", gap: 3 }}>
                    <Icon name={level === "normal" ? "checkmark-circle" : "alert-circle"} size={16} color={level === "normal" ? colors.success : colors.warning} />
                    <Text style={[st.td, { color: level === "normal" ? colors.success : colors.warning }]}>{level === "normal" ? "Normal" : level === "low" ? "Low" : "High"}</Text>
                  </View>
                </View>
              );
            })}
          </View>
          {record.doctorNote && <DoctorNote record={record} />}
          <Pressable onPress={() => router.push(`/record/${record.id}/original`)} accessibilityRole="button" style={st.originalLink}>
            <Icon name="document-outline" size={18} color={colors.accent} />
            <Text style={{ color: colors.accent, fontWeight: "600" }}>View original document</Text>
          </Pressable>
        </>
      )}
      {tab === "summary" && (
        <>
          <Card style={{ marginTop: space.lg, paddingVertical: 0 }}>
            {results.map((r, i) => (
              <ResultRow key={r.name} r={r} last={i === results.length - 1} />
            ))}
          </Card>
          <Banner style={{ marginTop: space.lg }} tone="info" icon="sparkles" title="Explain in plain language" body="AI-generated summary of each value. Not a diagnosis." onPress={() => router.push(`/record/${record.id}/explain`)} />
        </>
      )}
      {tab === "note" &&
        (record.doctorNote ? (
          <DoctorNote record={record} />
        ) : (
          <Empty icon="medical-outline" title="No doctor's note" body="Notes appear here when the reporting doctor adds one to this report." />
        ))}
    </>
  );
}
const COLS = [1.35, 1.1, 1.05, 1];

function DoctorNote({ record }: { record: MedicalRecord }) {
  if (!record.doctorNote) return null;
  return (
    <View style={[st.summary, { marginTop: space.lg }]}>
      <Icon name="bulb-outline" size={28} color={colors.accent} />
      <View style={{ flex: 1 }}>
        <T v="h2">{"Doctor's Note"}</T>
        <T style={{ color: colors.inkSoft, marginTop: 4 }}>{record.doctorNote.text}</T>
        <T v="small" style={{ textAlign: "right", marginTop: space.sm, color: colors.ink }}>— {record.doctorNote.by}</T>
      </View>
    </View>
  );
}

function RadiologyBody({ record }: { record: MedicalRecord }) {
  const { state } = useApp();
  const a = useReportActions();
  const images = demoImages[record.id] ?? (record.file.kind === "image" && record.file.uri ? [{ uri: record.file.uri }] : []);
  const [index, setIndex] = useState(0);
  const hospital = state.hospitals.find((h) => h.id === record.hospitalId);
  const info: [IconName, string, string][] = [
    ["business", "Hospital", hospital?.name ?? "Uploaded by you"],
    ["document-text", "Report ID", `HS-${record.id.toUpperCase()}`],
    ["calendar", "Date & Time", `${fmtDate2(record.date)} • ${fmtTime(record.date)}`],
    ["person", "Doctor", record.doctor ?? "Not recorded"],
  ];
  const [headline, ...rest] = (record.impression ?? "").split(/(?<=\.)\s+/);
  return (
    <>
      {images.length ? (
        <View style={st.viewer}>
          <Image source={images[index]} style={{ width: "100%", height: "100%" }} contentFit="contain" accessibilityLabel={`${record.title}, image ${index + 1} of ${images.length}`} />
          <View style={st.counter}>
            <Text style={{ color: colors.white, fontWeight: "600" }}>{index + 1} / {images.length}</Text>
          </View>
          <Pressable onPress={() => router.push(`/record/${record.id}/original`)} accessibilityRole="button" accessibilityLabel="Open full screen" style={st.full}>
            <Icon name="expand" size={24} color={colors.white} />
          </Pressable>
          {(["back", "forward"] as const).map((dir) => {
            const next = dir === "back" ? index - 1 : index + 1;
            const off = next < 0 || next >= images.length;
            return (
              <Pressable
                key={dir}
                onPress={() => setIndex(next)}
                disabled={off}
                accessibilityRole="button"
                accessibilityLabel={dir === "back" ? "Previous image" : "Next image"}
                style={[st.arrow, dir === "back" ? { left: 12 } : { right: 12 }, off && { opacity: 0.35 }]}
              >
                <Icon name={`chevron-${dir}`} size={24} color={colors.white} />
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Pressable onPress={() => router.push(`/record/${record.id}/original`)} accessibilityRole="button" accessibilityLabel="View original document" style={{ maxHeight: 220, overflow: "hidden", borderRadius: radius.lg }}>
          <DocumentPreview record={record} compact />
        </Pressable>
      )}
      <View style={[st.panel, { flexDirection: "row", flexWrap: "wrap", padding: space.md, marginTop: space.lg }]}>
        {info.map(([icon, label, value]) => (
          <View key={label} style={st.infoCell}>
            <Icon name={icon} size={24} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <T v="small">{label}</T>
              <T style={{ color: colors.ink, fontSize: 14 }} numberOfLines={2}>{value}</T>
            </View>
          </View>
        ))}
      </View>
      {!!record.findings && (
        <View style={{ marginTop: space.lg }}>
          <Panel icon="list" title="Findings">
            <T style={{ color: colors.ink, lineHeight: 23 }}>{record.findings}</T>
          </Panel>
        </View>
      )}
      {!!record.impression && (
        <View style={{ marginTop: space.lg }}>
          <Panel icon="bulb-outline" title="Impression">
            <View style={st.impression}>
              <Icon name="document-text" size={26} color={colors.accent} />
              <View style={{ flex: 1 }}>
                <Text style={st.impressionHead}>{headline}</Text>
                {!!rest.length && <T style={{ color: colors.inkSoft }}>{rest.join(" ")}</T>}
              </View>
            </View>
          </Panel>
        </View>
      )}
      <View style={[st.panel, st.fileRow]}>
        <Icon name="document-attach" size={30} color={colors.danger} />
        <View style={{ flex: 1 }}>
          <T style={{ color: colors.ink, fontWeight: "600" }} numberOfLines={1}>{record.file.name}</T>
          {!!record.file.sizeKb && <T v="small">({fmtSize(record.file.sizeKb)})</T>}
        </View>
        <Button label="Download" icon="download-outline" variant="secondary" small style={{ borderColor: colors.accent }} onPress={() => a.download(record)} />
      </View>
    </>
  );
}

function GenericBody({ record }: { record: MedicalRecord }) {
  return (
    <>
      <Pressable onPress={() => router.push(`/record/${record.id}/original`)} accessibilityRole="button" accessibilityLabel="View original document" style={st.thumbWrap}>
        <View style={{ maxHeight: 170, overflow: "hidden" }} pointerEvents="none">
          <DocumentPreview record={record} compact />
        </View>
        <View style={st.thumbBar}>
          <Icon name="document-outline" size={16} color={colors.ink} />
          <Text style={{ flex: 1, color: colors.ink, fontWeight: "500" }} numberOfLines={1}>{record.file.name}</Text>
          <Text style={{ color: colors.accent, fontWeight: "600" }}>View original</Text>
        </View>
      </Pressable>
      {!!record.medications?.length && (
        <View style={{ marginTop: space.lg }}>
          <Panel icon="medkit" title="Medicines">
            {record.medications.map((m, i) => (
              <View key={m.name} style={[{ paddingVertical: 10 }, i < record.medications!.length - 1 && st.border]}>
                <T v="h3">{m.name}</T>
                <T v="small">{m.dose} · {m.frequency} · {m.duration}</T>
              </View>
            ))}
          </Panel>
        </View>
      )}
      {!!record.summary && (
        <View style={{ marginTop: space.lg }}>
          <Panel icon="reader" title={record.category === "discharge" ? "Summary" : "Notes"}>
            <T style={{ color: colors.ink }}>{record.summary}</T>
          </Panel>
        </View>
      )}
      {!!record.findings && (
        <View style={{ marginTop: space.lg }}>
          <Panel icon="list" title="Findings">
            <T style={{ color: colors.ink }}>{record.findings}</T>
          </Panel>
        </View>
      )}
      <DoctorNote record={record} />
    </>
  );
}

export function RecordDetailScreen() {
  const record = useRecord();
  if (!record) return <NotFound />;
  const lab = !!record.results?.length;
  const radiology = record.category === "radiology";
  return (
    <Screen
      header={
        <Header
          icon={radiology ? "image" : undefined}
          title={lab ? "Lab Report Details" : radiology ? "Radiology Report" : categoryLabel[record.category]}
          subtitle={radiology ? `${record.title} – ${fmtDate2(record.date)}` : record.title}
        />
      }
    >
      {!radiology && <SourceCard record={record} />}
      {lab ? <LabBody record={record} /> : radiology ? <RadiologyBody record={record} /> : <GenericBody record={record} />}
      <ActionBar record={record} />
      <Banner style={{ marginTop: space.lg }} icon="information-circle" body={record.source === "hospital" ? "For any query, contact your hospital or doctor." : "Uploaded by you. Not verified by a hospital."} />
    </Screen>
  );
}

export function OriginalDocumentScreen() {
  const record = useRecord();
  const { state } = useApp();
  const a = useReportActions();
  if (!record) return <NotFound />;
  const hospital = state.hospitals.find((h) => h.id === record.hospitalId);
  const images = demoImages[record.id];
  return (
    <Screen header={<Header title="Original document" subtitle={record.file.name} />} footer={<Button label="Download" icon="download-outline" onPress={() => a.download(record)} />}>
      <Banner
        tone="neutral"
        icon="lock-closed-outline"
        body={
          record.source === "hospital"
            ? `Stored exactly as issued by ${hospital?.name}. It cannot be edited. This demo document is drawn from sample data.`
            : "Stored exactly as you uploaded it. It is not verified by a hospital."
        }
      />
      {images?.map((src, i) => (
        <Image key={i} source={src} style={{ width: "100%", aspectRatio: 1, marginTop: space.lg, borderRadius: radius.md, backgroundColor: "#000" }} contentFit="contain" accessibilityLabel={`Scan image ${i + 1}`} />
      ))}
      <View style={{ marginTop: space.lg }}>
        <DocumentPreview record={record} />
      </View>
      {record.file.kind === "pdf" && <T v="small" style={{ marginTop: space.md, textAlign: "center" }}>{"PDF preview opens in your device's viewer via Download."}</T>}
    </Screen>
  );
}

export function ExplainScreen() {
  const record = useRecord();
  const [data, setData] = useState<ReportExplanation>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!record?.results?.length) return;
    let live = true;
    api.explainReport(record).then(
      (d) => live && setData(d),
      () => live && setError(true),
    );
    return () => {
      live = false;
    };
  }, [record, attempt]);
  const retry = () => {
    setError(false);
    setData(undefined);
    setAttempt((a) => a + 1);
  };

  if (!record) return <NotFound />;
  const header = <Header title="Report explanation" subtitle={record.title} />;
  if (!record.results?.length)
    return (
      <Screen header={header}>
        <Empty icon="sparkles-outline" title="Not available for this report" body="Explanations are available for lab reports with measured values." />
      </Screen>
    );
  return (
    <Screen header={header}>
      <Banner tone="warning" icon="sparkles-outline" title="AI-generated · not a diagnosis" body="This explanation is produced automatically to help you read the report. Discuss results with your doctor before making any health decision." />
      {error ? (
        <ErrorView body="We couldn't prepare the explanation. Your report is unaffected." onRetry={retry} />
      ) : !data ? (
        <Loading label="Reading values from the report…" />
      ) : (
        <>
          <Section title="Verification">
            <Card style={{ paddingVertical: 4 }}>
              <View style={st.verify}>
                <Icon name="checkmark-circle" size={18} color={colors.success} />
                <T style={{ flex: 1 }}>{record.source === "hospital" ? "Values taken from the hospital-issued report" : "Values read from your upload"}</T>
              </View>
              <View style={st.verify}>
                <Icon name="alert-circle-outline" size={18} color={colors.warning} />
                <T style={{ flex: 1 }}>Explanation not reviewed by a clinician</T>
              </View>
            </Card>
          </Section>
          <Section title="Summary">
            <Card>
              <T style={{ color: colors.ink }}>{data.summary}</T>
              <T v="caption" style={{ marginTop: space.md }}>Generated by {data.model}</T>
            </Card>
          </Section>
          <Section title="Each value, in plain language">
            <View style={{ gap: space.md }}>
              {record.results.map((r) => {
                const level = labLevel(r);
                return (
                  <Card key={r.name}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <T v="h3">{r.name}</T>
                      <Pill label={`${r.value} ${r.unit}`} tone={level === "normal" ? "success" : "warning"} />
                    </View>
                    <T style={{ marginTop: space.sm }}>{r.explanation}</T>
                  </Card>
                );
              })}
            </View>
          </Section>
          <Section title="Questions to ask your doctor">
            <Card>
              {data.questions.map((q) => (
                <View key={q} style={{ flexDirection: "row", gap: space.sm, marginBottom: 6 }}>
                  <T>•</T>
                  <T style={{ flex: 1 }}>{q}</T>
                </View>
              ))}
            </Card>
          </Section>
          <Button label="View original report" variant="secondary" icon="document-outline" style={{ marginTop: space.xxl }} onPress={() => router.push(`/record/${record.id}/original`)} />
        </>
      )}
    </Screen>
  );
}

type TimelineItem = { id: string; at: string; icon: Parameters<typeof Icon>[0]["name"]; title: string; body: string; href?: string };

export function TimelineScreen() {
  const { state } = useApp();
  const members = useMembers().filter((m) => m.permissions.viewRecords);
  const [memberId, setMemberId] = useState(state.profile.id);
  const items = useMemo(() => {
    const out: TimelineItem[] = [
      ...state.records
        .filter((r) => r.memberId === memberId)
        .map((r) => ({ id: r.id, at: r.date, icon: categoryIcon[r.category], title: r.title, body: state.hospitals.find((h) => h.id === r.hospitalId)?.name ?? "", href: `/record/${r.id}` })),
      ...state.medicines
        .filter((m) => m.memberId === memberId)
        .map((m) => ({ id: m.id, at: m.startDate, icon: "medkit-outline" as const, title: `Started ${m.name} ${m.strength}`, body: m.prescribedBy ?? "Added by you" })),
    ];
    if (memberId === state.profile.id)
      out.push(
        ...state.grants.map((g) => ({ id: g.id, at: g.grantedAt, icon: "shield-checkmark-outline" as const, title: `Access granted to ${doctorById(g.doctorId)?.name}`, body: g.scope === "full" ? "Full history" : `${g.recordIds.length} selected record(s)` })),
      );
    return out.sort((a, b) => b.at.localeCompare(a.at));
  }, [state, memberId]);

  return (
    <Screen header={<Header title="Medical timeline" />}>
      <MemberSwitcher members={members} value={memberId} onChange={setMemberId} />
      {!items.length && <Empty icon="git-commit-outline" title="Nothing on the timeline yet" body="Reports, medicines and access changes appear here in date order." />}
      <View style={{ marginTop: space.md }}>
        {items.map((it, i) => {
          const month = fmtMonth(it.at);
          const showMonth = i === 0 || fmtMonth(items[i - 1].at) !== month;
          return (
            <View key={it.id}>
              {showMonth && <T v="overline" style={{ marginTop: space.xl, marginBottom: space.sm }}>{month}</T>}
              <Pressable disabled={!it.href} onPress={() => it.href && router.push(it.href as `/record/${string}`)} style={st.tlRow} accessibilityRole={it.href ? "button" : undefined}>
                <View style={st.tlRail}>
                  <View style={st.tlDot}>
                    <Icon name={it.icon} size={14} color={colors.primaryDark} />
                  </View>
                  <View style={st.tlLine} />
                </View>
                <View style={{ flex: 1, paddingBottom: space.lg }}>
                  <T v="h3">{it.title}</T>
                  <T v="small">
                    {it.body} · {fmtShort(it.at)}
                  </T>
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  searchInput: { flex: 1, fontSize: 15, color: colors.ink, outlineWidth: 0 },
  thumbWrap: { marginTop: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: "hidden", backgroundColor: colors.surface },
  thumbBar: { flexDirection: "row", alignItems: "center", gap: space.sm, padding: space.md, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
  border: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  verify: { flexDirection: "row", gap: space.sm, alignItems: "center", paddingVertical: 10 },
  tlRow: { flexDirection: "row", gap: space.md },
  tlRail: { alignItems: "center", width: 28 },
  tlDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  tlLine: { flex: 1, width: 1.5, backgroundColor: colors.border, marginTop: 4 },
  search: { flexDirection: "row", alignItems: "center", gap: space.sm, height: 52, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  fab: { position: "absolute", right: space.lg, bottom: 24, width: 84, height: 84, borderRadius: 42, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", gap: 2, shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  fabText: { color: colors.white, fontSize: 11, fontWeight: "700", textAlign: "center" },
  source: { flexDirection: "row", gap: space.md, alignItems: "flex-start", padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  panel: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: "hidden" },
  panelHead: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  summary: { flexDirection: "row", gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.infoSoft },
  tr: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: space.md, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  th: { fontSize: 13, fontWeight: "700", color: colors.ink },
  td: { fontSize: 13, color: colors.inkSoft },
  originalLink: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: space.md, marginTop: space.sm },
  viewer: { height: 300, borderRadius: radius.lg, overflow: "hidden", backgroundColor: "#000" },
  counter: { position: "absolute", top: 12, left: 12, paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill, backgroundColor: "rgba(0,0,0,0.55)" },
  full: { position: "absolute", top: 10, right: 10, width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" },
  arrow: { position: "absolute", top: 129, width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center" },
  infoCell: { width: "50%", flexDirection: "row", gap: space.sm, alignItems: "flex-start", padding: space.sm },
  impression: { flexDirection: "row", gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: colors.infoSoft },
  impressionHead: { fontSize: 16, fontWeight: "700", color: colors.primary, marginBottom: 4 },
  fileRow: { flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md, marginTop: space.lg },
});
