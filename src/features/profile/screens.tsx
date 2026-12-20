import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Avatar, Banner, Button, Card, Chips, Field, Header, Icon, IconName, Pill, Row, Screen, Section, T, Toggle, Tone, toneColors } from "@/src/components/ui";
import { BLOOD_GROUPS } from "@/src/features/auth/screens";
import { useApp, useT } from "@/src/store";
import { colors, radius, space } from "@/src/theme";
import type { BloodGroup, Language } from "@/src/types";
import { ageFrom, confirm, fmtClock, notify } from "@/src/utils";

type MenuItem = [IconName, string, string | undefined, () => void];

export function ProfileScreen() {
  const t = useT();
  const { state, dispatch } = useApp();
  const { profile } = state;
  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7, allowsEditing: true, aspect: [1, 1] });
    if (!res.canceled) dispatch({ type: "updateProfile", profile: { photoUri: res.assets[0].uri } });
  };
  const groups: [string | undefined, MenuItem[]][] = [
    [
      undefined,
      [
        ["person", "Personal Information", undefined, () => router.push("/edit-profile")],
        ["lock-closed", "Security & Privacy", undefined, () => router.push("/privacy")],
        ["settings", "App Preferences", undefined, () => router.push("/preferences")],
        ["globe-outline", t("settings.language"), state.language === "en" ? "English" : "नेपाली", () => router.push("/language")],
        ["help-circle", "Help & Support", undefined, () => router.push("/help")],
        ["information-circle", "About HealthSathi", undefined, () => notify("HealthSathi 1.0.0", "Demo build. One Patient. One Medical History.")],
      ],
    ],
    [
      "My health",
      [
        ["qr-code-outline", "My Health ID", profile.healthId, () => router.push("/health-id")],
        ["heart-circle-outline", "Emergency profile", "Blood group, allergies, contacts", () => router.push("/emergency")],
        ["medkit-outline", "Medicines", undefined, () => router.push("/medicines")],
        ["pulse-outline", "Health tracking", "Blood pressure and sugar", () => router.push("/tracking")],
        ["business-outline", "Connected hospitals", undefined, () => router.push("/hospitals")],
      ],
    ],
    [
      "Access",
      [
        ["people-circle-outline", "Doctor access", undefined, () => router.push("/doctor-access")],
        ["shield-checkmark-outline", "Consent management", undefined, () => router.push("/consents")],
        ["list-outline", "Access history", undefined, () => router.push("/access-history")],
      ],
    ],
  ];
  return (
    <Screen header={<Header title="" />}>
      <View style={{ alignItems: "center" }}>
        <Pressable onPress={pickPhoto} accessibilityRole="button" accessibilityLabel="Change profile photo">
          {profile.photoUri ? (
            <Avatar name={profile.name} uri={profile.photoUri} size={92} />
          ) : (
            <View style={st.avatar}>
              <Icon name="person" size={46} color={colors.accent} />
            </View>
          )}
          <View style={st.camera}>
            <Icon name="camera" size={14} color={colors.accent} />
          </View>
        </Pressable>
        <T v="h2" style={{ fontSize: 22, marginTop: space.md }}>{profile.name}</T>
        <T style={{ color: colors.inkSoft }}>{profile.email || `+977 ${profile.phone}`}</T>
        <Button label="Edit Profile" icon="create-outline" variant="soft" small style={{ marginTop: space.md, paddingHorizontal: space.xl }} onPress={() => router.push("/edit-profile")} />
      </View>
      {groups.map(([title, items]) => (
        <View key={title ?? "main"} style={{ marginTop: space.lg }}>
          {!!title && <T v="h3" style={{ marginBottom: space.sm }}>{title}</T>}
          <View style={{ gap: space.sm }}>
            {items.map(([icon, label, sub, go]) => (
              <Pressable key={label} onPress={go} accessibilityRole="button" accessibilityLabel={label} style={st.item}>
                <Icon name={icon} size={22} color={colors.primary} />
                <Text style={st.itemText}>{label}</Text>
                {!!sub && <Text style={st.itemSub} numberOfLines={1}>{sub}</Text>}
                <Icon name="chevron-forward" size={18} color={colors.inkSoft} />
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <Pressable
        onPress={() => confirm("Log out?", state.isDemo ? "Demo data is reset when you log out." : "Data in this demo build is kept only until you log out.", "Log out", () => dispatch({ type: "signOut" }))}
        accessibilityRole="button"
        style={[st.item, { marginTop: space.lg }]}
      >
        <Icon name="log-out-outline" size={22} color={colors.danger} />
        <Text style={[st.itemText, { color: colors.danger }]}>Log Out</Text>
        <Icon name="chevron-forward" size={18} color={colors.inkSoft} />
      </Pressable>
      <Banner style={{ marginTop: space.lg }} icon="shield-checkmark" title="You control your data" body="Doctors and hospitals see your records only with your consent, and every access is logged." onPress={() => router.push("/consents")} />
    </Screen>
  );
}

const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function EditProfileScreen() {
  const { state, dispatch } = useApp();
  const p = state.profile;
  const c = p.emergencyContacts[0];
  const [name, setName] = useState(p.name);
  const [email, setEmail] = useState(p.email);
  const [address, setAddress] = useState(p.address);
  const [height, setHeight] = useState(p.heightCm ? String(p.heightCm) : "");
  const [weight, setWeight] = useState(p.weightKg ? String(p.weightKg) : "");
  const [blood, setBlood] = useState<BloodGroup>(p.bloodGroup);
  const [allergies, setAllergies] = useState(p.allergies.join(", "));
  const [conditions, setConditions] = useState(p.conditions.join(", "));
  const [cName, setCName] = useState(c?.name ?? "");
  const [cRel, setCRel] = useState(c?.relation ?? "");
  const [cPhone, setCPhone] = useState(c?.phone ?? "");
  const [donor, setDonor] = useState(p.organDonor);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 3) e.name = "Enter your full name.";
    if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email.";
    if (height && !(Number(height) >= 40 && Number(height) <= 250)) e.height = "40–250 cm";
    if (weight && !(Number(weight) >= 2 && Number(weight) <= 300)) e.weight = "2–300 kg";
    if (cPhone && !/^9[78]\d{8}$/.test(cPhone)) e.cPhone = "Enter a 10-digit mobile number.";
    setErrors(e);
    if (Object.keys(e).length) return;
    const contacts = cName && cPhone ? [{ name: cName.trim(), relation: cRel.trim() || "Emergency contact", phone: cPhone }, ...p.emergencyContacts.slice(1)] : p.emergencyContacts.slice(1);
    dispatch({
      type: "updateProfile",
      profile: {
        name: name.trim(),
        email: email.trim(),
        address: address.trim(),
        heightCm: height ? Number(height) : undefined,
        weightKg: weight ? Number(weight) : undefined,
        bloodGroup: blood,
        allergies: list(allergies),
        conditions: list(conditions),
        emergencyContacts: contacts,
        organDonor: donor,
      },
    });
    notify("Profile updated", "Your changes are saved.");
    router.back();
  };

  return (
    <Screen header={<Header title="Edit profile" />} footer={<Button label="Save changes" onPress={save} />}>
      <Field label="Full name" value={name} onChangeText={setName} error={errors.name} />
      <Field label="Mobile number" value={`+977 ${p.phone}`} editable={false} hint="Verified by OTP. Contact support to change it." />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" error={errors.email} />
      <Field label="Address" value={address} onChangeText={setAddress} />
      <View style={{ flexDirection: "row", gap: space.md }}>
        <Field label="Height (cm)" value={height} onChangeText={(v) => setHeight(v.replace(/\D/g, ""))} keyboardType="number-pad" error={errors.height} style={{ flex: 1 }} />
        <Field label="Weight (kg)" value={weight} onChangeText={(v) => setWeight(v.replace(/[^\d.]/g, ""))} keyboardType="decimal-pad" error={errors.weight} style={{ flex: 1 }} />
      </View>
      <T v="small" style={{ color: colors.inkSoft, fontWeight: "500", marginBottom: 8 }}>Blood group</T>
      <Chips label="Blood group" options={BLOOD_GROUPS.map((b) => ({ value: b, label: b }))} value={blood} onChange={setBlood} />
      <View style={{ height: space.lg }} />
      <Field label="Allergies" value={allergies} onChangeText={setAllergies} hint="Separate with commas" />
      <Field label="Long-term conditions" value={conditions} onChangeText={setConditions} hint="Separate with commas" />
      <Section title="Primary emergency contact" style={{ marginTop: space.sm }}>
        <Field label="Name" value={cName} onChangeText={setCName} />
        <Field label="Relationship" value={cRel} onChangeText={setCRel} />
        <Field label="Mobile" prefix="+977" value={cPhone} onChangeText={(v) => setCPhone(v.replace(/\D/g, "").slice(0, 10))} keyboardType="number-pad" error={errors.cPhone} />
      </Section>
      <Card style={{ paddingVertical: 0 }}>
        <Toggle label="Registered organ donor" value={donor} onChange={setDonor} last />
      </Card>
    </Screen>
  );
}

export function EmergencyScreen() {
  const { state } = useApp();
  const p = state.profile;
  const meds = state.medicines.filter((m) => m.memberId === p.id);
  return (
    <Screen header={<Header title="Emergency profile" right={<Pressable onPress={() => router.push("/edit-profile")} accessibilityRole="button" hitSlop={8}><Text style={{ color: colors.primary, fontWeight: "600" }}>Edit</Text></Pressable>} />}>
      <View style={st.emHead}>
        <View style={st.blood}>
          <Text style={st.bloodText}>{p.bloodGroup === "Unknown" ? "?" : p.bloodGroup}</Text>
          <Text style={{ color: colors.white, fontSize: 11 }}>Blood group</Text>
        </View>
        <View style={{ flex: 1 }}>
          <T v="h2">{p.name}</T>
          <T v="small">
            {p.dob ? `${ageFrom(p.dob)} yrs · ` : ""}
            {p.gender}
            {p.weightKg ? ` · ${p.weightKg} kg` : ""}
          </T>
          <T v="caption">{p.healthId}</T>
        </View>
      </View>
      <Section title="Allergies">
        <Card>
          {p.allergies.length ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {p.allergies.map((a) => (
                <Pill key={a} label={a} tone="danger" icon="warning-outline" />
              ))}
            </View>
          ) : (
            <T v="small">No known allergies recorded</T>
          )}
        </Card>
      </Section>
      <Section title="Conditions">
        <Card>
          <T style={{ color: colors.ink }}>{p.conditions.join(", ") || "None recorded"}</T>
        </Card>
      </Section>
      <Section title="Current medicines">
        <Card style={{ paddingVertical: 0 }}>
          {meds.length ? meds.map((m, i) => <Row key={m.id} title={`${m.name} ${m.strength}`} subtitle={m.times.map(fmtClock).join(", ")} last={i === meds.length - 1} />) : <Row title="None recorded" last />}
        </Card>
      </Section>
      <Section title="Emergency contacts">
        <Card style={{ paddingVertical: 0 }}>
          {p.emergencyContacts.length ? (
            p.emergencyContacts.map((c, i) => (
              <Row
                key={c.phone}
                title={c.name}
                subtitle={`${c.relation} · +977 ${c.phone}`}
                right={<Icon name="call" size={20} color={colors.primary} />}
                chevron={false}
                onPress={() => Linking.openURL(`tel:+977${c.phone}`)}
                last={i === p.emergencyContacts.length - 1}
              />
            ))
          ) : (
            <Row title="No emergency contact" subtitle="Add one so responders can reach family" onPress={() => router.push("/edit-profile")} last />
          )}
        </Card>
      </Section>
      <Card style={{ marginTop: space.lg, paddingVertical: 0 }}>
        <Row icon="heart-outline" title="Organ donor" subtitle={p.organDonor ? "Registered" : "Not registered"} last />
      </Card>
      <Button label="Call 102 (ambulance)" variant="danger" icon="call-outline" style={{ marginTop: space.xxl }} onPress={() => Linking.openURL("tel:102")} />
    </Screen>
  );
}

export function PrivacyScreen() {
  return (
    <Screen header={<Header title="Privacy and security" />}>
      <Banner tone="neutral" icon="phone-portrait-outline" title="Demo build" body="Everything you enter stays in this app's memory on this device. Nothing is sent to a server, and it's cleared when you sign out." />
      <Section title="Who can see your records">
        <Card style={{ paddingVertical: 0 }}>
          <Row icon="shield-checkmark-outline" title="Consent management" subtitle="Review and revoke doctor access" onPress={() => router.push("/consents")} />
          <Row icon="list-outline" title="Access history" subtitle="Every view and change" onPress={() => router.push("/access-history")} />
          <Row icon="people-outline" title="Family" subtitle="What family members can see" onPress={() => router.push("/family")} last />
        </Card>
      </Section>
      <Section title="Our commitments">
        <Card>
          {[
            "No doctor or hospital sees your records without your approval.",
            "Original documents are never altered.",
            "Every access is logged and visible to you.",
          ].map((x) => (
            <View key={x} style={{ flexDirection: "row", gap: space.sm, marginBottom: 8 }}>
              <Icon name="checkmark" size={16} color={colors.primary} />
              <T style={{ flex: 1 }}>{x}</T>
            </View>
          ))}
        </Card>
      </Section>
    </Screen>
  );
}

export function PreferencesScreen() {
  const { state, dispatch } = useApp();
  return (
    <Screen header={<Header title="App Preferences" />}>
      <Card style={{ paddingVertical: 0 }}>
        <Toggle label="Hide Health ID on home screen" body="Shows only the first digits" value={state.prefs.maskHealthId} onChange={(v) => dispatch({ type: "prefs", prefs: { maskHealthId: v } })} />
        <Toggle label="Confirm before sharing files" body="Asks before a report leaves HealthSathi" value={state.prefs.confirmShare} onChange={(v) => dispatch({ type: "prefs", prefs: { confirmShare: v } })} last />
      </Card>
      <Card style={{ paddingVertical: 0, marginTop: space.lg }}>
        <Row icon="globe-outline" title="Language" subtitle={state.language === "en" ? "English" : "नेपाली"} onPress={() => router.push("/language")} />
        <Row icon="alarm-outline" title="Medicine reminders" onPress={() => router.push("/reminders")} last />
      </Card>
    </Screen>
  );
}

export function LanguageScreen() {
  const { state, dispatch } = useApp();
  const options: [Language, string, string][] = [
    ["en", "English", "English"],
    ["ne", "नेपाली", "Nepali"],
  ];
  return (
    <Screen header={<Header title="Language" />}>
      <Card style={{ paddingVertical: 0 }}>
        {options.map(([code, label, sub], i) => {
          const on = state.language === code;
          return (
            <Pressable key={code} onPress={() => dispatch({ type: "language", language: code })} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={sub} style={[st.lang, i === 0 && st.border]}>
              <View style={{ flex: 1 }}>
                <T v="h3">{label}</T>
                <T v="small">{sub}</T>
              </View>
              <View style={[st.radio, on && { borderColor: colors.primary }]}>{on && <View style={st.radioDot} />}</View>
            </Pressable>
          );
        })}
      </Card>
      <T v="caption" style={{ marginTop: space.md }}>Navigation, home and sign-in are translated. Medical reports always display in the language the hospital issued them.</T>
    </Screen>
  );
}

const FAQ: [string, string][] = [
  ["How do reports reach HealthSathi?", "Linked hospitals and labs send finalised reports to your HealthSathi ID. Preliminary results are not shared."],
  ["Can a doctor see my records by scanning my QR?", "No. Scanning only sends you a request. You choose which records to share and for how long."],
  ["What if I lose my phone?", "Sign in on a new phone with your mobile number. Your records are linked to your HealthSathi ID, not the device."],
  ["Is the AI explanation a diagnosis?", "No. It explains values in plain language. Always discuss results with your doctor."],
  ["Can I manage my parents' records?", "Adults control their own records. They can invite you and choose what you see."],
];

type HelpPanel = "faq" | "contact" | "issue" | "guide";
const GUIDE = [
  "Sign in with your mobile number and the code we send you.",
  "Link a hospital from Profile > Connected hospitals to receive its reports.",
  "Upload older reports from Records with the Upload Report button.",
  "Share your QR with a doctor. You approve what they can see, and for how long.",
  "Add children or parents under Family to manage their records too.",
];

function MessageForm({ label, done }: { label: string; done: string }) {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  if (sent) return <Banner tone="success" icon="checkmark-circle-outline" title="Thanks, noted" body={done} />;
  return (
    <>
      <Field label={label} value={message} onChangeText={setMessage} multiline numberOfLines={4} placeholder="At least 10 characters" />
      <Button label="Submit" onPress={() => setSent(true)} disabled={message.trim().length < 10} />
    </>
  );
}

export function HelpScreen() {
  const [q, setQ] = useState("");
  const [panel, setPanel] = useState<HelpPanel>();
  const [open, setOpen] = useState<number>();
  const query = q.trim().toLowerCase();
  const faqs = FAQ.filter(([fq, fa]) => !query || `${fq} ${fa}`.toLowerCase().includes(query));
  const DEMO_NOTE = "In this demo build your message stays on this device. No support team receives it.";
  const cards: [HelpPanel | "chat", IconName, string, string, Tone][] = [
    ["faq", "help-circle", "Frequently Asked Questions", "Find quick answers", "info"],
    ["contact", "headset", "Contact Support", "Get help from our team", "info"],
    ["chat", "chatbubble-ellipses", "Live Chat", "Chat with support", "info"],
    ["issue", "alert-circle", "Report an Issue", "Let us know about a problem", "danger"],
    ["guide", "book", "User Guide", "Learn how to use the app", "info"],
  ];
  const body = (p: HelpPanel) =>
    p === "faq" ? (
      faqs.length ? (
        faqs.map(([fq, fa], i) => (
          <Pressable key={fq} onPress={() => setOpen(open === i ? undefined : i)} accessibilityRole="button" accessibilityState={{ expanded: open === i }} style={[{ paddingVertical: 12 }, i < faqs.length - 1 && st.border]}>
            <View style={{ flexDirection: "row", gap: space.md }}>
              <T v="h3" style={{ flex: 1 }}>{fq}</T>
              <Icon name={open === i ? "chevron-up" : "chevron-down"} size={18} color={colors.faint} />
            </View>
            {open === i && <T style={{ marginTop: space.sm }}>{fa}</T>}
          </Pressable>
        ))
      ) : (
        <T>No questions match “{q}”.</T>
      )
    ) : p === "contact" ? (
      <MessageForm label="How can we help?" done={DEMO_NOTE} />
    ) : p === "issue" ? (
      <MessageForm label="What went wrong?" done={DEMO_NOTE} />
    ) : (
      GUIDE.map((g, i) => (
        <View key={g} style={{ flexDirection: "row", gap: space.sm, marginBottom: space.sm }}>
          <Text style={st.step}>{i + 1}</Text>
          <T style={{ flex: 1 }}>{g}</T>
        </View>
      ))
    );
  return (
    <Screen header={<Header title="Help & Support" subtitle="We're here to help you" />}>
      <View style={st.search}>
        <Icon name="search" size={20} color={colors.primary} />
        <TextInput
          value={q}
          onChangeText={(v) => {
            setQ(v);
            if (v.trim()) setPanel("faq");
          }}
          placeholder="Search FAQs..."
          placeholderTextColor={colors.faint}
          style={st.searchInput}
          accessibilityLabel="Search FAQs"
        />
      </View>
      <View style={{ gap: space.md, marginTop: space.lg }}>
        {cards.map(([key, icon, title, sub, tone]) => {
          const expanded = panel === key;
          return (
            <View key={key} style={st.card}>
              <Pressable
                onPress={() => (key === "chat" ? notify("Live chat", "Live chat isn't available in this demo build.") : setPanel(expanded ? undefined : key))}
                accessibilityRole="button"
                accessibilityState={key === "chat" ? undefined : { expanded }}
                style={st.cardHead}
              >
                <View style={[st.cardIcon, { backgroundColor: toneColors[tone].fg }]}>
                  <Icon name={icon} size={20} color={colors.white} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="h3">{title}</T>
                  <T v="small">{sub}</T>
                </View>
                <Icon name={expanded ? "chevron-down" : "chevron-forward"} size={20} color={colors.inkSoft} />
              </Pressable>
              {expanded && panel && <View style={st.cardBody}>{body(panel)}</View>}
            </View>
          );
        })}
      </View>
      <Pressable onPress={() => Linking.openURL("tel:102")} accessibilityRole="button" accessibilityLabel="Call ambulance 102" style={st.call}>
        <Icon name="call" size={30} color={colors.accent} />
        <View>
          <T v="h3">In an emergency</T>
          <Text style={st.callNum}>Ambulance: 102</Text>
          <T v="small">Nepal ambulance service, 24 hours</T>
        </View>
      </Pressable>
    </Screen>
  );
}

const st = StyleSheet.create({
  avatar: { width: 92, height: 92, borderRadius: 46, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  camera: { position: "absolute", right: 0, bottom: 2, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  item: { flexDirection: "row", alignItems: "center", gap: space.md, height: 54, paddingHorizontal: space.lg, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  itemText: { flex: 1, fontSize: 16, fontWeight: "600", color: colors.ink },
  itemSub: { maxWidth: 140, fontSize: 14, color: colors.inkSoft },
  search: { flexDirection: "row", alignItems: "center", gap: space.sm, height: 50, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  searchInput: { flex: 1, fontSize: 15, color: colors.ink, outlineWidth: 0 },
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: "hidden" },
  cardHead: { flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg },
  cardIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  cardBody: { paddingHorizontal: space.lg, paddingBottom: space.lg },
  step: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primarySoft, color: colors.primary, fontWeight: "700", textAlign: "center", lineHeight: 22, fontSize: 12 },
  call: { flexDirection: "row", alignItems: "center", gap: space.lg, marginTop: space.lg, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.infoSoft },
  callNum: { fontSize: 18, fontWeight: "700", color: colors.ink, marginVertical: 2 },
  emHead: { flexDirection: "row", gap: space.lg, alignItems: "center" },
  blood: { width: 76, height: 76, borderRadius: radius.lg, backgroundColor: colors.danger, alignItems: "center", justifyContent: "center" },
  bloodText: { color: colors.white, fontSize: 26, fontWeight: "700" },
  lang: { flexDirection: "row", alignItems: "center", paddingVertical: 16 },
  border: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.borderStrong, alignItems: "center", justifyContent: "center" },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
});
