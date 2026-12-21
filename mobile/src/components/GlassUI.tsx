import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { AppointmentStatus } from '../api/types';
import { FONT, getAvatarGradient, getInitials } from '../theme/tokens';

export function CoastalCanvas({ children }: { children: React.ReactNode }) {
  const { palette } = useTheme();
  return (
    <View style={[styles.canvasRoot, { backgroundColor: palette.bg }]}>
      <LinearGradient
        colors={palette.bgGradient}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Restrained atmospheric light refraction (no loud pastel blobs) */}
      <View
        pointerEvents="none"
        style={[
          styles.atmosphere,
          { width: 340, height: 240, top: -110, right: -80, backgroundColor: palette.atmosphereTop },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.atmosphere,
          { width: 260, height: 220, top: 260, left: -140, backgroundColor: palette.atmosphereMid },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.atmosphere,
          { width: 260, height: 200, bottom: -90, right: -70, backgroundColor: palette.atmosphereBottom },
        ]}
      />
      {children}
    </View>
  );
}

export function GlassCard({
  children,
  style,
  innerStyle,
  strong = false,
  intensity = 36,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  strong?: boolean;
  intensity?: number;
}) {
  const { palette, isDark } = useTheme();
  const webGlass =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(26px) saturate(160%)',
          WebkitBackdropFilter: 'blur(26px) saturate(160%)',
          boxShadow: isDark
            ? '0 16px 36px -14px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.16)'
            : '0 8px 24px -10px rgba(15,23,54,0.09), 0 1px 2px rgba(15,23,54,0.04), inset 0 1px 0 rgba(255,255,255,0.95)',
        } as any)
      : null;

  return (
    <View
      style={[
        styles.glassOuter,
        {
          borderColor: palette.surfaceBorder,
          backgroundColor: strong ? palette.surfaceElevated : palette.surface,
          shadowColor: isDark ? '#000000' : '#0F1736',
        },
        webGlass,
        style,
      ]}
    >
      {Platform.OS !== 'web' && (
        <BlurView
          intensity={intensity}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={[styles.glassInner, innerStyle]}>{children}</View>
    </View>
  );
}

export function HeroGlassCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <LinearGradient
      colors={['#172A6E', '#1E46D8', '#14245C']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.heroCard, style]}
    >
      <View pointerEvents="none" style={styles.heroRim} />
      <View pointerEvents="none" style={styles.heroGlow} />
      {children}
    </LinearGradient>
  );
}

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'approve' | 'decline' | 'glass';
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette, isDark } = useTheme();

  if (variant === 'glass' || variant === 'decline') {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.btnBase,
          {
            backgroundColor: palette.surfaceElevated,
            borderWidth: 1,
            borderColor:
              variant === 'decline'
                ? isDark
                  ? 'rgba(248, 113, 113, 0.30)'
                  : 'rgba(200, 50, 56, 0.24)'
                : palette.surfaceBorder,
            opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          },
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'decline' ? palette.status.DECLINED.text : palette.ink} />
        ) : (
          <View style={styles.btnContent}>
            {icon && (
              <Ionicons
                name={icon}
                size={17}
                color={variant === 'decline' ? palette.status.DECLINED.text : palette.ink}
              />
            )}
            <Text
              style={[
                styles.btnLabel,
                { color: variant === 'decline' ? palette.status.DECLINED.text : palette.ink },
              ]}
            >
              {label}
            </Text>
          </View>
        )}
      </Pressable>
    );
  }

  const gradColors: [string, string] =
    variant === 'approve' ? ['#15A874', '#0D855B'] : ['#2B5CFF', '#1842D6'];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [{ opacity: disabled ? 0.45 : pressed ? 0.9 : 1 }, style]}
    >
      <LinearGradient
        colors={gradColors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.btnBase, styles.btnPrimaryShadow]}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <View style={styles.btnContent}>
            {icon && <Ionicons name={icon} size={17} color="#FFFFFF" />}
            <Text style={[styles.btnLabel, { color: '#FFFFFF' }]}>{label}</Text>
          </View>
        )}
      </LinearGradient>
    </Pressable>
  );
}

export function StatusPill({
  status,
  onDark = false,
}: {
  status: AppointmentStatus;
  onDark?: boolean;
}) {
  const { palette } = useTheme();
  const colors = palette.status[status];
  const label = status.charAt(0) + status.slice(1).toLowerCase();

  return (
    <View style={styles.statusInline}>
      <View
        style={[
          styles.statusDot,
          { backgroundColor: onDark ? '#6EE7B7' : colors.dot },
        ]}
      />
      <Text
        style={[
          styles.statusText,
          { color: onDark ? 'rgba(255,255,255,0.92)' : colors.text },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function AvatarBadge({
  name,
  size = 44,
  round = false,
  ring = false,
}: {
  name: string;
  size?: number;
  round?: boolean;
  ring?: boolean;
}) {
  const colors = getAvatarGradient(name);
  const initials = getInitials(name);
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: round ? size / 2 : Math.round(size * 0.30),
          borderWidth: ring ? 1.5 : 0,
          borderColor: ring ? 'rgba(255,255,255,0.45)' : 'transparent',
        },
      ]}
    >
      <Text style={[styles.avatarText, { fontSize: Math.round(size * 0.34) }]}>{initials}</Text>
    </LinearGradient>
  );
}

export function GlassInput({
  icon,
  rightIcon,
  onRightPress,
  style,
  ...props
}: TextInputProps & {
  icon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
}) {
  const { palette } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.inputWrap,
        {
          backgroundColor: palette.inputBg,
          borderColor: focused ? palette.inputFocusBorder : palette.surfaceBorder,
        },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={focused ? palette.accent : palette.muted} />}
      <TextInput
        placeholderTextColor={palette.muted}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        {...props}
        style={[styles.inputField, { color: palette.ink }, props.multiline && styles.inputMulti]}
      />
      {rightIcon && (
        <Pressable onPress={onRightPress} hitSlop={8}>
          <Ionicons name={rightIcon} size={18} color={palette.muted} />
        </Pressable>
      )}
    </View>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  rightText,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  rightText?: string;
  onAction?: () => void;
}) {
  const { palette } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: palette.ink }]}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={[styles.sectionAction, { color: palette.accent }]}>{actionLabel}</Text>
        </Pressable>
      ) : rightText ? (
        <Text style={[styles.sectionRight, { color: palette.muted }]}>{rightText}</Text>
      ) : null}
    </View>
  );
}

export function IconGlassButton({
  icon,
  onPress,
  badgeDot = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  badgeDot?: boolean;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconBtn,
        {
          backgroundColor: palette.surfaceElevated,
          borderColor: palette.surfaceBorder,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={19} color={palette.ink} />
      {badgeDot && <View style={styles.badgeDot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  canvasRoot: {
    flex: 1,
    overflow: 'hidden',
  },
  atmosphere: {
    position: 'absolute',
    borderRadius: 999,
    ...(Platform.OS === 'web' ? ({ filter: 'blur(72px)' } as any) : { opacity: 0.65 }),
  },
  glassOuter: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 4,
  },
  glassInner: {
    padding: 16,
  },
  heroCard: {
    borderRadius: 26,
    padding: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    shadowColor: '#12297A',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.34,
    shadowRadius: 28,
    elevation: 10,
  },
  heroRim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  heroGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(124, 176, 255, 0.22)',
    top: -95,
    right: -70,
  },
  btnBase: {
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  btnPrimaryShadow: {
    shadowColor: '#1E50FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.30,
    shadowRadius: 16,
    elevation: 6,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btnLabel: {
    fontFamily: FONT.sans,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  statusInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    fontWeight: '600',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONT.sans,
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  inputWrap: {
    minHeight: 50,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },
  inputField: {
    fontFamily: FONT.sans,
    flex: 1,
    fontSize: 15,
    paddingVertical: 11,
  },
  inputMulti: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 6,
    marginBottom: 2,
  },
  sectionTitle: {
    fontFamily: FONT.sans,
    fontSize: 15.5,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  sectionAction: {
    fontFamily: FONT.sans,
    fontSize: 13.5,
    fontWeight: '600',
  },
  sectionRight: {
    fontFamily: FONT.sans,
    fontSize: 13,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
});
