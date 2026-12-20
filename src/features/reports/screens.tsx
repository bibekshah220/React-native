import { CameraView, useCameraPermissions } from "expo-camera";
import * as DocumentPicker from "expo-document-picker";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Banner, Button, DateSelect, Empty, Field, Header, Icon, Loading, Progress, Screen, Select, T } from "@/src/components/ui";
import { api } from "@/src/services/api";
import { useApp, useMembers } from "@/src/store";
import { colors, radius, space } from "@/src/theme";
import type { RecordCategory, RecordFile } from "@/src/types";
import { categoryLabel, fmtSize, notify, uid } from "@/src/utils";

const MAX_MB = 10;
const iso = (d: Date) => d.toISOString().slice(0, 10);

export function UploadScreen() {
  const { state, dispatch } = useApp();
  const members = useMembers().filter((m) => m.permissions.uploadRecords);
  const params = useLocalSearchParams<{ uri?: string }>();
  const [file, setFile] = useState<RecordFile>();
  const [category, setCategory] = useState<RecordCategory | "">("");
  const [memberId, setMemberId] = useState(state.profile.id);
  const [hospitalId, setHospitalId] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState<number>();
  const [failed, setFailed] = useState(false);
  const [doneId, setDoneId] = useState<string>();
  const [today] = useState(() => iso(new Date()));

  const [scanUri, setScanUri] = useState<string>();
  if (params.uri && params.uri !== scanUri) {
    setScanUri(params.uri);
    setFile({ kind: "image", uri: params.uri, name: "Scanned page.jpg" });
  }

  const tooBig = (bytes?: number | null) => !!bytes && bytes > MAX_MB * 1e6;
  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (res.canceled) return;
    const a = res.assets[0];
    if (tooBig(a.fileSize)) return notify("File too large", `Choose an image under ${MAX_MB} MB.`);
    setFile({ kind: "image", uri: a.uri, name: a.fileName ?? "Photo.jpg", sizeKb: a.fileSize ? Math.round(a.fileSize / 1024) : undefined });
  };
  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "image/jpeg", "image/png"], copyToCacheDirectory: true });
    if (res.canceled) return;
    const a = res.assets[0];
    if (tooBig(a.size)) return notify("File too large", `Choose a file under ${MAX_MB} MB.`);
    const pdf = a.mimeType === "application/pdf" || a.name.toLowerCase().endsWith(".pdf");
    setFile({ kind: pdf ? "pdf" : "image", uri: a.uri, name: a.name, sizeKb: a.size ? Math.round(a.size / 1024) : undefined });
  };

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!file) e.file = "Choose a file, scan a document or pick a photo first.";
    if (!hospitalId) e.hospital = "Select the hospital or clinic.";
    if (!category) e.category = "Select the report type.";
    if (date && date > today) e.date = "The report date can't be in the future.";
    setErrors(e);
    if (Object.keys(e).length || !file || !category) return;
    setFailed(false);
    setProgress(0);
    try {
      const stored = await api.uploadDocument(file, setProgress);
      const id = uid("r");
      const hospital = state.hospitals.find((h) => h.id === hospitalId);
      dispatch({
        type: "addRecord",
        record: {
          id,
          memberId,
          title: `${categoryLabel[category]}${hospital ? ` — ${hospital.name}` : ""}`,
          category,
          hospitalId,
          date: new Date(date || today).toISOString(),
          source: "upload",
          summary: notes.trim() || undefined,
          file: stored,
        },
      });
      setDoneId(id);
    } catch {
      setFailed(true);
    } finally {
      setProgress(undefined);
    }
  };

  if (doneId)
    return (
      <Screen header={<Header back={false} />}>
        <View style={{ alignItems: "center", paddingTop: 40 }}>
          <View style={[st.bigIcon, { backgroundColor: colors.successSoft }]}>
            <Icon name="checkmark" size={40} color={colors.success} />
          </View>
          <T v="title" style={{ marginTop: space.xl }}>Report added</T>
          <T style={{ textAlign: "center", marginTop: space.sm, maxWidth: 300 }}>
            Saved to {memberId === state.profile.id ? "your" : `${members.find((m) => m.id === memberId)?.name}'s`} records and marked as uploaded by you.
          </T>
        </View>
        <Button label="View Report" iconRight="arrow-forward" style={{ marginTop: space.xxl }} onPress={() => router.replace(`/record/${doneId}`)} />
        <Button label="Done" variant="ghost" style={{ marginTop: space.sm }} onPress={() => router.back()} />
      </Screen>
    );

  const uploading = progress !== undefined;
  return (
    <Screen header={<Header title="Upload Medical Report" subtitle="Add your medical reports digitally" />}>
      {file ? (
        <View style={[st.drop, { flexDirection: "row", gap: space.md, paddingVertical: space.lg, borderStyle: "solid" }]}>
          {file.kind === "image" && file.uri ? (
            <Image source={{ uri: file.uri }} style={st.thumb} contentFit="cover" accessibilityLabel="Selected image" />
          ) : (
            <View style={[st.thumb, { alignItems: "center", justifyContent: "center", backgroundColor: colors.dangerSoft }]}>
              <Icon name="document-text" size={26} color={colors.danger} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <T v="h3" numberOfLines={1}>{file.name}</T>
            <T v="small">{file.kind === "pdf" ? "PDF" : "Image"}{file.sizeKb ? ` · ${fmtSize(file.sizeKb)}` : ""}</T>
          </View>
          <Pressable onPress={() => setFile(undefined)} disabled={uploading} accessibilityRole="button" hitSlop={8}>
            <Text style={{ color: colors.accent, fontWeight: "700" }}>Change</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable onPress={pickFile} accessibilityRole="button" accessibilityLabel="Choose a file to upload" style={[st.drop, !!errors.file && { borderColor: colors.danger }]}>
          <Icon name="cloud-upload-outline" size={56} color={colors.accent} />
          <T v="h3" style={{ marginTop: space.sm }}>Tap to upload a file</T>
          <T v="small">PDF, JPG, PNG (Max {MAX_MB}MB)</T>
        </Pressable>
      )}
      {!!errors.file && <T v="small" style={{ color: colors.danger, marginTop: 6 }}>{errors.file}</T>}
      <View style={{ flexDirection: "row", gap: space.md, marginTop: space.lg }}>
        <Pressable onPress={() => router.push("/scan")} accessibilityRole="button" style={st.source}>
          <Icon name="camera" size={26} color={colors.accent} />
          <Text style={st.sourceText}>Scan{"\n"}Document</Text>
        </Pressable>
        <Pressable onPress={pickImage} accessibilityRole="button" style={st.source}>
          <Icon name="images" size={26} color={colors.accent} />
          <Text style={st.sourceText}>Choose{"\n"}from Gallery</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.xxl, marginBottom: space.md }}>
        <Icon name="information-circle" size={26} color={colors.accent} />
        <T v="h2">Report Details</T>
      </View>
      {members.length > 1 && (
        <Select label="Report For" icon="person" value={memberId} onChange={setMemberId} options={members.map((m) => ({ value: m.id, label: m.relation === "You" ? `${m.name} (You)` : `${m.name} (${m.relation})` }))} />
      )}
      <Select
        label="Hospital / Clinic"
        required
        icon="business"
        placeholder="Select Hospital"
        value={hospitalId}
        onChange={setHospitalId}
        error={errors.hospital}
        options={[...state.hospitals.map((h) => ({ value: h.id, label: h.name })), { value: "other", label: "Other / not listed" }]}
      />
      <Select<RecordCategory>
        label="Report Type"
        required
        icon="document-text"
        placeholder="Select Type"
        value={category}
        onChange={setCategory}
        error={errors.category}
        options={(Object.keys(categoryLabel) as RecordCategory[]).map((c) => ({ value: c, label: categoryLabel[c] }))}
      />
      <DateSelect label="Report Date" value={date} onChange={setDate} fallback={today} error={errors.date} />
      <Field boxed icon="create" label="Notes (Optional)" value={notes} onChangeText={setNotes} placeholder="Add any notes..." multiline editable={!uploading} />
      {failed && <Banner tone="danger" icon="alert-circle" style={{ marginBottom: space.md }} title="Upload failed" body="Nothing was saved. Check your connection and try again." />}
      {uploading ? (
        <View style={{ gap: space.sm, marginTop: space.md }}>
          <T v="small">Uploading… {progress}%</T>
          <Progress value={progress} />
        </View>
      ) : (
        <Button label="Upload Report" icon="cloud-upload" style={{ marginTop: space.md }} onPress={submit} />
      )}
      <T v="caption" style={{ textAlign: "center", marginTop: space.md }}>{"Uploads are marked 'Uploaded by you' so doctors can tell them apart from hospital-issued records."}</T>
    </Screen>
  );
}

export function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<string>();

  if (!permission) return <Screen header={<Header title="Scan report" />}><Loading label="Checking camera access…" /></Screen>;
  if (!permission.granted)
    return (
      <Screen header={<Header title="Scan report" />}>
        <Empty
          icon="camera-outline"
          title="Camera access needed"
          body="HealthSathi uses the camera only while you scan. Photos stay in the app until you upload them."
          action={permission.canAskAgain ? "Allow camera" : "Open settings"}
          onAction={() => (permission.canAskAgain ? requestPermission() : Linking.openSettings())}
        />
      </Screen>
    );

  const capture = async () => {
    if (!camera.current) return;
    setBusy(true);
    try {
      const pic = await camera.current.takePictureAsync({ quality: 0.8 });
      setPhoto(pic.uri);
    } catch {
      notify("Couldn't take photo", "Hold steady and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (photo)
    return (
      <SafeAreaView style={st.dark}>
        <Image source={{ uri: photo }} style={{ flex: 1 }} contentFit="contain" accessibilityLabel="Captured page" />
        <View style={st.camBar}>
          <Button label="Retake" variant="secondary" style={{ flex: 1 }} onPress={() => setPhoto(undefined)} />
          <Button label="Use photo" style={{ flex: 1 }} onPress={() => router.dismissTo({ pathname: "/upload", params: { uri: photo } })} />
        </View>
      </SafeAreaView>
    );

  return (
    <SafeAreaView style={st.dark}>
      <CameraView ref={camera} style={{ flex: 1 }} facing="back" onCameraReady={() => setReady(true)}>
        <View style={st.frameWrap} pointerEvents="none">
          <View style={st.frame}>
            {(["tl", "tr", "bl", "br"] as const).map((c) => (
              <View key={c} style={[st.corner, st[c]]} />
            ))}
          </View>
          <Text style={st.hint}>Fit the whole page inside the frame, in good light</Text>
        </View>
      </CameraView>
      <View style={st.camBar}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close scanner" style={st.camSide}>
          <Icon name="close" size={26} color={colors.white} />
        </Pressable>
        <Pressable onPress={capture} disabled={!ready || busy} accessibilityRole="button" accessibilityLabel="Take photo" style={[st.shutter, (!ready || busy) && { opacity: 0.5 }]}>
          <View style={st.shutterInner} />
        </Pressable>
        <View style={st.camSide} />
      </View>
    </SafeAreaView>
  );
}

const C = 26;
const st = StyleSheet.create({
  drop: { alignItems: "center", justifyContent: "center", paddingVertical: space.xxl, borderRadius: radius.lg, borderWidth: 1.5, borderStyle: "dashed", borderColor: "#8DB2E8", backgroundColor: "#F6FAFF" },
  source: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.sm, paddingVertical: space.md, borderRadius: radius.pill, backgroundColor: "#E3EDFB", borderWidth: 1, borderColor: "#D0E0F6" },
  sourceText: { fontSize: 13, fontWeight: "600", color: colors.ink, textAlign: "center" },
  bigIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  thumb: { width: 56, height: 56, borderRadius: radius.sm },
  dark: { flex: 1, backgroundColor: "#000" },
  frameWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  frame: { width: "100%", aspectRatio: 0.72 },
  corner: { position: "absolute", width: C, height: C, borderColor: colors.white },
  tl: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  hint: { color: colors.white, marginTop: space.lg, fontSize: 14, textAlign: "center" },
  camBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md, padding: space.xl, backgroundColor: "#000" },
  camSide: { width: 56, alignItems: "center" },
  shutter: { width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: colors.white, alignItems: "center", justifyContent: "center" },
  shutterInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.white },
});
