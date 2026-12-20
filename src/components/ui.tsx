import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ComponentProps, ReactNode, useId, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { useApp } from "@/src/store";
import { colors, radius, shadow, space, type } from "@/src/theme";
import { initials } from "@/src/utils";

export type IconName = ComponentProps<typeof Ionicons>["name"];
export type Tone = "neutral" | "primary" | "success" | "warning" | "danger" | "info" | "teal";

export const toneColors: Record<Tone, { fg: string; bg: string }> = {
  neutral: { fg: colors.inkSoft, bg: colors.surfaceAlt },
  primary: { fg: colors.primary, bg: colors.primarySoft },
  success: { fg: colors.success, bg: colors.successSoft },
  warning: { fg: colors.warning, bg: colors.warningSoft },
  danger: { fg: colors.danger, bg: colors.dangerSoft },
  info: { fg: colors.info, bg: colors.infoSoft },
  teal: { fg: colors.teal, bg: colors.tealSoft },
};

export function T({ v = "body", style, children, ...rest }: { v?: keyof typeof type; style?: StyleProp<TextStyle>; children: ReactNode } & ComponentProps<typeof Text>) {
  return (
    <Text style={[type[v], style]} {...rest}>
      {children}
    </Text>
  );
}

export function Icon({ name, size = 20, color = colors.ink }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

// SVG defs ids are document-global on web; hidden stacked screens would otherwise shadow them.
const useSvgId = () => {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (name: string) => `${name}${base}`;
};

export function Logo({ size = 40 }: { size?: number }) {
  const u = useSvgId();
  return (
    <Svg width={size} height={size * 0.84} viewBox="0 0 120 100" accessibilityLabel="HealthSathi">
      <Defs>
        <LinearGradient id={u("lgBlue")} x1="0" y1="0" x2="0.6" y2="1">
          <Stop offset="0" stopColor="#2A6FE0" />
          <Stop offset="1" stopColor="#0B3C8C" />
        </LinearGradient>
        <LinearGradient id={u("lgTeal")} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2CC3C0" />
          <Stop offset="1" stopColor="#128F9C" />
        </LinearGradient>
        <ClipPath id={u("lgHeart")}>
          <Path d="M60 98C30 77 3 58 3 31 3 13 17 1 34 1c12 0 21 7 26 16C65 8 74 1 86 1c17 0 31 12 31 30 0 27-27 46-57 67z" />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${u("lgHeart")})`}>
        <Rect x="0" y="0" width="120" height="100" fill={`url(#${u("lgBlue")})`} />
        <Path d="M50 100C58 70 66 38 84 0H130V100z" fill={`url(#${u("lgTeal")})`} />
        <Path d="M47 100C55 70 63 38 81 0" stroke={colors.white} strokeWidth={5} fill="none" />
      </G>
      <Rect x="24" y="25" width="12" height="32" rx="2.5" fill={colors.white} />
      <Rect x="14" y="35" width="32" height="12" rx="2.5" fill={colors.white} />
      <Circle cx="95" cy="22" r="9" fill={colors.white} />
      <Path d="M64 78C70 60 78 46 92 39" stroke={colors.white} strokeWidth={8} strokeLinecap="round" fill="none" />
      <Path d="M86 42L111 27" stroke={colors.white} strokeWidth={6.5} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function LogoLockup({ size = "sm", stacked }: { size?: "sm" | "lg"; stacked?: boolean }) {
  const lg = size === "lg";
  return (
    <View style={{ flexDirection: stacked ? "column" : "row", alignItems: "center", gap: stacked ? 6 : 8 }} accessible accessibilityRole="header" accessibilityLabel="HealthSathi. One Patient. One Medical History.">
      <Logo size={lg ? 112 : 46} />
      <View style={{ alignItems: stacked ? "center" : "flex-start" }}>
        <Text style={[s.word, lg && { fontSize: 44, letterSpacing: -1.2 }]}>
          Health<Text style={{ color: colors.brandTeal }}>Sathi</Text>
        </Text>
        <Text style={[s.tagline, lg && { fontSize: 15, marginTop: 2 }]}>One Patient. One Medical History.</Text>
      </View>
    </View>
  );
}

export function IconButton({ name, label, onPress, badge, size = 44 }: { name: IconName; label: string; onPress: () => void; badge?: number; size?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={({ pressed }) => [s.iconBtn, { width: size, height: size, borderRadius: size / 2 }, pressed && { opacity: 0.7 }]}>
      <Icon name={name} size={size * 0.5} color={colors.ink} />
      {!!badge && (
        <View style={s.badgeDot}>
          <Text style={s.badgeText}>{badge > 9 ? "9+" : badge}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Header({
  title,
  subtitle,
  back = true,
  right,
  bell = true,
  icon,
  onBack,
}: {
  onBack?: () => void;
  title?: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
  bell?: boolean;
  icon?: IconName;
  large?: boolean;
}) {
  const { state } = useApp();
  const unread = state.notifications.filter((n) => !n.read).length;
  const showBell = bell && state.session === "ready";
  return (
    <View>
      <View style={s.topBar}>
        {back && <IconButton name="arrow-back" label="Go back" onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/home")))} />}
        <View style={[{ flex: 1 }, back && { alignItems: "center" }]}>
          <LogoLockup />
        </View>
        {showBell ? (
          <IconButton name="notifications-outline" label={`Notifications, ${unread} unread`} badge={unread} onPress={() => router.push("/notifications")} />
        ) : (
          back && <View style={{ width: 44 }} />
        )}
      </View>
      {!!(title || subtitle || right) && (
        <View style={s.titleRow}>
          {icon && (
            <View style={{ paddingTop: 4 }}>
              <Icon name={icon} size={30} color={colors.accent} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            {!!title && (
              <T v="title" accessibilityRole="header">
                {title}
              </T>
            )}
            {!!subtitle && <T style={{ marginTop: 2, color: colors.muted }}>{subtitle}</T>}
          </View>
          {right}
        </View>
      )}
    </View>
  );
}

export function Backdrop({ wave = true }: { wave?: boolean }) {
  const u = useSvgId();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg style={{ position: "absolute", top: 0, right: 0 }} width={260} height={220} viewBox="0 0 260 220">
        <Defs>
          <LinearGradient id={u("bdTop")} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#EAF2FC" stopOpacity="0.2" />
            <Stop offset="1" stopColor="#D9E8FA" stopOpacity="0.9" />
          </LinearGradient>
        </Defs>
        <Path d="M90 0C70 70 140 120 200 150C230 165 260 190 260 220V0z" fill={`url(#${u("bdTop")})`} />
      </Svg>
      {wave && (
        <Svg style={{ position: "absolute", bottom: 0, left: 0, right: 0 }} width="100%" height={110} viewBox="0 0 375 110" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={u("bdTeal")} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#3CC6C4" />
              <Stop offset="0.55" stopColor="#5BD0E0" />
              <Stop offset="1" stopColor="#BFE2FA" />
            </LinearGradient>
            <LinearGradient id={u("bdNavy")} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#174FA8" />
              <Stop offset="1" stopColor="#0B3C82" />
            </LinearGradient>
          </Defs>
          <Path d="M0 34C70 8 130 24 190 52C250 80 310 70 375 30V110H0z" fill={`url(#${u("bdTeal")})`} opacity={0.85} />
          <Path d="M0 82C90 96 170 96 240 76C300 58 340 44 375 46V110H0z" fill={`url(#${u("bdNavy")})`} />
        </Svg>
      )}
    </View>
  );
}

export function Screen({
  children,
  header,
  footer,
  scroll = true,
  padded = true,
  wave = true,
  overlay,
}: {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  wave?: boolean;
  overlay?: ReactNode;
}) {
  const bottom = wave && !footer ? 110 : space.xxxl;
  const body = scroll ? (
    <ScrollView contentContainerStyle={[padded && s.pad, { paddingBottom: bottom }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, padded && s.pad]}>{children}</View>
  );
  return (
    <SafeAreaView style={s.screen} edges={["top", "left", "right"]}>
      <Backdrop wave={wave} />
      {header}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        {body}
        {footer && (
          <SafeAreaView edges={["bottom"]} style={[s.footer, wave && { paddingBottom: 72 }]}>
            {footer}
          </SafeAreaView>
        )}
      </KeyboardAvoidingView>
      {overlay}
    </SafeAreaView>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "soft";
export function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  iconRight,
  loading,
  disabled,
  style,
  small,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const fg = variant === "primary" || variant === "danger" ? colors.white : variant === "secondary" ? colors.ink : colors.primary;
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={({ pressed }) => [s.btn, small && s.btnSmall, s[`btn_${variant}`], off && { opacity: 0.5 }, pressed && { opacity: 0.85 }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Icon name={icon} size={small ? 17 : 21} color={fg} /> : null}
      <Text style={[s.btnText, small && { fontSize: 14 }, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
      {iconRight && !loading && <Icon name={iconRight} size={small ? 17 : 22} color={fg} />}
    </Pressable>
  );
}

export function OrDivider() {
  return (
    <View style={s.or} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={s.orLine} />
      <Text style={{ color: colors.muted, fontSize: 15 }}>or</Text>
      <View style={s.orLine} />
    </View>
  );
}

function Label({ text, required }: { text: string; required?: boolean }) {
  return (
    <Text style={s.label}>
      {text}
      {required && <Text style={{ color: colors.danger }}> *</Text>}
    </Text>
  );
}

function FieldMessage({ error, hint }: { error?: string; hint?: string }) {
  if (error) return <T v="small" style={{ color: colors.danger, marginTop: 6 }}>{error}</T>;
  if (hint) return <T v="caption" style={{ marginTop: 6 }}>{hint}</T>;
  return null;
}

export function Field({
  label,
  error,
  hint,
  prefix,
  icon,
  boxed,
  right,
  required,
  style,
  ...input
}: TextInputProps & { label: string; error?: string; hint?: string; prefix?: string; icon?: IconName; boxed?: boolean; right?: ReactNode; required?: boolean }) {
  const [focus, setFocus] = useState(false);
  const textInput = (
    <TextInput
      {...input}
      accessibilityLabel={label}
      placeholderTextColor={colors.faint}
      onFocus={(e) => {
        setFocus(true);
        input.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocus(false);
        input.onBlur?.(e);
      }}
      style={[s.inputText, boxed && { paddingVertical: 2, fontSize: 16 }, input.multiline && { minHeight: 72, textAlignVertical: "top" }]}
    />
  );
  const border = [focus && { borderColor: colors.accent }, !!error && { borderColor: colors.danger }];
  if (boxed)
    return (
      <View style={[{ marginBottom: space.md }, style as ViewStyle]}>
        <View style={[s.boxed, ...border]}>
          {icon && (
            <View style={s.boxIcon}>
              <Icon name={icon} size={24} color={colors.primary} />
            </View>
          )}
          <View style={{ flex: 1, paddingVertical: 10, paddingHorizontal: space.lg }}>
            <Label text={label} required={required} />
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {!!prefix && <T style={{ color: colors.muted, marginRight: 6, fontSize: 16 }}>{prefix}</T>}
              {textInput}
            </View>
          </View>
          {right && <View style={{ paddingRight: space.lg }}>{right}</View>}
        </View>
        <FieldMessage error={error} hint={hint} />
      </View>
    );
  return (
    <View style={[{ marginBottom: space.lg }, style as ViewStyle]}>
      <Text style={[s.label, { fontSize: 15, marginBottom: 8 }]}>
        {label}
        {required && <Text style={{ color: colors.danger }}> *</Text>}
      </Text>
      <View style={[s.input, ...border]}>
        {icon && (
          <View style={{ marginRight: space.md }}>
            <Icon name={icon} size={22} color={colors.inkSoft} />
          </View>
        )}
        {!!prefix && <T style={{ color: colors.muted, marginRight: 8 }}>{prefix}</T>}
        {textInput}
        {right}
      </View>
      <FieldMessage error={error} hint={hint} />
    </View>
  );
}

export function Sheet({ visible, onClose, title, children, footer }: { visible: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.sheetBackdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
      <SafeAreaView edges={["bottom"]} style={s.sheet}>
        <View style={s.sheetHandle} />
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: space.md }}>
          <T v="h2" style={{ flex: 1 }}>{title}</T>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10}>
            <Icon name="close" size={24} color={colors.muted} />
          </Pressable>
        </View>
        <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer}
      </SafeAreaView>
    </Modal>
  );
}

export type Option<V extends string> = { value: V; label: string; icon?: IconName };

export function Select<V extends string>({
  label,
  icon,
  value,
  options,
  onChange,
  placeholder = "Select",
  required,
  error,
  compact,
}: {
  label: string;
  icon?: IconName;
  value: V | "";
  options: Option<V>[];
  onChange: (v: V) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  const sheet = (
    <Sheet visible={open} onClose={() => setOpen(false)} title={label}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              onChange(o.value);
              setOpen(false);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[s.option, i < options.length - 1 && s.rowBorder]}
          >
            {o.icon && <Icon name={o.icon} size={20} color={colors.primary} />}
            <Text style={[s.optionText, on && { color: colors.primary, fontWeight: "700" }]}>{o.label}</Text>
            {on && <Icon name="checkmark" size={20} color={colors.primary} />}
          </Pressable>
        );
      })}
    </Sheet>
  );
  if (compact)
    return (
      <>
        <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${label}: ${current?.label ?? placeholder}`} style={s.dropPill}>
          {icon && <Icon name={icon} size={18} color={colors.primary} />}
          <Text style={s.dropText} numberOfLines={1}>{current?.label ?? placeholder}</Text>
          <Icon name="chevron-down" size={16} color={colors.ink} />
        </Pressable>
        {sheet}
      </>
    );
  return (
    <View style={{ marginBottom: space.md }}>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${label}: ${current?.label ?? "not selected"}`} style={[s.boxed, !!error && { borderColor: colors.danger }]}>
        {icon && (
          <View style={s.boxIcon}>
            <Icon name={icon} size={24} color={colors.primary} />
          </View>
        )}
        <View style={{ flex: 1, paddingVertical: 10, paddingHorizontal: space.lg }}>
          <Label text={label} required={required} />
          <Text style={[s.selectValue, !current && { color: colors.faint }]} numberOfLines={1}>{current?.label ?? placeholder}</Text>
        </View>
        <View style={{ paddingRight: space.lg }}>
          <Icon name="chevron-down" size={22} color={colors.ink} />
        </View>
      </Pressable>
      <FieldMessage error={error} />
      {sheet}
    </View>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad2 = (n: number) => String(n).padStart(2, "0");
export const fmtDay = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${pad2(d)} ${MONTHS[m - 1]} ${y}`;
};

function Wheel({ items, value, onChange, label }: { items: { v: number; t: string }[]; value: number; onChange: (v: number) => void; label: string }) {
  return (
    <ScrollView style={{ flex: 1, height: 220 }} showsVerticalScrollIndicator={false} accessibilityLabel={label}>
      {items.map((it) => {
        const on = it.v === value;
        return (
          <Pressable key={it.v} onPress={() => onChange(it.v)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={[s.wheelItem, on && { backgroundColor: colors.primarySoft }]}>
            <Text style={[s.optionText, { textAlign: "center" }, on && { color: colors.primary, fontWeight: "700" }]}>{it.t}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function DateSelect({
  label,
  icon = "calendar-outline",
  value,
  onChange,
  required,
  error,
  fallback = "2000-01-01",
  placeholder = "Select date",
}: {
  label: string;
  icon?: IconName;
  value: string;
  onChange: (iso: string) => void;
  required?: boolean;
  error?: string;
  fallback?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value || fallback);
  const [y, m, d] = draft.split("-").map(Number);
  const [thisYear] = useState(() => new Date().getFullYear());
  const days = new Date(y, m, 0).getDate();
  const set = (ny: number, nm: number, nd: number) => setDraft(`${ny}-${pad2(nm)}-${pad2(Math.min(nd, new Date(ny, nm, 0).getDate()))}`);
  const show = () => {
    setDraft(value || fallback);
    setOpen(true);
  };
  return (
    <View style={{ marginBottom: space.md }}>
      <Pressable onPress={show} accessibilityRole="button" accessibilityLabel={`${label}: ${value ? fmtDay(value) : "not selected"}`} style={[s.boxed, !!error && { borderColor: colors.danger }]}>
        <View style={s.boxIcon}>
          <Icon name={icon} size={24} color={colors.primary} />
        </View>
        <View style={{ flex: 1, paddingVertical: 10, paddingHorizontal: space.lg }}>
          <Label text={label} required={required} />
          <Text style={[s.selectValue, !value && { color: colors.faint }]}>{value ? fmtDay(value) : placeholder}</Text>
        </View>
        <View style={{ paddingRight: space.lg }}>
          <Icon name="chevron-down" size={22} color={colors.ink} />
        </View>
      </Pressable>
      <FieldMessage error={error} />
      <Sheet
        visible={open}
        onClose={() => setOpen(false)}
        title={label}
        footer={
          <Button
            label="Done"
            style={{ marginTop: space.lg }}
            onPress={() => {
              onChange(draft);
              setOpen(false);
            }}
          />
        }
      >
        <View style={{ flexDirection: "row", gap: space.sm }}>
          <Wheel label="Day" value={d} onChange={(v) => set(y, m, v)} items={Array.from({ length: days }, (_, i) => ({ v: i + 1, t: pad2(i + 1) }))} />
          <Wheel label="Month" value={m} onChange={(v) => set(y, v, d)} items={MONTHS.map((t, i) => ({ v: i + 1, t }))} />
          <Wheel label="Year" value={y} onChange={(v) => set(v, m, d)} items={Array.from({ length: 110 }, (_, i) => ({ v: thisYear - i, t: String(thisYear - i) }))} />
        </View>
      </Sheet>
    </View>
  );
}

export function Card({ children, style, onPress, label }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  if (!onPress) return <View style={[s.card, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [s.card, pressed && { backgroundColor: colors.surfaceAlt }, style]}>
      {children}
    </Pressable>
  );
}

export function Row({
  icon,
  iconTone = "primary",
  title,
  subtitle,
  right,
  onPress,
  chevron = !!onPress,
  last,
  leading,
  danger,
}: {
  icon?: IconName;
  iconTone?: Tone;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  last?: boolean;
  leading?: ReactNode;
  danger?: boolean;
}) {
  const content = (
    <>
      {leading ??
        (icon && (
          <View style={[s.rowIcon, { backgroundColor: toneColors[iconTone].bg }]}>
            <Icon name={icon} size={20} color={toneColors[iconTone].fg} />
          </View>
        ))}
      <View style={{ flex: 1 }}>
        <T v="h3" numberOfLines={2} style={danger && { color: colors.danger }}>{title}</T>
        {!!subtitle && <T v="small" numberOfLines={2} style={{ marginTop: 2 }}>{subtitle}</T>}
      </View>
      {right}
      {chevron && <Icon name="chevron-forward" size={20} color={danger ? colors.danger : colors.ink} />}
    </>
  );
  const style = [s.row, !last && s.rowBorder];
  if (!onPress) return <View style={style}>{content}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => [style, pressed && { opacity: 0.6 }]}>
      {content}
    </Pressable>
  );
}

export function Pill({ label, tone = "neutral", icon, big }: { label: string; tone?: Tone; icon?: IconName; big?: boolean }) {
  const c = toneColors[tone];
  return (
    <View style={[s.pill, big && { paddingHorizontal: 12, paddingVertical: 6 }, { backgroundColor: c.bg }]}>
      {icon && <Icon name={icon} size={big ? 18 : 13} color={c.fg} />}
      <Text style={[s.pillText, big && { fontSize: 15 }, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

export function Chips<V extends string>({ options, value, onChange, label }: { options: Option<V>[]; value: V; onChange: (v: V) => void; label: string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingRight: space.lg }} accessibilityLabel={label}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.label}
            style={[s.chip, o.icon && { paddingHorizontal: 14 }, on && s.chipOn]}
          >
            {o.icon && <Icon name={o.icon} size={19} color={on ? colors.white : colors.primary} />}
            <Text style={[s.chipText, on && { color: colors.white }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function Segmented<V extends string>({ options, value, onChange }: { options: Option<V>[]; value: V; onChange: (v: V) => void }) {
  return (
    <View style={s.seg} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[s.segItem, on && s.segOn]}>
            {o.icon && <Icon name={o.icon} size={20} color={on ? colors.white : colors.ink} />}
            <Text style={[s.segText, { color: on ? colors.white : colors.ink }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Section({ title, action, onAction, children, style }: { title: string; action?: string; onAction?: () => void; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ marginTop: space.xxl }, style]}>
      <View style={s.sectionHead}>
        <T v="h2" style={{ flex: 1 }}>{title}</T>
        {!!action && onAction && (
          <Pressable onPress={onAction} accessibilityRole="button" accessibilityLabel={`${action}: ${title}`} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Text style={s.link}>{action}</Text>
            <Icon name="arrow-forward" size={18} color={colors.accent} />
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

export function Empty({ icon, title, body, action, onAction }: { icon: IconName; title: string; body: string; action?: string; onAction?: () => void }) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}>
        <Icon name={icon} size={26} color={colors.primary} />
      </View>
      <T v="h3" style={{ textAlign: "center" }}>{title}</T>
      <T v="small" style={{ textAlign: "center", marginTop: 4, maxWidth: 280 }}>{body}</T>
      {!!action && onAction && <Button label={action} onPress={onAction} variant="soft" small style={{ marginTop: space.lg }} />}
    </View>
  );
}

export function ErrorView({ title = "Something went wrong", body, onRetry }: { title?: string; body: string; onRetry?: () => void }) {
  return (
    <View style={s.empty}>
      <View style={[s.emptyIcon, { backgroundColor: colors.dangerSoft }]}>
        <Icon name="alert-circle-outline" size={26} color={colors.danger} />
      </View>
      <T v="h3" style={{ textAlign: "center" }}>{title}</T>
      <T v="small" style={{ textAlign: "center", marginTop: 4, maxWidth: 280 }}>{body}</T>
      {onRetry && <Button label="Try again" onPress={onRetry} variant="secondary" small style={{ marginTop: space.lg }} />}
    </View>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <View style={s.empty} accessibilityLabel={label} accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.primary} />
      <T v="small" style={{ marginTop: space.md }}>{label}</T>
    </View>
  );
}

export function Banner({
  tone = "info",
  icon = "information-circle",
  title,
  body,
  style,
  onPress,
  divider,
}: {
  tone?: Tone;
  icon?: IconName;
  title?: string;
  body: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  divider?: boolean;
}) {
  const c = toneColors[tone];
  const blue = tone === "info" || tone === "primary";
  const content = (
    <>
      <Icon name={icon} size={divider ? 32 : 24} color={blue ? colors.accent : c.fg} />
      {divider && <View style={s.bannerDivider} />}
      <View style={{ flex: 1 }}>
        {!!title && <Text style={s.bannerTitle}>{title}</Text>}
        <Text style={s.bannerBody}>{body}</Text>
      </View>
      {onPress && <Icon name="chevron-forward" size={20} color={colors.ink} />}
    </>
  );
  const box = [s.banner, { backgroundColor: c.bg, borderColor: blue ? "#D3E3F8" : c.bg }, style];
  if (!onPress)
    return (
      <View style={box} accessibilityRole="summary">
        {content}
      </View>
    );
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title ?? body} style={({ pressed }) => [box, pressed && { opacity: 0.8 }]}>
      {content}
    </Pressable>
  );
}

const AVATAR_COLORS = ["#1E6FD9", "#E0559A", "#8B5CF6", "#16A36B", "#F08A24", "#0FA3B1"];
export const avatarColor = (name: string) => AVATAR_COLORS[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];

export function Avatar({ name, size = 40, tone, uri, solid }: { name: string; size?: number; tone?: Tone; uri?: string; solid?: boolean }) {
  if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} accessibilityIgnoresInvertColors />;
  const c = tone ? toneColors[tone] : { fg: solid ? colors.white : avatarColor(name), bg: solid ? avatarColor(name) : colors.primarySoft };
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.bg, alignItems: "center", justifyContent: "center" }} accessibilityElementsHidden>
      <Text style={{ color: c.fg, fontWeight: "700", fontSize: size * 0.36 }}>{initials(name)}</Text>
    </View>
  );
}

export function Toggle({ label, body, value, onChange, last }: { label: string; body?: string; value: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  return (
    <View style={[s.row, !last && s.rowBorder]}>
      <View style={{ flex: 1 }}>
        <T v="h3">{label}</T>
        {!!body && <T v="small" style={{ marginTop: 2 }}>{body}</T>}
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label} trackColor={{ true: colors.primary, false: colors.borderStrong }} thumbColor={colors.white} />
    </View>
  );
}

export function Check({ label, body, value, onChange, children }: { label: string; body?: string; value: boolean; onChange: (v: boolean) => void; children?: ReactNode }) {
  return (
    <Pressable onPress={() => onChange(!value)} accessibilityRole="checkbox" accessibilityState={{ checked: value }} accessibilityLabel={label} style={s.check}>
      <View style={[s.checkBox, value && { backgroundColor: colors.primary, borderColor: colors.primary }]}>{value && <Icon name="checkmark" size={16} color={colors.white} />}</View>
      <View style={{ flex: 1 }}>
        {children ?? <T style={{ color: colors.ink }}>{label}</T>}
        {!!body && <T v="small">{body}</T>}
      </View>
    </Pressable>
  );
}

export function Progress({ value }: { value: number }) {
  return (
    <View style={s.progress} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: value }}>
      <View style={[s.progressFill, { width: `${value}%` }]} />
    </View>
  );
}

export function Divider() {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: space.lg }} />;
}

export function KeyValue({ k, v, last }: { k: string; v: string; last?: boolean }) {
  return (
    <View style={[s.kv, !last && s.rowBorder]}>
      <T v="small">{k}</T>
      <T style={{ color: colors.ink, flexShrink: 1, textAlign: "right" }}>{v}</T>
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  pad: { paddingHorizontal: space.xl },
  footer: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.md },
  topBar: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.md },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: space.md, paddingHorizontal: space.xl, paddingBottom: space.lg },
  word: { fontSize: 23, fontWeight: "800", color: colors.brandNavy, letterSpacing: -0.6 },
  tagline: { fontSize: 9.5, fontWeight: "500", color: colors.brandNavy, marginTop: -1 },
  btn: { flexDirection: "row", gap: 10, alignItems: "center", justifyContent: "center", height: 54, borderRadius: radius.pill, paddingHorizontal: space.xl },
  btnSmall: { height: 40, paddingHorizontal: space.lg, gap: 6 },
  btn_primary: { backgroundColor: colors.primary, ...shadow },
  btn_secondary: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.borderStrong },
  btn_ghost: { backgroundColor: "transparent" },
  btn_danger: { backgroundColor: colors.danger },
  btn_soft: { backgroundColor: "#E3EDFB", borderWidth: 1, borderColor: "#D0E0F6" },
  btnText: { fontSize: 17, fontWeight: "600" },
  iconBtn: { alignItems: "center", justifyContent: "center", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, ...shadow },
  badgeDot: { position: "absolute", top: -3, right: -3, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.danger, alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2, borderColor: colors.white },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: "700" },
  or: { flexDirection: "row", alignItems: "center", gap: space.lg, marginVertical: space.xl },
  orLine: { flex: 1, height: 1, backgroundColor: colors.border },
  label: { fontSize: 14, fontWeight: "600", color: colors.ink, marginBottom: 2 },
  input: { flexDirection: "row", alignItems: "center", minHeight: 56, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: "#F8FAFE", paddingHorizontal: space.lg },
  inputText: { flex: 1, fontSize: 17, color: colors.ink, paddingVertical: 14, outlineWidth: 0 },
  boxed: { flexDirection: "row", alignItems: "center", minHeight: 64, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface, overflow: "hidden" },
  boxIcon: { width: 58, alignSelf: "stretch", alignItems: "center", justifyContent: "center", backgroundColor: "#F6F9FE", borderRightWidth: 1, borderRightColor: colors.border },
  selectValue: { fontSize: 16, color: colors.ink, marginTop: 2 },
  sheetBackdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: space.xl, paddingBottom: space.lg },
  sheetHandle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong, marginVertical: space.md },
  option: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: 15 },
  optionText: { flex: 1, fontSize: 16, color: colors.ink },
  wheelItem: { paddingVertical: 10, borderRadius: radius.sm },
  dropPill: { flexDirection: "row", alignItems: "center", gap: 6, height: 44, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  dropText: { fontSize: 14, fontWeight: "500", color: colors.ink, maxWidth: 110 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space.lg, ...shadow },
  row: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: 14 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  pill: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  pillText: { fontSize: 12.5, fontWeight: "600" },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 18, height: 42, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: "#EEF4FC" },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: "600", color: colors.ink },
  seg: { flexDirection: "row", borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  segItem: { flex: 1, flexDirection: "row", gap: 10, height: 56, alignItems: "center", justifyContent: "center", borderRadius: radius.pill },
  segOn: { backgroundColor: colors.primary, ...shadow },
  segText: { fontSize: 16, fontWeight: "600" },
  sectionHead: { flexDirection: "row", alignItems: "center", marginBottom: space.md },
  link: { color: colors.accent, fontWeight: "600", fontSize: 15 },
  empty: { alignItems: "center", paddingVertical: 40, paddingHorizontal: space.xl },
  emptyIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center", marginBottom: space.md },
  banner: { flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1 },
  bannerDivider: { width: 1, alignSelf: "stretch", backgroundColor: "#9DB8DE", marginHorizontal: 4 },
  bannerTitle: { fontSize: 15, fontWeight: "700", color: colors.ink, marginBottom: 2 },
  bannerBody: { fontSize: 13.5, lineHeight: 19, color: colors.inkSoft },
  check: { flexDirection: "row", gap: space.md, alignItems: "center", paddingVertical: space.sm },
  checkBox: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: colors.borderStrong, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface },
  progress: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt, overflow: "hidden" },
  progressFill: { height: 6, backgroundColor: colors.primary },
  kv: { flexDirection: "row", justifyContent: "space-between", gap: space.lg, paddingVertical: 12 },
});
