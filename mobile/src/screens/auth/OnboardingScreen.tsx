import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AvatarBadge, CoastalCanvas, GlassCard, HeroGlassCard, PrimaryButton } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';

export function OnboardingScreen({ navigation }: { navigation: any }) {
  const { palette } = useTheme();
  const { completeOnboarding } = useAuth();

  const goTo = (screen: 'Login' | 'Register') => {
    completeOnboarding();
    navigation.replace(screen);
  };

  return (
    <CoastalCanvas>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <View
              style={[
                styles.logoBox,
                { backgroundColor: palette.glassStrongBg, borderColor: palette.glassBorder },
              ]}
            >
              <Ionicons name="calendar-outline" size={18} color={palette.cobalt} />
            </View>
            <Text style={[styles.brandText, { color: palette.ink }]}>CampusBook</Text>
          </View>
          <Pressable onPress={() => goTo('Login')} hitSlop={10}>
            <Text style={[styles.skipText, { color: palette.muted }]}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.stage}>
          <GlassCard style={styles.floatingLecturerCard} strong>
            <View style={styles.row}>
              <AvatarBadge name="Dr. Kwame Mensah" size={44} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardName, { color: palette.ink }]}>Dr. Kwame Mensah</Text>
                <Text style={[styles.cardSub, { color: palette.muted }]}>
                  Computer Science · CS-312
                </Text>
              </View>
            </View>
            <View style={styles.slotPreviewRow}>
              <View style={[styles.slotChip, { backgroundColor: palette.glassBg, borderColor: palette.glassBorder }]}>
                <Text style={[styles.slotChipText, { color: palette.inkSecondary }]}>09:00</Text>
              </View>
              <View style={[styles.slotChip, { backgroundColor: palette.chipActiveBg, borderColor: palette.chipActiveBg }]}>
                <Text style={[styles.slotChipText, { color: palette.chipActiveText }]}>10:30</Text>
              </View>
              <View style={[styles.slotChip, { backgroundColor: palette.glassBg, borderColor: palette.glassBorder }]}>
                <Text style={[styles.slotChipText, { color: palette.inkSecondary }]}>11:00</Text>
              </View>
            </View>
          </GlassCard>

          <HeroGlassCard style={styles.floatingApprovedCard}>
            <Text style={styles.heroEyebrow}>Request approved</Text>
            <Text style={styles.heroDate}>Tomorrow · 10:30</Text>
            <View style={styles.heroFooter}>
              <Text style={styles.heroNote}>Capstone project supervision</Text>
              <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
            </View>
          </HeroGlassCard>
        </View>

        <View style={styles.dotsRow}>
          <View style={[styles.dotActive, { backgroundColor: palette.cobalt }]} />
          <View style={[styles.dot, { backgroundColor: palette.line }]} />
          <View style={[styles.dot, { backgroundColor: palette.line }]} />
        </View>

        <Text style={[styles.headline, { color: palette.ink }]}>
          Meet your lecturer,{'\n'}
          <Text style={{ color: palette.cobalt }}>skip the queue.</Text>
        </Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Pick an open office-hour slot, explain what you need help with, and get instant confirmation on your phone.
        </Text>

        <View style={styles.ctaGroup}>
          <PrimaryButton label="Get started" onPress={() => goTo('Register')} />
          <PrimaryButton
            label="I already have an account"
            variant="glass"
            onPress={() => goTo('Login')}
          />
        </View>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  stage: {
    height: 310,
    marginTop: 22,
    position: 'relative',
  },
  floatingLecturerCard: {
    position: 'absolute',
    left: 2,
    right: 26,
    top: 8,
    transform: [{ rotate: '-3deg' }],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  slotPreviewRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  slotChip: {
    flex: 1,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  floatingApprovedCard: {
    position: 'absolute',
    left: 36,
    right: 0,
    top: 148,
    transform: [{ rotate: '2.5deg' }],
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12.5,
    fontWeight: '500',
  },
  heroDate: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
  },
  heroFooter: {
    marginTop: 12,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroNote: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  dotActive: {
    width: 24,
    height: 7,
    borderRadius: 9,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 9,
  },
  headline: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.9,
    lineHeight: 37,
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 10,
  },
  ctaGroup: {
    marginTop: 'auto',
    gap: 10,
    paddingTop: 16,
  },
});
