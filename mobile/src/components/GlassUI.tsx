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
import { getAvatarGradient, getInitials } from '../theme/tokens';

export function CoastalCanvas({ children }: { children: React.ReactNode }) {
  const { palette } = useTheme();
  return (
    <View style={styles.canvasRoot}>
      <LinearGradient
        colors={palette.canvasGradient}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Ambient Coastal Glass Light Orbs */}
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          { width: 290, height: 290, top: -90, right: -100, backgroundColor: palette.orbSky },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          { width: 260, height: 260, top: 240, left: -140, backgroundColor: palette.orbLilac },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          { width: 240, height: 240, bottom: -70, right: -80, backgroundColor: palette.orbPeach },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          { width: 210, height: 210, top: 110, right: -120, backgroundColor: palette.orbCobalt },
        ]}
      />
      {children}
    </View>
  );
}

export function GlassCard({
  children,
  style,
  strong = false,
  intensity = 34,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  strong?: boolean;
  intensity?: number;
}) {
  const { palette, isDark } = useTheme();
  const webGlass =
    Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(24px) saturate(170%)', WebkitBackdropFilter: 'blur(24px) saturate(170%)' } as any)
      : null;

  return (
    <View
      style={[
        styles.glassOuter,
        {
          borderColor: palette.glassBorder,
          backgroundColor: strong ? palette.glassStrongBg : palette.glassBg,
          shadowColor: isDark ? '#000000' : '#1F388C',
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
      <View style={styles.glassInner}>{children}</View>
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
      colors={['#4E78FF', '#2F5BFF', '#7A6BFF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.heroCard, style]}
    >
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
  const { palette } = useTheme();

  if (variant === 'glass' || variant === 'decline') {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.btnBase,
          {
            backgroundColor: palette.glassStrongBg,
            borderWidth: 1,
            borderColor: variant === 'decline' ? 'rgba(229, 72, 77, 0.35)' : palette.glassBorder,
            opacity: disabled ? 0.5 : pressed ? 0.86 : 1,
          },
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'decline' ? '#E5484D' : palette.ink} />
        ) : (
          <View style={styles.btnContent}>
            {icon && (
              <Ionicons
                name={icon}
                size={18}
                color={variant === 'decline' ? '#E5484D' : palette.ink}
              />
            )}
            <Text
              style={[
                styles.btnLabel,
                { color: variant === 'decline' ? '#E5484D' : palette.ink },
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
    variant === 'approve' ? ['#2FD39C', '#0E9F6E'] : ['#4E78FF', '#2F5BFF'];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [{ opacity: disabled ? 0.5 : pressed ? 0.9 : 1 }, style]}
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
            {icon && <Ionicons name={icon} size={18} color="#FFFFFF" />}
            <Text style={[styles.btnLabel, { color: '#FFFFFF' }]}>{label}</Text>
          </View>
        )}
      </LinearGradient>
    </Pressable>
  );
}

export function StatusPill({ status }: { status: AppointmentStatus }) {
  const { palette } = useTheme();
  const colors = palette.status[status];
  const label = status.charAt(0) + status.slice(1).toLowerCase();

  return (
    <View style={[styles.pill, { backgroundColor: colors.bg }]}>
      <View style={[styles.pillDot, { backgroundColor: colors.text }]} />
      <Text style={[styles.pillText, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

export function AvatarBadge({
  name,
  size = 44,
  round = false,
}: {
  name: string;
  size?: number;
  round?: boolean;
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
          borderRadius: round ? size / 2 : Math.round(size * 0.34),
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
          borderColor: focused ? palette.inputFocusBorder : palette.glassBorder,
        },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={19} color={focused ? palette.cobalt : palette.muted} />}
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
          <Ionicons name={rightIcon} size={19} color={palette.muted} />
        </Pressable>
      )}
    </View>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { palette } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: palette.ink }]}>{title}</Text>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={[styles.sectionAction, { color: palette.cobalt }]}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function IconGlassButton({
  icon,
  onPress,
  badgeCount = 0,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  badgeCount?: number;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconBtn,
        {
          backgroundColor: palette.glassStrongBg,
          borderColor: palette.glassBorder,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={palette.ink} />
      {badgeCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeCount > 9 ? '9+' : badgeCount}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  canvasRoot: {
    flex: 1,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    ...(Platform.OS === 'web' ? ({ filter: 'blur(52px)' } as any) : { opacity: 0.72 }),
  },
  glassOuter: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 22,
    elevation: 5,
  },
  glassInner: {
    padding: 16,
  },
  heroCard: {
    borderRadius: 28,
    padding: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.34)',
    shadowColor: '#2F5BFF',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.35,
    shadowRadius: 26,
    elevation: 8,
  },
  heroGlow: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    top: -75,
    right: -55,
  },
  btnBase: {
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  btnPrimaryShadow: {
    shadowColor: '#2F5BFF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 6,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btnLabel: {
    fontSize: 15.5,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 99,
    alignSelf: 'flex-start',
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  inputWrap: {
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 11,
  },
  inputField: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
  },
  inputMulti: {
    minHeight: 96,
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
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionAction: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#E5484D',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
