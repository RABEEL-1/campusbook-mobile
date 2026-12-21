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
import { FONT } from '../../theme/tokens';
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
      // handled silently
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
  const upcomingList = data?.upcomingAppointments ?? [];

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        >
          {/* Editorial top bar: Instrument Serif greeting + quiet glass icons */}
          <View style={styles.header}>
            <View style={styles.userRow}>
              <AvatarBadge name={user?.fullName || 'Student'} size={40} round />
              <Text style={[styles.greeting, { color: palette.ink }]}>
                {isDark ? `Evening, ${firstName}` : `Hello, ${firstName}`}
              </Text>
            </View>
            <View style={styles.headerActions}>
              <IconGlassButton
                icon={isDark ? 'sunny-outline' : 'moon-outline'}
                onPress={toggleTheme}
              />
              <IconGlassButton
                icon="notifications-outline"
                badgeDot={(data?.unreadNotifications ?? 0) > 0}
                onPress={() => navigation.navigate('Notifications')}
              />
            </View>
          </View>

          {/* ONE bold hero element: Boarding-pass / Apple Wallet ticket */}
          {next ? (
            <HeroGlassCard>
              <View style={styles.ticketTop}>
                <View style={styles.ticketPerson}>
                  <AvatarBadge name={next.lecturerName} size={42} ring />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ticketName} numberOfLines={1}>
                      {next.lecturerName}
                    </Text>
                    <Text style={styles.ticketDept} numberOfLines={1}>
                      {next.lecturerDepartment}
                    </Text>
                  </View>
                </View>
                <StatusPill status={next.status} onDark />
              </View>

              <View style={styles.ticketRule} />

              <View style={styles.ticketBottom}>
                <View>
                  <Text style={styles.ticketDate}>{formatShortDate(next.date)}</Text>
                  <Text style={styles.ticketTime}>
                    {formatTimeHM(next.startTime)}
                    <Text style={styles.ticketTimeEnd}> to {formatTimeHM(next.endTime)}</Text>
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', maxWidth: 145 }}>
                  <Text style={styles.ticketDate}>Room</Text>
                  <Text style={styles.ticketRoom} numberOfLines={1}>
                    {next.lecturerOffice.split(',')[0]}
                  </Text>
                </View>
              </View>
            </HeroGlassCard>
          ) : (
            <HeroGlassCard>
              <Text style={styles.ticketName}>No upcoming office hours</Text>
              <Text style={[styles.ticketDept, { marginTop: 6 }]}>
                Pick a free slot from your department lecturers and reserve it in seconds.
              </Text>
              <PrimaryButton
                label="Browse lecturers"
                variant="glass"
                onPress={() => navigation.navigate('Lecturers')}
                style={{ marginTop: 16, height: 44 }}
              />
            </HeroGlassCard>
          )}

          {/* Borderless Hairline Metric Strip (replaces generic icon-stat boxes) */}
          <GlassCard style={styles.stripCard} innerStyle={styles.stripInner}>
            <View style={styles.stripCol}>
              <Text style={[styles.stripNum, { color: palette.ink }]}>
                {data?.approvedCount ?? 0}
              </Text>
              <Text style={[styles.stripLabel, { color: palette.muted }]}>Approved</Text>
            </View>
            <View style={[styles.stripDivider, { backgroundColor: palette.hairline }]} />
            <View style={styles.stripCol}>
              <Text style={[styles.stripNum, { color: palette.ink }]}>
                {data?.pendingCount ?? 0}
              </Text>
              <Text style={[styles.stripLabel, { color: palette.muted }]}>Pending</Text>
            </View>
            <View style={[styles.stripDivider, { backgroundColor: palette.hairline }]} />
            <View style={styles.stripCol}>
              <Text style={[styles.stripNum, { color: palette.ink }]}>
                {data?.completedCount ?? 0}
              </Text>
              <Text style={[styles.stripLabel, { color: palette.muted }]}>Completed</Text>
            </View>
          </GlassCard>

          {/* Horizontal Lecturer Portraits (no card clutter) */}
          <SectionHeader
            title="Lecturers"
            actionLabel="See all"
            onAction={() => navigation.navigate('Lecturers')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.lecScroll}
          >
            {(data?.featuredLecturers ?? []).slice(0, 5).map((lec) => {
              const shortName = lec.fullName.split(' ').slice(0, 2).join(' ');
              return (
                <Pressable
                  key={lec.id}
                  onPress={() => navigation.navigate('LecturerBooking', { lecturer: lec })}
                  style={styles.lecItem}
                >
                  <AvatarBadge name={lec.fullName} size={54} round />
                  <Text style={[styles.lecName, { color: palette.ink }]} numberOfLines={1}>
                    {shortName}
                  </Text>
                  <Text style={[styles.lecSlots, { color: palette.muted }]}>
                    {lec.openSlotCount} open
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Unified Hairline Glass Sheet for Upcoming Schedule (Things 3 / Apple Calendar style) */}
          {upcomingList.length > 0 && (
            <>
              <SectionHeader
                title="Schedule"
                actionLabel="View all"
                onAction={() => navigation.navigate('Bookings')}
              />
              <GlassCard style={styles.sheetCard} innerStyle={{ padding: 0 }}>
                {upcomingList.slice(0, 3).map((appt, idx) => (
                  <Pressable
                    key={appt.id}
                    onPress={() => navigation.navigate('Bookings')}
                    style={[
                      styles.agendaRow,
                      idx < Math.min(upcomingList.length, 3) - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: palette.hairline,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.agendaBar,
                        { backgroundColor: palette.status[appt.status].dot },
                      ]}
                    />
                    <View style={styles.agendaTimeCol}>
                      <Text style={[styles.agendaTime, { color: palette.ink }]}>
                        {formatTimeHM(appt.startTime)}
                      </Text>
                      <Text style={[styles.agendaDay, { color: palette.muted }]}>
                        {formatShortDate(appt.date).split(' ').slice(0, 2).join(' ')}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.agendaTitle, { color: palette.ink }]} numberOfLines={1}>
                        {appt.lecturerName}
                      </Text>
                      <Text style={[styles.agendaSub, { color: palette.muted }]} numberOfLines={1}>
                        {appt.reason}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={palette.muted} />
                  </Pressable>
                ))}
              </GlassCard>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 118,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  greeting: {
    fontFamily: FONT.serif,
    fontSize: 30,
    letterSpacing: -0.4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  ticketPerson: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  ticketName: {
    fontFamily: FONT.sans,
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '600',
  },
  ticketDept: {
    fontFamily: FONT.sans,
    color: 'rgba(255,255,255,0.72)',
    fontSize: 13,
    marginTop: 2,
  },
  ticketRule: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginVertical: 16,
  },
  ticketBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  ticketDate: {
    fontFamily: FONT.sans,
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12,
  },
  ticketTime: {
    fontFamily: FONT.sans,
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.9,
    marginTop: 2,
  },
  ticketTimeEnd: {
    fontFamily: FONT.sans,
    color: 'rgba(255,255,255,0.70)',
    fontSize: 15,
    fontWeight: '400',
  },
  ticketRoom: {
    fontFamily: FONT.sans,
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '600',
    marginTop: 3,
  },
  stripCard: {
    borderRadius: 20,
  },
  stripInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  stripCol: {
    flex: 1,
    alignItems: 'center',
  },
  stripDivider: {
    width: 1,
    height: 28,
  },
  stripNum: {
    fontFamily: FONT.sans,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  stripLabel: {
    fontFamily: FONT.sans,
    fontSize: 12,
    marginTop: 2,
  },
  lecScroll: {
    gap: 16,
    paddingRight: 8,
  },
  lecItem: {
    width: 74,
    alignItems: 'center',
  },
  lecName: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  lecSlots: {
    fontFamily: FONT.sans,
    fontSize: 11.5,
    marginTop: 2,
  },
  sheetCard: {
    borderRadius: 22,
  },
  agendaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  agendaBar: {
    width: 3,
    height: 34,
    borderRadius: 2,
  },
  agendaTimeCol: {
    width: 56,
  },
  agendaTime: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    fontWeight: '700',
  },
  agendaDay: {
    fontFamily: FONT.sans,
    fontSize: 11.5,
    marginTop: 1,
  },
  agendaTitle: {
    fontFamily: FONT.sans,
    fontSize: 15,
    fontWeight: '600',
  },
  agendaSub: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
});
