import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { MemberSwitcher } from "@/src/components/medical";
import { Avatar, Banner, Button, Card, Check, Empty, Field, Header, IconButton, Pill, Row, Screen, Section, T, Toggle } from "@/src/components/ui";
import { useApp, useMembers } from "@/src/store";
import { colors, space } from "@/src/theme";
import type { Medicine } from "@/src/types";
import { fmtClock, fmtDate, notify, todayKey, uid } from "@/src/utils";

export const active = (m: Medicine) => {
  const today = todayKey();
  return m.startDate.slice(0, 10) <= today && (!m.endDate || m.endDate.slice(0, 10) >= today);
};

export function useTodayDoses(memberIds: string[]) {
  const { state } = useApp();
  const today = todayKey();
  return state.medicines
    .filter((m) => memberIds.includes(m.memberId) && active(m))
    .flatMap((m) =>
      m.times.map((time) => ({
        key: `${m.id}-${time}`,
        medicine: m,
        time,
        status: state.doses.find((d) => d.medicineId === m.id && d.date === today && d.time === time)?.status,
      })),
    )
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function MedicinesScreen() {
  const { state, dispatch } = useApp();
  const members = useMembers();
  const [memberId, setMemberId] = useState(state.profile.id);
  const list = state.medicines.filter((m) => m.memberId === memberId);
  const current = list.filter(active);
  const past = list.filter((m) => !active(m));
  return (
    <Screen header={<Header title="Medicines" right={<IconButton name="add" label="Add medicine" onPress={() => router.push({ pathname: "/medicine-add", params: { memberId } })} />} />}>
      <MemberSwitcher members={members} value={memberId} onChange={setMemberId} />
      <Card style={{ marginTop: space.lg, paddingVertical: 0 }}>
        <Row icon="alarm-outline" iconTone="primary" title="Today's schedule" subtitle="Mark doses as taken or skipped" onPress={() => router.push("/reminders")} last />
      </Card>
      <Section title={`Current (${current.length})`}>
        {current.length ? (
          <View style={{ gap: space.md }}>
            {current.map((m) => (
              <Card key={m.id}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.md }}>
                  <View style={{ flex: 1 }}>
                    <T v="h3">{m.name} {m.strength}</T>
                    <T v="small">{m.instructions}</T>
                  </View>
                  <Pill label={m.remindersOn ? "Reminders on" : "Reminders off"} tone={m.remindersOn ? "primary" : "neutral"} icon={m.remindersOn ? "notifications-outline" : "notifications-off-outline"} />
                </View>
                <View style={{ flexDirection: "row", gap: 6, marginTop: space.md, flexWrap: "wrap" }}>
                  {m.times.map((t) => (
                    <Pill key={t} label={fmtClock(t)} />
                  ))}
                </View>
                <T v="caption" style={{ marginTop: space.md }}>
                  {m.prescribedBy ? `Prescribed by ${m.prescribedBy} · ` : ""}
                  {m.endDate ? `Until ${fmtDate(m.endDate)}` : "Ongoing"}
                </T>
                <View style={{ borderTopWidth: 1, borderTopColor: colors.border, marginTop: space.md }}>
                  <Toggle label="Reminders" value={m.remindersOn} onChange={() => dispatch({ type: "toggleReminder", id: m.id })} last />
                </View>
              </Card>
            ))}
          </View>
        ) : (
          <Card>
            <Empty icon="medkit-outline" title="No current medicines" body="Add medicines from a prescription to track doses and get reminders." action="Add medicine" onAction={() => router.push({ pathname: "/medicine-add", params: { memberId } })} />
          </Card>
        )}
      </Section>
      {!!past.length && (
        <Section title="Completed">
          <Card style={{ paddingVertical: 0 }}>
            {past.map((m, i) => (
              <Row key={m.id} title={`${m.name} ${m.strength}`} subtitle={m.endDate ? `Ended ${fmtDate(m.endDate)}` : undefined} last={i === past.length - 1} />
            ))}
          </Card>
        </Section>
      )}
    </Screen>
  );
}

const SLOTS = [
  { time: "07:00", label: "Early morning" },
  { time: "08:00", label: "After breakfast" },
  { time: "13:00", label: "After lunch" },
  { time: "18:00", label: "Evening" },
  { time: "20:00", label: "After dinner" },
  { time: "21:30", label: "Bedtime" },
];

export function MedicineAddScreen() {
  const { state, dispatch } = useApp();
  const members = useMembers();
  const param = useLocalSearchParams<{ memberId?: string }>();
  const [memberId, setMemberId] = useState(param.memberId ?? state.profile.id);
  const [name, setName] = useState("");
  const [strength, setStrength] = useState("");
  const [instructions, setInstructions] = useState("");
  const [times, setTimes] = useState<string[]>(["08:00"]);
  const [days, setDays] = useState("");
  const [reminders, setReminders] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Enter the medicine name as on the prescription.";
    if (!strength.trim()) e.strength = "Enter the strength, e.g. 500 mg.";
    if (!times.length) e.times = "Choose at least one time.";
    if (days && !(Number(days) > 0 && Number(days) <= 365)) e.days = "Enter between 1 and 365 days, or leave empty for ongoing.";
    setErrors(e);
    if (Object.keys(e).length) return;
    const start = new Date();
    dispatch({
      type: "addMedicine",
      medicine: {
        id: uid("med"),
        memberId,
        name: name.trim(),
        strength: strength.trim(),
        instructions: instructions.trim() || "As directed",
        times: [...times].sort(),
        startDate: start.toISOString(),
        endDate: days ? new Date(start.getTime() + Number(days) * 86400000).toISOString() : undefined,
        remindersOn: reminders,
      },
    });
    notify("Medicine added", `${name.trim()} is now in the daily schedule.`);
    router.back();
  };

  return (
    <Screen header={<Header title="Add medicine" />} footer={<Button label="Save medicine" onPress={save} />}>
      <MemberSwitcher members={members} value={memberId} onChange={setMemberId} />
      <View style={{ height: space.lg }} />
      <Field label="Medicine name" value={name} onChangeText={setName} placeholder="e.g. Metformin" error={errors.name} />
      <Field label="Strength" value={strength} onChangeText={setStrength} placeholder="e.g. 500 mg" error={errors.strength} />
      <Field label="Instructions" value={instructions} onChangeText={setInstructions} placeholder="e.g. With meals" />
      <T v="small" style={{ color: colors.inkSoft, fontWeight: "500" }}>When to take</T>
      {SLOTS.map((s) => (
        <Check
          key={s.time}
          label={`${fmtClock(s.time)} · ${s.label}`}
          value={times.includes(s.time)}
          onChange={(on) => setTimes((t) => (on ? [...t, s.time] : t.filter((x) => x !== s.time)))}
        />
      ))}
      {!!errors.times && <T v="small" style={{ color: colors.danger }}>{errors.times}</T>}
      <View style={{ height: space.lg }} />
      <Field label="Duration in days (optional)" value={days} onChangeText={(v) => setDays(v.replace(/\D/g, ""))} keyboardType="number-pad" placeholder="Leave empty if ongoing" error={errors.days} />
      <Card style={{ paddingVertical: 0 }}>
        <Toggle label="Reminders" body="Shown in Today's schedule" value={reminders} onChange={setReminders} last />
      </Card>
    </Screen>
  );
}

export function RemindersScreen() {
  const { dispatch } = useApp();
  const members = useMembers();
  const doses = useTodayDoses(members.map((m) => m.id));
  const done = doses.filter((d) => d.status).length;
  const log = (medicineId: string, time: string, status: "taken" | "skipped") => dispatch({ type: "logDose", log: { medicineId, time, date: todayKey(), status } });
  return (
    <Screen header={<Header title="Today's schedule" subtitle={fmtDate(new Date().toISOString())} />}>
      <Banner tone="neutral" body="Reminders show inside the app in this build. Phone notifications need the production release." />
      {doses.length ? (
        <>
          <T v="small" style={{ marginTop: space.lg }}>{done} of {doses.length} doses recorded</T>
          <View style={{ gap: space.md, marginTop: space.md }}>
            {doses.map((d) => {
              const member = members.find((m) => m.id === d.medicine.memberId);
              return (
                <Card key={d.key}>
                  <View style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
                    <Avatar name={member?.name ?? "?"} size={32} tone="neutral" />
                    <View style={{ flex: 1 }}>
                      <T v="h3">{d.medicine.name} {d.medicine.strength}</T>
                      <T v="small">
                        {fmtClock(d.time)} · {member?.relation === "You" ? "You" : member?.name.split(" ")[0]} · {d.medicine.instructions}
                      </T>
                    </View>
                    {d.status && <Pill label={d.status === "taken" ? "Taken" : "Skipped"} tone={d.status === "taken" ? "success" : "neutral"} />}
                  </View>
                  <View style={{ flexDirection: "row", gap: space.sm, marginTop: space.md }}>
                    <Button small label="Skip" variant="secondary" style={{ flex: 1 }} onPress={() => log(d.medicine.id, d.time, "skipped")} disabled={d.status === "skipped"} />
                    <Button small label="Taken" icon="checkmark" style={{ flex: 1 }} onPress={() => log(d.medicine.id, d.time, "taken")} disabled={d.status === "taken"} />
                  </View>
                </Card>
              );
            })}
          </View>
        </>
      ) : (
        <Empty icon="alarm-outline" title="Nothing scheduled today" body="Medicines you add for yourself or family appear here." action="Add medicine" onAction={() => router.push("/medicine-add")} />
      )}
    </Screen>
  );
}
