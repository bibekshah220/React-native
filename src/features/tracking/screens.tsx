import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { LineChart, MemberSwitcher } from "@/src/components/medical";
import { Banner, Button, Card, Empty, Field, Header, Pill, Row, Screen, Section, Segmented, T } from "@/src/components/ui";
import { useApp, useMembers } from "@/src/store";
import { colors, space } from "@/src/theme";
import type { SugarContext } from "@/src/types";
import { bpCategory, fmtDate, fmtTime, relative, sugarCategory, uid } from "@/src/utils";

const DISCLAIMER = "Categories follow common adult guidelines (ACC/AHA for blood pressure, ADA for glucose). They are not a diagnosis.";

function useMemberPick() {
  const { state } = useApp();
  const members = useMembers();
  const { member } = useLocalSearchParams<{ member?: string }>();
  const [memberId, setMemberId] = useState(member ?? state.profile.id);
  return { members, memberId, setMemberId };
}

export function TrackingScreen() {
  const { state } = useApp();
  const { members, memberId, setMemberId } = useMemberPick();
  const bp = state.bp.filter((r) => r.memberId === memberId).sort((a, b) => a.at.localeCompare(b.at));
  const sugar = state.sugar.filter((r) => r.memberId === memberId).sort((a, b) => a.at.localeCompare(b.at));
  const lastBp = bp[bp.length - 1];
  const lastSugar = sugar[sugar.length - 1];
  return (
    <Screen header={<Header title="Health tracking" />}>
      <MemberSwitcher members={members} value={memberId} onChange={setMemberId} />
      <View style={{ gap: space.md, marginTop: space.lg }}>
        <Card onPress={() => router.push({ pathname: "/bp", params: { member: memberId } })} label="Blood pressure">
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T v="overline">Blood pressure</T>
            {lastBp && <Pill {...bpCategory(lastBp.systolic, lastBp.diastolic)} label={bpCategory(lastBp.systolic, lastBp.diastolic).label} />}
          </View>
          {lastBp ? (
            <>
              <T v="title" style={{ marginTop: space.sm }}>
                {lastBp.systolic}/{lastBp.diastolic} <T v="small">mmHg</T>
              </T>
              <T v="caption">Last reading {relative(lastBp.at)}</T>
              {bp.length > 1 && (
                <View style={{ marginTop: space.md }}>
                  <LineChart height={90} dates={bp.map((r) => r.at)} series={[{ label: "Systolic", color: colors.primary, values: bp.map((r) => r.systolic) }]} />
                </View>
              )}
            </>
          ) : (
            <T v="small" style={{ marginTop: space.sm }}>No readings yet. Tap to add one.</T>
          )}
        </Card>
        <Card onPress={() => router.push({ pathname: "/sugar", params: { member: memberId } })} label="Blood sugar">
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T v="overline">Blood sugar</T>
            {lastSugar && <Pill tone={sugarCategory(lastSugar.value, lastSugar.context).tone} label={sugarCategory(lastSugar.value, lastSugar.context).label} />}
          </View>
          {lastSugar ? (
            <>
              <T v="title" style={{ marginTop: space.sm }}>
                {lastSugar.value} <T v="small">mg/dL · {lastSugar.context}</T>
              </T>
              <T v="caption">Last reading {relative(lastSugar.at)}</T>
              {sugar.length > 1 && (
                <View style={{ marginTop: space.md }}>
                  <LineChart height={90} dates={sugar.map((r) => r.at)} series={[{ label: "Glucose", color: colors.info, values: sugar.map((r) => r.value) }]} />
                </View>
              )}
            </>
          ) : (
            <T v="small" style={{ marginTop: space.sm }}>No readings yet. Tap to add one.</T>
          )}
        </Card>
      </View>
      <T v="caption" style={{ marginTop: space.lg }}>{"Readings you enter here are self-reported and are not shared with hospitals unless you include them in a doctor's access."}</T>
    </Screen>
  );
}

const num = (v: string) => v.replace(/\D/g, "").slice(0, 3);

export function BloodPressureScreen() {
  const { state, dispatch } = useApp();
  const { members, memberId, setMemberId } = useMemberPick();
  const [sys, setSys] = useState("");
  const [dia, setDia] = useState("");
  const [pulse, setPulse] = useState("");
  const [error, setError] = useState("");
  const list = state.bp.filter((r) => r.memberId === memberId).sort((a, b) => a.at.localeCompare(b.at));
  const add = () => {
    const s = Number(sys);
    const d = Number(dia);
    const p = pulse ? Number(pulse) : undefined;
    if (!(s >= 60 && s <= 260) || !(d >= 30 && d <= 160) || d >= s) return setError("Check the values. Systolic 60–260, diastolic 30–160, and systolic higher than diastolic.");
    if (p !== undefined && !(p >= 30 && p <= 220)) return setError("Pulse should be between 30 and 220.");
    setError("");
    dispatch({ type: "addBP", reading: { id: uid("bp"), memberId, at: new Date().toISOString(), systolic: s, diastolic: d, pulse: p } });
    setSys("");
    setDia("");
    setPulse("");
  };
  const latest = list[list.length - 1];
  const cat = latest && bpCategory(latest.systolic, latest.diastolic);
  return (
    <Screen header={<Header title="Blood pressure" />}>
      <MemberSwitcher members={members} value={memberId} onChange={setMemberId} />
      {list.length ? (
        <Card style={{ marginTop: space.lg }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
            <View>
              <T v="title">
                {latest.systolic}/{latest.diastolic} <T v="small">mmHg</T>
              </T>
              <T v="caption">{fmtDate(latest.at)} · {fmtTime(latest.at)}</T>
            </View>
            {cat && <Pill tone={cat.tone} label={cat.label} />}
          </View>
          {(latest.systolic > 180 || latest.diastolic > 120) && <Banner style={{ marginTop: space.md }} tone="danger" icon="warning-outline" body="Readings above 180/120 need prompt medical attention, especially with chest pain, breathlessness or weakness." />}
          {list.length > 1 && (
            <View style={{ marginTop: space.lg }}>
              <LineChart
                dates={list.map((r) => r.at)}
                series={[
                  { label: "Systolic", color: colors.primary, values: list.map((r) => r.systolic) },
                  { label: "Diastolic", color: colors.info, values: list.map((r) => r.diastolic) },
                ]}
              />
              <View style={{ flexDirection: "row", gap: space.lg, marginTop: space.sm }}>
                <Pill label="Systolic" tone="primary" />
                <Pill label="Diastolic" tone="info" />
              </View>
            </View>
          )}
        </Card>
      ) : (
        <Empty icon="pulse-outline" title="No readings yet" body="Add a reading from your home monitor to start a trend." />
      )}
      <Section title="Add reading">
        <Card>
          <View style={{ flexDirection: "row", gap: space.md }}>
            <Field label="Systolic" value={sys} onChangeText={(v) => setSys(num(v))} keyboardType="number-pad" placeholder="120" style={{ flex: 1 }} />
            <Field label="Diastolic" value={dia} onChangeText={(v) => setDia(num(v))} keyboardType="number-pad" placeholder="80" style={{ flex: 1 }} />
            <Field label="Pulse" value={pulse} onChangeText={(v) => setPulse(num(v))} keyboardType="number-pad" placeholder="72" style={{ flex: 1 }} />
          </View>
          {!!error && <T v="small" style={{ color: colors.danger, marginBottom: space.md }}>{error}</T>}
          <Button label="Save reading" onPress={add} disabled={!sys || !dia} />
        </Card>
      </Section>
      {!!list.length && (
        <Section title="History">
          <Card style={{ paddingVertical: 0 }}>
            {[...list].reverse().map((r, i) => {
              const c = bpCategory(r.systolic, r.diastolic);
              return <Row key={r.id} title={`${r.systolic}/${r.diastolic} mmHg${r.pulse ? ` · ${r.pulse} bpm` : ""}`} subtitle={`${fmtDate(r.at)} · ${fmtTime(r.at)}`} right={<Pill tone={c.tone} label={c.label} />} last={i === list.length - 1} />;
            })}
          </Card>
        </Section>
      )}
      <T v="caption" style={{ marginTop: space.lg }}>{DISCLAIMER}</T>
    </Screen>
  );
}

export function BloodSugarScreen() {
  const { state, dispatch } = useApp();
  const { members, memberId, setMemberId } = useMemberPick();
  const [value, setValue] = useState("");
  const [context, setContext] = useState<SugarContext>("fasting");
  const [error, setError] = useState("");
  const list = state.sugar.filter((r) => r.memberId === memberId).sort((a, b) => a.at.localeCompare(b.at));
  const add = () => {
    const v = Number(value);
    if (!(v >= 20 && v <= 600)) return setError("Enter a value between 20 and 600 mg/dL.");
    setError("");
    dispatch({ type: "addSugar", reading: { id: uid("sg"), memberId, at: new Date().toISOString(), value: v, context } });
    setValue("");
  };
  const fasting = list.filter((r) => r.context === "fasting");
  const latest = list[list.length - 1];
  const cat = latest && sugarCategory(latest.value, latest.context);
  return (
    <Screen header={<Header title="Blood sugar" />}>
      <MemberSwitcher members={members} value={memberId} onChange={setMemberId} />
      {list.length ? (
        <Card style={{ marginTop: space.lg }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
            <View>
              <T v="title">
                {latest.value} <T v="small">mg/dL</T>
              </T>
              <T v="caption">{latest.context} · {fmtDate(latest.at)}</T>
            </View>
            {cat && <Pill tone={cat.tone} label={cat.label} />}
          </View>
          {fasting.length > 1 && (
            <View style={{ marginTop: space.lg }}>
              <T v="small" style={{ marginBottom: space.sm }}>Fasting trend · target band 70–99 mg/dL</T>
              <LineChart band={[70, 99]} dates={fasting.map((r) => r.at)} series={[{ label: "Fasting glucose", color: colors.info, values: fasting.map((r) => r.value) }]} />
            </View>
          )}
        </Card>
      ) : (
        <Empty icon="water-outline" title="No readings yet" body="Add a glucometer reading to start tracking." />
      )}
      <Section title="Add reading">
        <Card>
          <Segmented
            value={context}
            onChange={setContext}
            options={[
              { value: "fasting", label: "Fasting" },
              { value: "post-meal", label: "After meal" },
              { value: "random", label: "Random" },
            ]}
          />
          <Field label="Glucose (mg/dL)" value={value} onChangeText={(v) => setValue(num(v))} keyboardType="number-pad" placeholder="e.g. 96" error={error} style={{ marginTop: space.lg }} />
          <Button label="Save reading" onPress={add} disabled={!value} />
        </Card>
      </Section>
      {!!list.length && (
        <Section title="History">
          <Card style={{ paddingVertical: 0 }}>
            {[...list].reverse().map((r, i) => {
              const c = sugarCategory(r.value, r.context);
              return <Row key={r.id} title={`${r.value} mg/dL`} subtitle={`${r.context} · ${fmtDate(r.at)}`} right={<Pill tone={c.tone} label={c.label} />} last={i === list.length - 1} />;
            })}
          </Card>
        </Section>
      )}
      <T v="caption" style={{ marginTop: space.lg }}>{DISCLAIMER}</T>
    </Screen>
  );
}
