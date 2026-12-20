import { router, useLocalSearchParams } from "expo-router";
import { ComponentRef, useEffect, useRef, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar, Banner, Button, Card, Check, DateSelect, Field, Header, Icon, IconName, Logo, LogoLockup, OrDivider, Pill, Screen, Segmented, Select, T } from "@/src/components/ui";
import * as ImagePicker from "expo-image-picker";
import { DEMO_OTP, DEMO_PHONE, demoProfile } from "@/src/mocks/demo";
import { api } from "@/src/services/api";
import type { TKey } from "@/src/i18n";
import { newHealthId, useApp, useT } from "@/src/store";
import { colors, radius, shadow, space } from "@/src/theme";
import type { BloodGroup, Gender } from "@/src/types";
import { ageFrom, notify } from "@/src/utils";

const HERO = require("@/assets/images/welcome-hero.png");
const FEATURES: [IconName, TKey][] = [
  ["document-text", "auth.fRecords"],
  ["business", "auth.fHospitals"],
  ["shield-checkmark", "auth.fSecure"],
  ["people", "auth.fFamily"],
];

export function WelcomeScreen() {
  const t = useT();
  const { width } = useWindowDimensions();
  const [heroH, setHeroH] = useState(0);
  const photoW = Math.min(width * 0.82, heroH * (578 / 805));
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 375 812" preserveAspectRatio="none" pointerEvents="none">
        <Defs>
          <LinearGradient id="wTop" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#EAF3FC" />
            <Stop offset="1" stopColor="#D6E8F8" />
          </LinearGradient>
          <LinearGradient id="wBottom" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#E3F1FA" />
            <Stop offset="1" stopColor="#BFE6E8" />
          </LinearGradient>
        </Defs>
        <Path d="M270 0C250 60 300 110 340 150C360 170 375 190 375 200V0z" fill="url(#wTop)" />
        <Path d="M0 760C90 730 190 790 375 735V812H0z" fill="url(#wBottom)" />
      </Svg>
      <View style={st.wTop}>
        <Logo size={88} />
        <Text style={st.wordmark} accessibilityRole="header">
          Health<Text style={{ color: colors.brandTeal }}>Sathi</Text>
        </Text>
        <Text style={st.wTagline}>{t("auth.tagline")}</Text>
        <View style={st.wDivider} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <View style={st.wRule} />
          <Icon name="pulse" size={20} color={colors.brandTeal} />
          <View style={st.wRule} />
        </View>
        <T style={st.wSub}>{t("auth.companion")}</T>
      </View>
      <View style={st.wHero} onLayout={(e) => setHeroH(e.nativeEvent.layout.height)}>
        <Image source={HERO} style={[st.wPhoto, { width: photoW, height: photoW * (805 / 578) }]} resizeMode="contain" accessibilityIgnoresInvertColors accessible={false} />
        <View style={st.wFeatures} accessible accessibilityLabel={FEATURES.map(([, k]) => t(k).replace("\n", " ")).join(", ")}>
          {FEATURES.map(([icon, key], i) => (
            <View key={key} style={[st.wCard, shadow, { marginRight: i % 3 === 0 ? 14 : 0 }]}>
              <Icon name={icon} size={24} color={i === 2 ? colors.brandTeal : "#1F6FC5"} />
              <Text style={st.wCardText}>{t(key)}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={st.wFooter}>
        <Pressable
          onPress={() => router.push("/login")}
          accessibilityRole="button"
          accessibilityLabel={t("auth.start")}
          style={({ pressed }) => [st.wCta, pressed && { opacity: 0.9 }]}
        >
          <Text style={st.wCtaText}>{t("auth.start")}</Text>
          <Icon name="arrow-forward" size={22} color={colors.white} />
        </Pressable>
        <Pressable onPress={() => router.push("/onboarding")} accessibilityRole="link" hitSlop={10} style={{ alignSelf: "center" }}>
          <Text style={st.wLink}>{t("auth.learnMore")}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function IdVignette() {
  return (
    <View style={[st.vCard, { backgroundColor: colors.ink }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ color: "#9FB0C3", fontSize: 11, letterSpacing: 1 }}>HEALTHSATHI ID</Text>
        <Icon name="qr-code-outline" size={18} color={colors.white} />
      </View>
      <Text style={{ color: colors.white, fontSize: 20, fontWeight: "600", marginTop: 18, letterSpacing: 1 }}>HS-4821-7736-0192</Text>
      <View style={{ flexDirection: "row", gap: 6, marginTop: 18 }}>
        {["KVTH", "LCH", "BDC"].map((h) => (
          <View key={h} style={st.vTag}>
            <Text style={{ color: colors.white, fontSize: 11, fontWeight: "600" }}>{h}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function ReportVignette() {
  return (
    <View style={{ gap: space.sm, width: "100%" }}>
      {[
        ["Complete Blood Count", "Bagmati Diagnostic Centre", "flask-outline"],
        ["Ultrasound — Abdomen", "Kathmandu Valley Teaching Hospital", "scan-outline"],
      ].map(([title, sub, icon]) => (
        <View key={title} style={[st.vRow, shadow]}>
          <View style={st.vIcon}>
            <Icon name={icon as IconName} size={18} color={colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="h3">{title}</T>
            <T v="caption">{sub}</T>
          </View>
          <Pill label="Final" tone="success" />
        </View>
      ))}
    </View>
  );
}

function ConsentVignette() {
  return (
    <View style={[st.vRow, shadow, { flexDirection: "column", alignItems: "stretch", gap: space.md }]}>
      <View style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
        <Avatar name="Prakash Adhikari" size={36} />
        <View style={{ flex: 1 }}>
          <T v="h3">Dr. Prakash Adhikari</T>
          <T v="caption">Internal Medicine · NMC 12874</T>
        </View>
      </View>
      <T v="small">Requests access to your records for 7 days</T>
      <View style={{ flexDirection: "row", gap: space.sm }}>
        <View style={[st.vBtn, { backgroundColor: colors.surfaceAlt }]}>
          <Text style={{ fontWeight: "600", color: colors.ink }}>Decline</Text>
        </View>
        <View style={[st.vBtn, { backgroundColor: colors.primary }]}>
          <Text style={{ fontWeight: "600", color: colors.white }}>Review</Text>
        </View>
      </View>
    </View>
  );
}

const slides = [
  { title: "One patient, one ID", body: "Your HealthSathi ID links records from every hospital and lab you visit in Nepal.", art: <IdVignette /> },
  { title: "Reports on your phone", body: "Finalised lab, radiology and discharge reports arrive here, with the original document kept for life.", art: <ReportVignette /> },
  { title: "You decide who sees what", body: "Doctors request access by scanning your QR. Approve selected reports or full history, for as long as you choose.", art: <ConsentVignette /> },
];

export function OnboardingScreen() {
  const { dispatch } = useApp();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList>(null);
  const finish = () => {
    dispatch({ type: "onboarded" });
    router.replace("/login");
  };
  const next = () => (index < slides.length - 1 ? list.current?.scrollToIndex({ index: index + 1 }) : finish());
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flexDirection: "row", justifyContent: "flex-end", padding: space.lg }}>
        <Pressable onPress={finish} accessibilityRole="button" hitSlop={10}>
          <Text style={{ color: colors.muted, fontWeight: "600" }}>Skip</Text>
        </Pressable>
      </View>
      <FlatList
        ref={list}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.title}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        onScroll={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        scrollEventThrottle={64}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={{ width, paddingHorizontal: space.xxl, justifyContent: "center" }}>
            <View style={st.art}>{item.art}</View>
            <T v="title" style={{ marginTop: space.xxxl }}>{item.title}</T>
            <T style={{ marginTop: space.sm }}>{item.body}</T>
          </View>
        )}
      />
      <View style={{ padding: space.xxl, gap: space.xl }}>
        <View style={{ flexDirection: "row", gap: 6 }} accessibilityLabel={`Step ${index + 1} of ${slides.length}`}>
          {slides.map((s, i) => (
            <View key={s.title} style={[st.dot, i === index && { width: 22, backgroundColor: colors.ink }]} />
          ))}
        </View>
        <Button label={index === slides.length - 1 ? "Continue" : "Next"} onPress={next} />
      </View>
    </SafeAreaView>
  );
}

const SKYLINE = require("@/assets/images/nepal-skyline.png");
const PHONE_RE = /^9[78]\d{8}$/;
const EMAIL_RE = /^\S+@\S+\.\S+$/;

function GoogleButton() {
  return (
    <Pressable
      onPress={() => notify("Google sign-in isn't set up", "This demo build has no Google account connection yet. Sign in with your mobile number or email instead.")}
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
      style={({ pressed }) => [st.google, pressed && { opacity: 0.8 }]}
    >
      <Icon name="logo-google" size={24} color="#4285F4" />
      <Text style={st.googleText}>Continue with Google</Text>
    </Pressable>
  );
}

function LinkLine({ text, link, onPress }: { text: string; link: string; onPress: () => void }) {
  return (
    <View style={st.linkLine}>
      <T style={{ color: colors.inkSoft, fontSize: 16 }}>{text} </T>
      <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <Text style={st.linkText}>{link}</Text>
        <Icon name="arrow-forward" size={18} color={colors.accent} />
      </Pressable>
    </View>
  );
}

export function LoginScreen() {
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    const target = mode === "phone" ? phone : email.trim().toLowerCase();
    if (mode === "phone" && !PHONE_RE.test(phone)) return setError("Enter a 10-digit Nepal mobile number starting with 97 or 98.");
    if (mode === "email" && !EMAIL_RE.test(target)) return setError("Enter a valid email address.");
    setError("");
    setLoading(true);
    try {
      await api.requestOtp(target);
      router.push({ pathname: "/otp", params: mode === "phone" ? { phone: target } : { email: target } });
    } catch {
      setError("Couldn't send the code. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen wave={false}>
      <View style={st.loginHero}>
        <Image source={SKYLINE} style={st.skyline} resizeMode="contain" accessible={false} />
        <LogoLockup size="lg" stacked />
      </View>
      <Text style={st.h1} accessibilityRole="header">Welcome Back!</Text>
      <T style={st.lead}>Sign in to access your health records and manage your medical history.</T>
      <View style={{ marginTop: space.xl, marginBottom: space.xl }}>
        <Segmented
          value={mode}
          onChange={(m) => {
            setMode(m);
            setError("");
          }}
          options={[
            { value: "phone", label: "Phone Login", icon: "phone-portrait-outline" },
            { value: "email", label: "Email Login", icon: "mail-outline" },
          ]}
        />
      </View>
      {mode === "phone" ? (
        <Field
          label="Phone Number"
          icon="call"
          value={phone}
          onChangeText={(v) => setPhone(v.replace(/\D/g, "").slice(0, 10))}
          keyboardType="number-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          placeholder="Enter your mobile number"
          error={error}
          onSubmitEditing={submit}
        />
      ) : (
        <Field
          label="Email Address"
          icon="mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          placeholder="Enter your email address"
          error={error}
          onSubmitEditing={submit}
        />
      )}
      <Button label="Send OTP" iconRight="arrow-forward" onPress={submit} loading={loading} />
      <OrDivider />
      <GoogleButton />
      <LinkLine text="Don't have an account?" link="Create Account" onPress={() => router.push("/create-account")} />
      <T v="caption" style={{ textAlign: "center", marginTop: space.md }}>
        Demo: {DEMO_PHONE} or {demoProfile.email} explores sample records. No message is sent; the code is {DEMO_OTP}.
      </T>
      <View style={st.trust}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
          <Icon name="shield-checkmark" size={26} color={colors.accent} />
          <Text style={st.trustTitle}>You control who sees your records</Text>
        </View>
        <T v="small" style={{ textAlign: "center", marginTop: 4 }}>Doctors get access only after you approve a request.</T>
      </View>
    </Screen>
  );
}

function OtpArt() {
  return (
    <View style={st.artBox} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={st.artCircle} />
      <View style={st.artPhone}>
        <Icon name="shield-checkmark" size={46} color={colors.primary} />
        <View style={[st.artLine, { width: 44, marginTop: 14 }]} />
        <View style={[st.artLine, { width: 34 }]} />
      </View>
      <View style={st.artBubble}>
        <Text style={{ color: colors.primary, fontWeight: "800", fontSize: 17 }}>OTP</Text>
        <Text style={{ color: colors.primary, fontWeight: "800", letterSpacing: 2 }}>*****</Text>
      </View>
    </View>
  );
}

function AccountArt() {
  return (
    <View style={st.artBox} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={st.artCircle} />
      <View style={[st.artPhone, { width: 92, height: 124, borderRadius: 12 }]}>
        <Icon name="person-circle" size={44} color={colors.accent} />
        <View style={[st.artLine, { width: 54, marginTop: 10 }]} />
        <View style={[st.artLine, { width: 54 }]} />
        <View style={[st.artLine, { width: 40 }]} />
      </View>
      <View style={{ position: "absolute", left: 0, top: 26 }}>
        <Icon name="shield" size={58} color={colors.accent} />
        <View style={{ position: "absolute", left: 17, top: 14 }}>
          <Icon name="add" size={26} color={colors.white} />
        </View>
      </View>
      <View style={{ position: "absolute", left: 2, bottom: 4 }}>
        <Icon name="leaf" size={34} color={colors.teal} />
      </View>
    </View>
  );
}

export function OtpScreen() {
  const { dispatch } = useApp();
  const p = useLocalSearchParams<{ phone?: string; email?: string; name?: string; register?: string }>();
  const target = p.phone || p.email || "";
  const isPhone = !!p.phone;
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(45);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const verify = async (value = code) => {
    if (value.length !== 6) return setError("Enter all 6 digits.");
    setLoading(true);
    setError("");
    try {
      const ok = await api.verifyOtp(target, value);
      if (!ok) {
        setError("That code is incorrect. Check the message and try again.");
        setCode("");
        return;
      }
      dispatch(isPhone ? { type: "verified", phone: target } : { type: "verified", email: target });
      const demo = target === DEMO_PHONE || target === demoProfile.email;
      if (demo) return;
      if (p.register) router.replace({ pathname: "/setup", params: { name: p.name ?? "", email: p.email ?? "" } });
      else router.replace({ pathname: "/create-account", params: isPhone ? { phone: target } : { email: target } });
    } catch {
      setError("Couldn't verify right now. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setWait(45);
    setCode("");
    await api.requestOtp(target);
  };
  const shown = isPhone ? `+977 ${target.slice(0, 3)}-${target.slice(3)}` : target;

  return (
    <Screen header={<Header />}>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: space.sm }}>
        <View style={{ flex: 1 }}>
          <Text style={st.h1} accessibilityRole="header">Verify Your {isPhone ? "Phone Number" : "Email"}</Text>
          <T style={[st.lead, { marginTop: space.md }]}>{"We've sent a 6-digit OTP to"}</T>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={`${shown}. Edit`} style={{ flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: 4 }}>
            <Text style={st.target} numberOfLines={1}>{shown}</Text>
            <Icon name="pencil" size={18} color={colors.muted} />
          </Pressable>
        </View>
        <OtpArt />
      </View>
      <Pressable onPress={() => input.current?.focus()} style={st.otpRow} accessibilityLabel="Verification code input">
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={[st.otpBox, i === code.length && st.otpActive, !!error && { borderColor: colors.danger }]}>
            <Text style={st.otpDigit}>{code[i] ?? ""}</Text>
          </View>
        ))}
      </Pressable>
      <TextInput
        ref={input}
        value={code}
        onChangeText={(v) => {
          const c = v.replace(/\D/g, "").slice(0, 6);
          setCode(c);
          if (c.length === 6) verify(c);
        }}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus
        maxLength={6}
        style={st.hiddenInput}
        accessibilityLabel="Verification code"
      />
      {!!error && <T v="small" style={{ color: colors.danger, marginTop: space.md, textAlign: "center" }}>{error}</T>}
      <View style={[st.linkLine, { marginTop: space.xl }]}>
        <T style={{ color: colors.inkSoft }}>{"Didn't receive OTP? "}</T>
        <Pressable onPress={resend} disabled={wait > 0} accessibilityRole="button" accessibilityState={{ disabled: wait > 0 }}>
          <Text style={[st.linkText, { fontSize: 15 }, wait > 0 && { opacity: 0.55 }]}>Resend OTP</Text>
        </Pressable>
        {wait > 0 && <T style={{ color: colors.muted }}> (00:{String(wait).padStart(2, "0")})</T>}
      </View>
      <T v="caption" style={{ textAlign: "center", marginTop: 6 }}>Demo build: no message is sent. Use {DEMO_OTP}.</T>
      <Button label="Verify OTP" iconRight="arrow-forward" style={{ marginTop: space.xl }} onPress={() => verify()} loading={loading} disabled={code.length !== 6} />
      <OrDivider />
      <Button label="Go Back" icon="arrow-back" variant="secondary" onPress={() => router.back()} />
      <Banner style={{ marginTop: space.xl }} icon="headset" divider title="Need Help?" body="Contact our support team" onPress={() => router.push("/help")} />
    </Screen>
  );
}

const STRONG = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export function CreateAccountScreen() {
  const { state } = useApp();
  const p = useLocalSearchParams<{ phone?: string; email?: string }>();
  const verifiedPhone = state.session === "needs-profile" && !!state.phone && p.phone === state.phone;
  const [phone, setPhone] = useState(p.phone ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(p.email ?? "");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [show, setShow] = useState({ pw: false, confirm: false });
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = async () => {
    const e: Record<string, string> = {};
    if (!PHONE_RE.test(phone)) e.phone = "Enter a 10-digit Nepal mobile number starting with 97 or 98.";
    if (name.trim().split(/\s+/).length < 2) e.name = "Enter your full name as on your citizenship or ID.";
    if (email && !EMAIL_RE.test(email.trim())) e.email = "Enter a valid email or leave it empty.";
    if (!STRONG.test(password)) e.password = "Use at least 8 characters with a letter and a number.";
    if (confirmPw !== password) e.confirm = "Passwords don't match.";
    if (!agree) e.agree = "Please accept the Terms of Service and Privacy Policy.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      const details = { name: name.trim(), email: email.trim().toLowerCase() };
      await api.register({ phone, password, ...details });
      if (verifiedPhone) router.push({ pathname: "/setup", params: details });
      else {
        await api.requestOtp(phone);
        router.push({ pathname: "/otp", params: { phone, register: "1", ...details } });
      }
    } catch {
      setErrors({ form: "Couldn't create the account. Check your connection and try again." });
    } finally {
      setLoading(false);
    }
  };
  const eye = (key: "pw" | "confirm") => (
    <Pressable onPress={() => setShow((v) => ({ ...v, [key]: !v[key] }))} accessibilityRole="button" accessibilityLabel={show[key] ? "Hide password" : "Show password"} hitSlop={10}>
      <Icon name={show[key] ? "eye-outline" : "eye-off-outline"} size={24} color={colors.ink} />
    </Pressable>
  );
  const policy = () => notify("Not published yet", "The Terms of Service and Privacy Policy will be published before HealthSathi launches.");
  return (
    <Screen header={<Header />}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View style={{ flex: 1 }}>
          <Text style={st.h1} accessibilityRole="header">Create Account</Text>
          <T style={[st.lead, { marginTop: space.sm }]}>Join HealthSathi and take control of your health records.</T>
        </View>
        <AccountArt />
      </View>
      <View style={{ marginTop: space.xl }}>
        <Field
          boxed
          icon="call"
          label="Mobile Number"
          value={phone}
          onChangeText={(v) => setPhone(v.replace(/\D/g, "").slice(0, 10))}
          keyboardType="number-pad"
          autoComplete="tel"
          placeholder="Enter your mobile number"
          editable={!verifiedPhone}
          hint={verifiedPhone ? "Verified" : undefined}
          error={errors.phone}
        />
        <Field boxed icon="person" label="Full Name" value={name} onChangeText={setName} autoComplete="name" placeholder="Enter your full name" error={errors.name} />
        <Field boxed icon="mail" label="Email Address (Optional)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="Enter your email address" error={errors.email} />
        <Field boxed icon="lock-closed" label="Password" value={password} onChangeText={setPassword} secureTextEntry={!show.pw} autoComplete="new-password" placeholder="Create a strong password" right={eye("pw")} error={errors.password} />
        <Field boxed icon="lock-closed" label="Confirm Password" value={confirmPw} onChangeText={setConfirmPw} secureTextEntry={!show.confirm} autoComplete="new-password" placeholder="Confirm your password" right={eye("confirm")} error={errors.confirm} />
      </View>
      <Banner icon="shield-checkmark" divider title="Your records stay private" body="Doctors can see them only after you approve a request." />
      <Check label="I agree to the Terms of Service and Privacy Policy" value={agree} onChange={setAgree}>
        <Text style={{ fontSize: 15, color: colors.ink }}>
          I agree to the{" "}
          <Text style={st.inlineLink} onPress={policy}>Terms of Service</Text> and <Text style={st.inlineLink} onPress={policy}>Privacy Policy</Text>
        </Text>
      </Check>
      {!!errors.agree && <T v="small" style={{ color: colors.danger }}>{errors.agree}</T>}
      {!!errors.form && <T v="small" style={{ color: colors.danger }}>{errors.form}</T>}
      <Button label="Create Account" iconRight="arrow-forward" style={{ marginTop: space.lg }} onPress={submit} loading={loading} />
      <OrDivider />
      <GoogleButton />
      <LinkLine text="Already have an account?" link="Login" onPress={() => router.replace("/login")} />
    </Screen>
  );
}

export const BLOOD_GROUPS: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"];
const RELATIONS = ["Spouse", "Father", "Mother", "Son", "Daughter", "Sibling", "Friend", "Other"];
const STEPS = ["Account", "Patient Info", "Family", "Complete"];

function Stepper({ step }: { step: number }) {
  return (
    <View style={st.stepper} accessibilityLabel={`Step ${step} of ${STEPS.length}: ${STEPS[step - 1]}`}>
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const on = n === step;
        return (
          <View key={label} style={{ flex: 1, alignItems: "center" }}>
            {i > 0 && <View style={[st.stepLine, { right: "50%" }, n <= step && { backgroundColor: colors.primary }]} />}
            <View style={[st.stepDot, done && { backgroundColor: colors.primaryDark }, on && { backgroundColor: colors.accent }]}>
              {done ? <Icon name="checkmark" size={18} color={colors.white} /> : <Text style={st.stepNum}>{n}</Text>}
            </View>
            <Text style={[st.stepLabel, (done || on) && { color: colors.ink, fontWeight: "600" }]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function SetupScreen() {
  const { dispatch } = useApp();
  const p = useLocalSearchParams<{ name?: string; email?: string }>();
  const [step, setStep] = useState(2);
  const [photo, setPhoto] = useState<string>();
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [blood, setBlood] = useState<BloodGroup>("Unknown");
  const [altPhone, setAltPhone] = useState("");
  const [address, setAddress] = useState("");
  const [contact, setContact] = useState({ name: "", relation: "Spouse", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [healthId] = useState(newHealthId);

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7, allowsEditing: true, aspect: [1, 1] });
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };
  const nextFromInfo = () => {
    const e: Record<string, string> = {};
    if (!dob) e.dob = "Select your date of birth.";
    else if (ageFrom(dob) < 16) e.dob = "You must be 16 or older. A guardian can add you as a family member.";
    if (!gender) e.gender = "Select your gender.";
    if (altPhone && !PHONE_RE.test(altPhone)) e.altPhone = "Enter a 10-digit mobile number or leave it empty.";
    setErrors(e);
    if (!Object.keys(e).length) setStep(3);
  };
  const nextFromFamily = (skip: boolean) => {
    if (!skip) {
      const e: Record<string, string> = {};
      if (contact.name.trim().length < 2) e.cName = "Enter their name.";
      if (!PHONE_RE.test(contact.phone)) e.cPhone = "Enter a 10-digit mobile number.";
      setErrors(e);
      if (Object.keys(e).length) return;
    } else setContact({ name: "", relation: "Spouse", phone: "" });
    setStep(4);
  };
  const finish = () =>
    dispatch({
      type: "createProfile",
      profile: {
        name: p.name ?? "",
        email: p.email ?? "",
        dob,
        gender: gender || "Other",
        bloodGroup: blood,
        address: address.trim(),
        altPhone: altPhone || undefined,
        photoUri: photo,
        healthId,
        emergencyContacts: contact.name && contact.phone ? [{ name: contact.name.trim(), relation: contact.relation, phone: contact.phone }] : [],
      },
    });

  const titles: Record<number, [string, string]> = {
    2: ["Patient Information Setup", "Help us set up your health profile"],
    3: ["Emergency Contact", "Who should we call if you need help?"],
    4: ["You're All Set!", "Your HealthSathi account is ready"],
  };
  return (
    <Screen header={<Header onBack={step > 2 && step < 4 ? () => setStep(step - 1) : undefined} back={step < 4} />}>
      <Stepper step={step} />
      <Text style={[st.h1, { textAlign: "center", fontSize: 26, marginTop: space.xl }]} accessibilityRole="header">{titles[step][0]}</Text>
      <T style={{ textAlign: "center", fontSize: 17, marginTop: 4, marginBottom: space.xl }}>{titles[step][1]}</T>

      {step === 2 && (
        <>
          <View style={st.photoCard}>
            <Pressable onPress={pickPhoto} accessibilityRole="button" accessibilityLabel="Choose profile photo">
              {photo ? <Avatar name={p.name ?? ""} uri={photo} size={84} /> : (
                <View style={st.photoCircle}>
                  <Icon name="person" size={44} color={colors.primary} />
                </View>
              )}
              <View style={st.camBadge}>
                <Icon name="camera" size={16} color={colors.white} />
              </View>
            </Pressable>
            <View style={{ flex: 1 }}>
              <T v="h2">Profile Photo</T>
              <T style={{ color: colors.muted }}>Add a photo (optional)</T>
            </View>
            <Button label={photo ? "Change" : "Upload"} icon="cloud-upload" variant="secondary" small onPress={pickPhoto} style={{ borderColor: colors.accent }} />
          </View>
          <DateSelect label="Date of Birth" required value={dob} onChange={setDob} error={errors.dob} />
          <Select<Gender>
            label="Gender"
            required
            icon="male-female"
            value={gender}
            onChange={setGender}
            placeholder="Select gender"
            error={errors.gender}
            options={(["Female", "Male", "Other"] as Gender[]).map((g) => ({ value: g, label: g }))}
          />
          <Select<BloodGroup> label="Blood Group" icon="water" value={blood} onChange={setBlood} options={BLOOD_GROUPS.map((b) => ({ value: b, label: b === "Unknown" ? "Don't know" : b }))} />
          <Field
            boxed
            icon="call"
            label="Phone Number (Optional)"
            value={altPhone}
            onChangeText={(v) => setAltPhone(v.replace(/\D/g, "").slice(0, 10))}
            keyboardType="number-pad"
            placeholder="Enter alternate number"
            error={errors.altPhone}
          />
          <Field boxed icon="location" label="Address" value={address} onChangeText={setAddress} placeholder="e.g. Kathmandu, Nepal" autoComplete="street-address" right={<Icon name="pencil" size={20} color={colors.accent} />} />
          <Banner icon="information-circle" body="This information helps doctors you approve and appears on your emergency profile." />
          <Button label="Continue" iconRight="arrow-forward" style={{ marginTop: space.xl }} onPress={nextFromInfo} />
        </>
      )}

      {step === 3 && (
        <>
          <Field boxed icon="person" label="Contact Name" value={contact.name} onChangeText={(v) => setContact((c) => ({ ...c, name: v }))} placeholder="Enter their full name" error={errors.cName} />
          <Select label="Relationship" icon="people" value={contact.relation} onChange={(v) => setContact((c) => ({ ...c, relation: v }))} options={RELATIONS.map((r) => ({ value: r, label: r }))} />
          <Field
            boxed
            icon="call"
            label="Mobile Number"
            value={contact.phone}
            onChangeText={(v) => setContact((c) => ({ ...c, phone: v.replace(/\D/g, "").slice(0, 10) }))}
            keyboardType="number-pad"
            placeholder="Enter their mobile number"
            error={errors.cPhone}
          />
          <Banner icon="people" body="You can add children, parents and others from the Family tab once setup is done." />
          <Button label="Continue" iconRight="arrow-forward" style={{ marginTop: space.xl }} onPress={() => nextFromFamily(false)} />
          <Button label="Skip for now" variant="ghost" style={{ marginTop: space.sm }} onPress={() => nextFromFamily(true)} />
        </>
      )}

      {step === 4 && (
        <>
          <View style={st.doneIcon}>
            <Icon name="checkmark" size={46} color={colors.white} />
          </View>
          <Card style={{ alignItems: "center", marginTop: space.xl }}>
            <T v="small">Your HealthSathi ID</T>
            <Text style={st.healthId} selectable>{healthId}</Text>
            <T v="small" style={{ textAlign: "center", marginTop: space.sm }}>Show its QR code at any hospital. Doctors can request access, and you decide what they see.</T>
          </Card>
          <Button label="Go to Home" iconRight="arrow-forward" style={{ marginTop: space.xl }} onPress={finish} />
        </>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  wTop: { alignItems: "center", paddingTop: space.xxl, paddingHorizontal: space.xxl },
  wordmark: { fontSize: 42, fontWeight: "800", color: colors.brandNavy, letterSpacing: -1, marginTop: space.md },
  wTagline: { fontSize: 17, fontWeight: "500", color: "#3A4E6B", marginTop: 2 },
  wDivider: { flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.md, width: "88%" },
  wRule: { flex: 1, height: 1, backgroundColor: "#C9D6E4" },
  wSub: { fontSize: 15, lineHeight: 21, color: "#4A5B73", textAlign: "center", marginTop: space.sm, maxWidth: 255 },
  wHero: { flex: 1, minHeight: 220, marginTop: space.md },
  wPhoto: { position: "absolute", left: 0, bottom: 0 },
  wFeatures: { position: "absolute", right: space.md, top: space.sm, bottom: space.xxxl, justifyContent: "space-between", alignItems: "flex-end" },
  wCard: { flexDirection: "row", alignItems: "center", gap: space.sm, backgroundColor: "rgba(255,255,255,0.94)", borderRadius: 18, paddingVertical: 10, paddingHorizontal: space.md, minWidth: 112 },
  wCardText: { fontSize: 12.5, lineHeight: 16, color: "#22385A", fontWeight: "500" },
  wFooter: { paddingHorizontal: space.xxl, paddingBottom: space.lg, gap: space.lg },
  wCta: { height: 56, borderRadius: radius.pill, backgroundColor: colors.brandNavy, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.md, ...shadow },
  wCtaText: { color: colors.white, fontSize: 19, fontWeight: "600" },
  wLink: { color: "#1F5FB0", fontSize: 15, fontWeight: "500", textDecorationLine: "underline" },
  art: { height: 240, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceAlt, borderRadius: radius.lg, padding: space.xl },
  vCard: { width: "100%", borderRadius: radius.lg, padding: space.xl },
  vTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm, backgroundColor: "rgba(255,255,255,0.12)" },
  vRow: { flexDirection: "row", alignItems: "center", gap: space.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md, width: "100%" },
  vIcon: { width: 34, height: 34, borderRadius: radius.sm, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  vBtn: { flex: 1, height: 36, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.borderStrong },
  otpRow: { flexDirection: "row", gap: space.sm, marginTop: space.xxl, justifyContent: "center" },
  otpBox: { flex: 1, maxWidth: 54, height: 62, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  otpActive: { borderColor: colors.accent, borderWidth: 2 },
  otpDigit: { fontSize: 26, fontWeight: "600", color: colors.ink },
  loginHero: { alignItems: "center", paddingTop: space.xxl, paddingBottom: space.xl, marginHorizontal: -space.xl },
  skyline: { position: "absolute", right: 0, top: 0, width: 132, height: 290, opacity: 0.95 },
  h1: { fontSize: 31, lineHeight: 37, fontWeight: "800", color: colors.ink, letterSpacing: -0.6 },
  lead: { fontSize: 17, lineHeight: 24, color: colors.inkSoft, marginTop: space.sm },
  google: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.md, height: 56, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface },
  googleText: { fontSize: 17, fontWeight: "600", color: colors.ink },
  linkLine: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap", marginTop: space.xl },
  linkText: { color: colors.accent, fontWeight: "700", fontSize: 16 },
  inlineLink: { color: colors.accent, fontWeight: "600" },
  trust: { alignItems: "center", marginTop: space.xxl, paddingVertical: space.lg, borderRadius: radius.lg, backgroundColor: "#EAF2FC" },
  trustTitle: { fontSize: 15, fontWeight: "600", color: colors.ink },
  target: { fontSize: 20, fontWeight: "800", color: colors.ink, flexShrink: 1 },
  artBox: { width: 140, height: 160, alignItems: "center", justifyContent: "center" },
  artCircle: { position: "absolute", width: 140, height: 140, borderRadius: 70, backgroundColor: "#E3EEFB" },
  artPhone: { width: 78, height: 136, borderRadius: 18, borderWidth: 5, borderColor: colors.accent, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", gap: 5 },
  artLine: { height: 5, borderRadius: 3, backgroundColor: "#D6E4F7" },
  artBubble: { position: "absolute", right: 0, bottom: 34, backgroundColor: colors.white, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, alignItems: "center", ...shadow },
  stepper: { flexDirection: "row", marginTop: space.sm },
  stepLine: { position: "absolute", top: 21, left: "-50%", height: 2, backgroundColor: colors.border },
  stepDot: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#C8D2E0", alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: colors.white },
  stepNum: { color: colors.white, fontWeight: "700", fontSize: 17 },
  stepLabel: { fontSize: 13, color: colors.faint, marginTop: 6 },
  photoCard: { flexDirection: "row", alignItems: "center", gap: space.lg, padding: space.lg, borderRadius: radius.lg, backgroundColor: "#EAF2FC", borderWidth: 1, borderColor: "#D3E3F8", marginBottom: space.md },
  photoCircle: { width: 84, height: 84, borderRadius: 42, backgroundColor: "#CFE0F7", alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: colors.white },
  camBadge: { position: "absolute", right: -2, bottom: -2, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.white },
  doneIcon: { alignSelf: "center", width: 96, height: 96, borderRadius: 48, backgroundColor: colors.success, alignItems: "center", justifyContent: "center" },
  healthId: { fontSize: 24, fontWeight: "800", color: colors.primary, letterSpacing: 1, marginTop: 6 },
  hiddenInput: { position: "absolute", opacity: 0, height: 1, width: 1 },
});
