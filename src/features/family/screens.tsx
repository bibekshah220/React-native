import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { RecordRow } from "@/src/components/medical";
import { Avatar, Banner, Icon, Button, Card, Check, Chips, ErrorView, Field, Header, KeyValue, Pill, Row, Screen, Section, Segmented, T } from "@/src/components/ui";
import { BLOOD_GROUPS } from "@/src/features/auth/screens";
import { useApp, useT } from "@/src/store";
import { colors, radius, shadow, space } from "@/src/theme";
import type { BloodGroup, FamilyMember, Gender } from "@/src/types";
import { ageFrom, fmtClock, isValidDate, notify, uid } from "@/src/utils";

const statusPill = (m: FamilyMember) =>
  m.status === "invited" ? <Pill label="Invite pending" tone="warning" /> : m.managedBy === "guardian" ? <Pill label="You are guardian" tone="primary" /> : <Pill label="Linked account" tone="neutral" />;

export function FamilyScreen() {
  const t = useT();
  const { state } = useApp();
  return (
    <Screen header={<Header title={t("family.title")} subtitle="Manage your family health records" />}>
      <Pressable onPress={() => router.push("/member/add")} accessibilityRole="button" accessibilityLabel="Add family member" style={st.addCard}>
        <View style={st.addIcon}>
          <Icon name="people" size={34} color={colors.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="h2" style={{ fontSize: 16 }}>Add Family Member</T>
          <T v="small" style={{ color: colors.inkSoft }}>{"Keep everyone's health in one place"}</T>
        </View>
        <Icon name="chevron-forward" size={20} color={colors.inkSoft} />
      </Pressable>
      <View style={st.list}>
        <T v="h3" style={st.listHead}>My Family</T>
        <Row leading={<Avatar name={state.profile.name} uri={state.profile.photoUri} solid size={46} />} title={state.profile.name} subtitle="(Self)" right={<Pill label="Primary" tone="success" />} onPress={() => router.push("/profile")} last={!state.family.length} />
        {state.family.map((m, i) => (
          <Row
            key={m.id}
            leading={<Avatar name={m.name} solid size={46} />}
            title={m.name}
            subtitle={`(${m.relation})`}
            right={m.status === "invited" ? statusPill(m) : undefined}
            onPress={() => router.push(`/member/${m.id}`)}
            last={i === state.family.length - 1}
          />
        ))}
      </View>
      <Button label="Add Family Member" icon="add" variant="soft" style={{ marginTop: space.lg }} onPress={() => router.push("/member/add")} />
      <Section title="How family access works">
        <Card style={{ paddingVertical: 0 }}>
          <Row icon="happy-outline" title="Children under 18" subtitle="Parents or legal guardians manage their records." />
          <Row icon="person-outline" title="Adults" subtitle="Control their own records and choose what to share with you." />
          <Row icon="shield-checkmark-outline" title="Doctors" subtitle="Need separate consent for every family member." last />
        </Card>
      </Section>
    </Screen>
  );
}

const RELATIONS = ["Spouse", "Son", "Daughter", "Father", "Mother", "Father-in-law", "Mother-in-law", "Sibling", "Grandparent", "Other"];

export function AddMemberScreen() {
  const { dispatch } = useApp();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("Daughter");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<Gender>("Female");
  const [blood, setBlood] = useState<BloodGroup>("Unknown");
  const [phone, setPhone] = useState("");
  const [guardian, setGuardian] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const minor = isValidDate(dob) && ageFrom(dob) < 18;

  const save = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 3) e.name = "Enter their full name.";
    if (!isValidDate(dob)) e.dob = "Use YYYY-MM-DD.";
    if (isValidDate(dob) && !minor && !/^9[78]\d{8}$/.test(phone)) e.phone = "Adults need a mobile number so they can accept the invite.";
    if (minor && !guardian) e.guardian = "Confirm you are the parent or legal guardian.";
    setErrors(e);
    if (Object.keys(e).length) return;
    const n = () => String(Math.floor(1000 + Math.random() * 9000));
    const member: FamilyMember = {
      id: uid("m"),
      name: name.trim(),
      relation,
      dob,
      gender,
      bloodGroup: blood,
      healthId: `HS-${n()}-${n()}-${n()}`,
      managedBy: minor ? "guardian" : "self",
      status: minor ? "active" : "invited",
      phone: minor ? undefined : phone,
      conditions: [],
      permissions: minor ? { viewRecords: true, uploadRecords: true, manageConsent: true } : { viewRecords: false, uploadRecords: false, manageConsent: false },
    };
    dispatch({ type: "addMember", member });
    notify(minor ? "Family member added" : "Invite created", minor ? `${member.name} now has a HealthSathi ID managed by you.` : `${member.name} will appear as pending until they accept. No SMS is sent in this demo build.`);
    router.replace(`/member/${member.id}`);
  };

  return (
    <Screen header={<Header title="Add family member" />} footer={<Button label={minor || !isValidDate(dob) ? "Add member" : "Send invite"} onPress={save} />}>
      <Field label="Full name" value={name} onChangeText={setName} error={errors.name} autoComplete="name" />
      <T v="small" style={{ color: colors.inkSoft, fontWeight: "500", marginBottom: 8 }}>Relationship</T>
      <Chips label="Relationship" value={relation} onChange={setRelation} options={RELATIONS.map((r) => ({ value: r, label: r }))} />
      <View style={{ height: space.lg }} />
      <Field label="Date of birth (AD)" value={dob} onChangeText={setDob} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" error={errors.dob} />
      <T v="small" style={{ color: colors.inkSoft, fontWeight: "500", marginBottom: 6 }}>Gender</T>
      <Segmented options={(["Female", "Male", "Other"] as Gender[]).map((g) => ({ value: g, label: g }))} value={gender} onChange={setGender} />
      <T v="small" style={{ color: colors.inkSoft, fontWeight: "500", marginBottom: 8, marginTop: space.lg }}>Blood group</T>
      <Chips label="Blood group" options={BLOOD_GROUPS.map((b) => ({ value: b, label: b }))} value={blood} onChange={setBlood} />
      <View style={{ height: space.lg }} />
      {minor ? (
        <>
          <Banner tone="info" icon="ribbon-outline" title="Guardian authorisation" body="Hospitals release a child's records only after guardianship is confirmed with a birth certificate at a partner facility." />
          <Check label="I am this child's parent or legal guardian" body="You confirm you are legally responsible for this child's healthcare decisions." value={guardian} onChange={setGuardian} />
          {!!errors.guardian && <T v="small" style={{ color: colors.danger }}>{errors.guardian}</T>}
        </>
      ) : isValidDate(dob) ? (
        <>
          <Field label="Their mobile number" prefix="+977" value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, "").slice(0, 10))} keyboardType="number-pad" error={errors.phone} />
          <Banner tone="neutral" icon="person-outline" body="Adults control their own records. They choose what you can see after accepting your invite." />
        </>
      ) : null}
    </Screen>
  );
}

export function MemberDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useApp();
  const m = state.family.find((x) => x.id === id);
  if (!m)
    return (
      <Screen header={<Header />}>
        <ErrorView title="Family member not found" body="They may have been removed from your family." onRetry={() => router.replace("/family")} />
      </Screen>
    );
  const records = m.permissions.viewRecords ? state.records.filter((r) => r.memberId === m.id) : [];
  const meds = state.medicines.filter((x) => x.memberId === m.id);
  const perms: [keyof FamilyMember["permissions"], string][] = [
    ["viewRecords", "View medical records"],
    ["uploadRecords", "Upload reports"],
    ["manageConsent", "Approve doctor access"],
  ];
  return (
    <Screen header={<Header title={m.name} subtitle={m.relation} />}>
      <Card style={{ flexDirection: "row", gap: space.lg, alignItems: "center" }}>
        <Avatar name={m.name} size={56} />
        <View style={{ flex: 1, gap: 4 }}>
          <T v="h2">{m.name}</T>
          <T v="small">
            {m.gender} · {ageFrom(m.dob)} yrs · Blood group {m.bloodGroup}
          </T>
          {statusPill(m)}
        </View>
      </Card>
      {m.status === "invited" && (
        <Banner style={{ marginTop: space.lg }} tone="warning" icon="time-outline" title="Waiting for acceptance" body={`${m.name} hasn't accepted yet. You'll see their records only after they accept and choose what to share.`} />
      )}
      <Section title="Details">
        <Card style={{ paddingVertical: 0 }}>
          <KeyValue k="HealthSathi ID" v={m.healthId} />
          <KeyValue k="Date of birth" v={m.dob} />
          {!!m.phone && <KeyValue k="Mobile" v={`+977 ${m.phone}`} />}
          <KeyValue k="Conditions" v={m.conditions.join(", ") || "None recorded"} last />
        </Card>
      </Section>
      <Section title="Your access">
        <Card style={{ paddingVertical: 0 }}>
          {perms.map(([k, label], i) => (
            <Row key={k} icon={m.permissions[k] ? "checkmark-circle" : "close-circle-outline"} iconTone={m.permissions[k] ? "success" : "neutral"} title={label} last={i === perms.length - 1} />
          ))}
        </Card>
        <T v="caption" style={{ marginTop: space.sm }}>
          {m.managedBy === "guardian" ? `As guardian you manage ${m.name.split(" ")[0]}'s records until they turn 18.` : `Set by ${m.name.split(" ")[0]} in their own HealthSathi app.`}
        </T>
      </Section>
      {m.permissions.viewRecords && (
        <Section title="Recent records" action={records.length ? "All records" : undefined} onAction={() => router.push({ pathname: "/records", params: { member: m.id } })}>
          <Card style={{ paddingVertical: 0 }}>
            {records.length ? records.slice(0, 3).map((r, i, a) => <RecordRow key={r.id} record={r} last={i === a.length - 1} />) : <Row title="No records yet" subtitle="Reports from linked hospitals appear here" last />}
          </Card>
        </Section>
      )}
      {m.status === "active" && (
        <Section title="Medicines" action="Manage" onAction={() => router.push("/medicines")}>
          <Card style={{ paddingVertical: 0 }}>
            {meds.length ? meds.map((x, i) => <Row key={x.id} title={`${x.name} ${x.strength}`} subtitle={x.times.map(fmtClock).join(", ")} last={i === meds.length - 1} />) : <Row title="No medicines" last />}
          </Card>
        </Section>
      )}
      {m.permissions.uploadRecords && <Button label="Upload a report" icon="cloud-upload-outline" variant="secondary" style={{ marginTop: space.xxl }} onPress={() => router.push("/upload")} />}
    </Screen>
  );
}

const st = StyleSheet.create({
  addCard: { flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, ...shadow },
  addIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  list: { marginTop: space.lg, paddingHorizontal: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: "hidden" },
  listHead: { marginHorizontal: -space.lg, paddingHorizontal: space.lg, paddingVertical: space.md, backgroundColor: colors.surfaceAlt },
});
