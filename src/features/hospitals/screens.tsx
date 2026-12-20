import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, View } from "react-native";
import { RecordRow } from "@/src/components/medical";
import { Banner, Button, Card, ErrorView, Field, Header, KeyValue, Pill, Row, Screen, Section, T } from "@/src/components/ui";
import { useApp } from "@/src/store";
import { space } from "@/src/theme";
import type { Hospital } from "@/src/types";
import { fmtDate } from "@/src/utils";

const linkPill = (h: Hospital) =>
  h.link === "linked" ? <Pill label="Linked" tone="success" /> : h.link === "pending" ? <Pill label="Verifying" tone="warning" /> : <Pill label="Not linked" />;

export function HospitalsScreen() {
  const { state } = useApp();
  const groups: [string, Hospital[]][] = [
    ["Linked", state.hospitals.filter((h) => h.link === "linked")],
    ["Awaiting verification", state.hospitals.filter((h) => h.link === "pending")],
    ["Available to link", state.hospitals.filter((h) => h.link === "none")],
  ];
  return (
    <Screen header={<Header title="Connected hospitals" />}>
      <Banner tone="neutral" icon="flask-outline" title="Demo connections" body="Hospital links in this build are simulated. No data is exchanged with any hospital." />
      {groups
        .filter(([, list]) => list.length)
        .map(([title, list]) => (
          <Section key={title} title={title}>
            <Card style={{ paddingVertical: 0 }}>
              {list.map((h, i) => (
                <Row
                  key={h.id}
                  icon="business-outline"
                  iconTone={h.link === "linked" ? "primary" : "neutral"}
                  title={h.name}
                  subtitle={`${h.city} · ${state.records.filter((r) => r.hospitalId === h.id).length} records`}
                  right={linkPill(h)}
                  onPress={() => router.push(`/hospital/${h.id}`)}
                  last={i === list.length - 1}
                />
              ))}
            </Card>
          </Section>
        ))}
    </Screen>
  );
}

export function HospitalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useApp();
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");
  const h = state.hospitals.find((x) => x.id === id);
  if (!h)
    return (
      <Screen header={<Header />}>
        <ErrorView title="Hospital not found" body="This facility isn't in the HealthSathi directory." onRetry={() => router.replace("/hospitals")} />
      </Screen>
    );
  const records = state.records.filter((r) => r.hospitalId === h.id);
  const link = () => {
    if (number.trim().length < 4) return setError("Enter the patient or registration number printed on your hospital card.");
    setError("");
    dispatch({ type: "linkHospital", id: h.id, patientNumber: number.trim() });
  };
  return (
    <Screen header={<Header title={h.name} subtitle={h.kind} />}>
      <View style={{ flexDirection: "row", gap: space.sm, alignItems: "center" }}>
        {linkPill(h)}
        <T v="small">{h.city}</T>
      </View>

      {h.link === "none" && (
        <Section title="Link this hospital">
          <Card>
            <T style={{ marginBottom: space.lg }}>Enter your patient number from {h.name}. The hospital confirms it matches your name and date of birth before sending records.</T>
            <Field label="Patient / registration number" value={number} onChangeText={setNumber} autoCapitalize="characters" error={error} />
            <Button label="Request link" onPress={link} />
          </Card>
        </Section>
      )}
      {h.link === "pending" && (
        <Banner style={{ marginTop: space.lg }} tone="warning" icon="time-outline" title="Awaiting hospital verification" body={`${h.name} is checking patient number ${h.patientNumber}. Records appear here once they confirm.`} />
      )}

      <Section title="Details">
        <Card style={{ paddingVertical: 0 }}>
          <KeyValue k="Type" v={h.kind} />
          {!!h.patientNumber && <KeyValue k="Your patient no." v={h.patientNumber} />}
          {!!h.linkedAt && <KeyValue k="Linked since" v={fmtDate(h.linkedAt)} />}
          <KeyValue k="Departments" v={h.departments.join(", ")} last />
        </Card>
        <Button label={`Call ${h.phone}`} icon="call-outline" variant="secondary" style={{ marginTop: space.md }} onPress={() => Linking.openURL(`tel:${h.phone.replace(/\D/g, "")}`)} />
      </Section>

      <Section title={`Your records here (${records.length})`}>
        <Card style={{ paddingVertical: 0 }}>
          {records.length ? records.map((r, i) => <RecordRow key={r.id} record={r} last={i === records.length - 1} />) : <Row title="No records from this facility" subtitle={h.link === "linked" ? "New finalised reports will appear automatically" : "Link the hospital to receive reports"} last />}
        </Card>
      </Section>
    </Screen>
  );
}
