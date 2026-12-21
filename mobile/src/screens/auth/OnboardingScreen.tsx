import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  AvatarBadge,
  CoastalCanvas,
  GlassCard,
  HeroGlassCard,
  PrimaryButton,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { FONT } from '../../theme/tokens';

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
          <Text style={[styles.brand, { color: palette.ink }]}>CampusBook</Text>
          <Pressable onPress={() => goTo('Login')} hitSlop={10}>
            <Text style={[styles.skip, { color: palette.muted }]}>Skip</Text>
          </Pressable>
        </View>

        {/* Boarding-pass hero showcase */}
        <View style={styles.showcase}>
          <HeroGlassCard style={styles.passCard}>
            <View style={styles.passTop}>
              <View style={styles.passPerson}>
                <AvatarBadge name="Dr. Kwame Mensah" size={42} ring />
                <View>
                  <Text style={styles.passName}>Dr. Kwame Mensah</Text>
                  <Text style={styles.passDept}>Computer Science</Text>
                </View>
              </View>
              <View style={styles.approvedBadge}>
                <Ionicons name="checkmark" size={14} color="#6EE7B7" />
                <Text style={styles.approvedText}>Confirmed</Text>
              </View>
            </View>

            <View style={styles.passDivider} />

            <View style={styles.passBottom}>
              <View>
                <Text style={styles.passMetaLabel}>Tomorrow</Text>
                <Text style={styles.passTime}>10:30</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.passMetaLabel}>Office</Text>
                <Text style={styles.passRoom}>CS Room 312</Text>
              </View>
            </View>
          </HeroGlassCard>

          <GlassCard style={styles.floatingNote} strong>
            <View style={styles.noteRow}>
              <View style={[styles.noteBar, { backgroundColor: palette.accent }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.noteTitle, { color: palette.ink }]}>
                  Capstone architecture review
                </Text>
                <Text style={[styles.noteSub, { color: palette.muted }]}>
                  30 minutes reserved with instant confirmation
                </Text>
              </View>
            </View>
          </GlassCard>
        </View>

        <View style={styles.copyBlock}>
          <Text style={[styles.headline, { color: palette.ink }]}>
            Office hours, without waiting outside the door.
          </Text>
          <Text style={[styles.body, { color: palette.muted }]}>
            See when your lecturers are free, reserve a quiet slot, and get notified the moment it is confirmed.
          </Text>
        </View>

        <View style={styles.ctaGroup}>
          <PrimaryButton label="Create an account" onPress={() => goTo('Register')} />
          <PrimaryButton label="Sign in" variant="glass" onPress={() => goTo('Login')} />
        </View>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 22,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    fontFamily: FONT.serif,
    fontSize: 24,
    letterSpacing: -0.3,
  },
  skip: {
    fontFamily: FONT.sans,
    fontSize: 14,
    fontWeight: '500',
  },
  showcase: {
    marginTop: 34,
    gap: 12,
  },
  passCard: {
    borderRadius: 26,
    padding: 20,
  },
  passTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passPerson: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  passName: {
    fontFamily: FONT.sans,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  passDept: {
    fontFamily: FONT.sans,
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12.5,
    marginTop: 2,
  },
  approvedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  approvedText: {
    fontFamily: FONT.sans,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  passDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginVertical: 18,
  },
  passBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  passMetaLabel: {
    fontFamily: FONT.sans,
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12,
  },
  passTime: {
    fontFamily: FONT.sans,
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -1,
    marginTop: 2,
  },
  passRoom: {
    fontFamily: FONT.sans,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },
  floatingNote: {
    borderRadius: 20,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noteBar: {
    width: 3,
    height: 34,
    borderRadius: 2,
  },
  noteTitle: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    fontWeight: '600',
  },
  noteSub: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
  copyBlock: {
    marginTop: 32,
  },
  headline: {
    fontFamily: FONT.serif,
    fontSize: 40,
    lineHeight: 43,
    letterSpacing: -0.6,
  },
  body: {
    fontFamily: FONT.sans,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
  },
  ctaGroup: {
    marginTop: 'auto',
    gap: 10,
    paddingTop: 20,
  },
});
