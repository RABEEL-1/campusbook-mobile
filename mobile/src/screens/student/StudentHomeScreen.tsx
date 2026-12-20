import React, { useCallback, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { StudentDashboardDto } from '../../api/types';
import {
  AvatarBadge,
  CoastalCanvas,
  GlassCard,
  HeroGlassCard,
  IconGlassButton,
  PrimaryButton,
  SectionHeader,
  StatusPill,
} from '../../components/GlassUI';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../theme/ThemeContext';
import { formatShortDate, formatTimeHM } from '../../utils/date';

export function StudentHomeScreen({ navigation }: { navigation: any }) {
  const { palette, isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [data, setData] = useState<StudentDashboardDto | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.studentDashboard();
      setData(res);
    } catch {
      // handled on pull-to-refresh
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const firstName = user?.fullName?.split(' ')[0] || 'Student';
  const next = data?.nextAppointment ?? null;

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        >
          <View style={styles.header}>
            <View>
              <Text style={[styles.greetingSub, { color: palette.muted }]}>Welcome back</Text>
              <Text style={[styles.greeting, { color: palette.ink }]}>Hi, {firstName}</Text>
            </View>
            <View style={styles.headerActions}>
              <IconGlassButton
                icon={isDark ? 'sunny-outline' : 'moon-outline'}
                onPress={toggleTheme}
              />
              <IconGlassButton
                icon="notifications-outline"
                badgeCount={data?.unreadNotifications ?? 0}
                onPress={() => navigation.navigate('Notifications')}
              />
            </View>
          </View>

          {next ? (
            <HeroGlassCard>
              <View style={styles.heroTop}>
                <Text style={styles.heroLabel}>Next appointment</Text>
                <View style={styles.heroPill}>
                  <Text style={styles.heroPillText}>{next.status}</Text>
                </View>
              </View>
              <View style={styles.heroLecturerRow}>
                <AvatarBadge name={next.lecturerName} size={46} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.heroName}>{next.lecturerName}</Text>
                  <Text style={styles.heroDept}>
                    {next.lecturerDepartment} · {next.lecturerOffice}
                  </Text>
                </View>
              </View>
              <View style={styles.whenBox}>
                <View style={styles.whenItem}>
                  <Ionicons name="calendar-outline" size={15} color="#FFFFFF" />
                  <Text style={styles.whenText}>{formatShortDate(next.date)}</Text>
                </View>
                <View style={styles.whenItem}>
                  <Ionicons name="time-outline" size={15} color="#FFFFFF" />
                  <Text style={styles.whenText}>
                    {formatTimeHM(next.startTime)} – {formatTimeHM(next.endTime)}
                  </Text>
                </View>
              </View>
            </HeroGlassCard>
          ) : (
            <HeroGlassCard>
              <Text style={styles.heroLabel}>No upcoming appointments</Text>
              <Text style={[styles.heroName, { marginTop: 6 }]}>Ready to book office hours?</Text>
              <Text style={[styles.heroDept, { marginTop: 4 }]}>
                Browse lecturers by department and reserve a free slot in seconds.
              </Text>
              <PrimaryButton
                label="Find a lecturer"
                variant="glass"
                onPress={() => navigation.navigate('Lecturers')}
                style={{ marginTop: 14 }}
              />
            </HeroGlassCard>
          )}

          <View style={styles.bentoGrid}>
            <GlassCard style={styles.bentoTile}>
              <View style={[styles.tileIcon, { backgroundColor: palette.status.APPROVED.bg }]}>
                <Ionicons name="checkmark-circle-outline" size={18} color={palette.status.APPROVED.text} />
              </View>
              <Text style={[styles.tileNum, { color: palette.ink }]}>{data?.approvedCount ?? 0}</Text>
              <Text style={[styles.tileLabel, { color: palette.muted }]}>Approved</Text>
            </GlassCard>

            <GlassCard style={styles.bentoTile}>
              <View style={[styles.tileIcon, { backgroundColor: palette.status.PENDING.bg }]}>
                <Ionicons name="hourglass-outline" size={18} color={palette.status.PENDING.text} />
              </View>
              <Text style={[styles.tileNum, { color: palette.ink }]}>{data?.pendingCount ?? 0}</Text>
              <Text style={[styles.tileLabel, { color: palette.muted }]}>Pending</Text>
            </GlassCard>

            <GlassCard style={styles.bentoTile}>
              <View style={[styles.tileIcon, { backgroundColor: palette.status.COMPLETED.bg }]}>
                <Ionicons name="ribbon-outline" size={18} color={palette.status.COMPLETED.text} />
              </View>
              <Text style={[styles.tileNum, { color: palette.ink }]}>{data?.completedCount ?? 0}</Text>
              <Text style={[styles.tileLabel, { color: palette.muted }]}>Completed</Text>
            </GlassCard>

            <GlassCard style={styles.bentoTile}>
              <View style={[styles.tileIcon, { backgroundColor: 'rgba(122, 107, 255, 0.16)' }]}>
                <Ionicons name="school-outline" size={18} color={palette.violet} />
              </View>
              <Text style={[styles.tileNum, { color: palette.ink }]}>
                {data?.featuredLecturers.length ?? 0}
              </Text>
              <Text style={[styles.tileLabel, { color: palette.muted }]}>Lecturers</Text>
            </GlassCard>
          </View>

          <SectionHeader
            title="Available lecturers"
            actionLabel="See all"
            onAction={() => navigation.navigate('Lecturers')}
          />

          <View style={{ gap: 10 }}>
            {(data?.featuredLecturers ?? []).slice(0, 4).map((lec) => (
              <Pressable
                key={lec.id}
                onPress={() => navigation.navigate('LecturerBooking', { lecturer: lec })}
              >
                <GlassCard style={styles.lecCard}>
                  <View style={styles.lecRow}>
                    <AvatarBadge name={lec.fullName} size={46} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.lecName, { color: palette.ink }]}>{lec.fullName}</Text>
                      <Text style={[styles.lecDept, { color: palette.muted }]}>
                        {lec.department} · {lec.office}
                      </Text>
                    </View>
                    <View style={[styles.slotCountPill, { backgroundColor: palette.status.APPROVED.bg }]}>
                      <Text style={[styles.slotCountText, { color: palette.status.APPROVED.text }]}>
                        {lec.openSlotCount} open
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              </Pressable>
            ))}
          </View>

          {(data?.upcomingAppointments.length ?? 0) > 1 && (
            <>
              <SectionHeader
                title="Upcoming schedule"
                actionLabel="My bookings"
                onAction={() => navigation.navigate('Bookings')}
              />
              <View style={{ gap: 10 }}>
                {data!.upcomingAppointments.slice(0, 3).map((appt) => (
                  <GlassCard key={appt.id} style={styles.lecCard}>
                    <View style={styles.lecRow}>
                      <View style={styles.timeCol}>
                        <Text style={[styles.timeText, { color: palette.ink }]}>
                          {formatTimeHM(appt.startTime)}
                        </Text>
                        <Text style={[styles.dateMini, { color: palette.muted }]}>
                          {formatShortDate(appt.date)}
                        </Text>
                      </View>
                      <View style={[styles.vr, { backgroundColor: palette.line }]} />
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text style={[styles.lecName, { color: palette.ink }]}>
                          {appt.lecturerName}
                        </Text>
                        <StatusPill status={appt.status} />
                      </View>
                    </View>
                  </GlassCard>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 124,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingSub: {
    fontSize: 13,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.84)',
    fontSize: 13,
    fontWeight: '600',
  },
  heroPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  heroPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  heroLecturerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  heroDept: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
    marginTop: 2,
  },
  whenBox: {
    marginTop: 14,
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.26)',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  whenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  whenText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  bentoTile: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 22,
  },
  tileIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  tileNum: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  tileLabel: {
    fontSize: 12.5,
    marginTop: 2,
  },
  lecCard: {
    borderRadius: 22,
  },
  lecRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lecName: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  lecDept: {
    fontSize: 12.5,
    marginTop: 2,
  },
  slotCountPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  slotCountText: {
    fontSize: 12,
    fontWeight: '700',
  },
  timeCol: {
    width: 68,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 15,
    fontWeight: '700',
  },
  dateMini: {
    fontSize: 11,
    marginTop: 2,
  },
  vr: {
    width: 1,
    alignSelf: 'stretch',
  },
});
