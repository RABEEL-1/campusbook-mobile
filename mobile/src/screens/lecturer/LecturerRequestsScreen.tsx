import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { AppointmentDto, LecturerDashboardDto } from '../../api/types';
import {
  AvatarBadge,
  CoastalCanvas,
  GlassCard,
  HeroGlassCard,
  IconGlassButton,
  PrimaryButton,
  StatusPill,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { formatShortDate, formatTimeHM } from '../../utils/date';

export function LecturerRequestsScreen({ navigation }: { navigation: any }) {
  const { palette, isDark, toggleTheme } = useTheme();
  const [dashboard, setDashboard] = useState<LecturerDashboardDto | null>(null);
  const [allAppts, setAllAppts] = useState<AppointmentDto[]>([]);
  const [tab, setTab] = useState<'PENDING' | 'APPROVED' | 'ALL'>('PENDING');
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [dash, appts] = await Promise.all([
        api.lecturerDashboard(),
        api.listAppointments(),
      ]);
      setDashboard(dash);
      setAllAppts(appts);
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

  const handleAction = async (
    id: number,
    action: 'approve' | 'decline' | 'complete' | 'cancel'
  ) => {
    setBusyId(id);
    try {
      if (action === 'approve') await api.approveAppointment(id, 'Approved via CampusBook Mobile');
      if (action === 'decline') await api.declineAppointment(id, 'Please select another open slot');
      if (action === 'complete') await api.completeAppointment(id, 'Session completed');
      if (action === 'cancel') await api.cancelAppointment(id, 'Cancelled by lecturer');
      await load();
    } catch {
      // ignore
    } finally {
      setBusyId(null);
    }
  };

  const visible =
    tab === 'ALL' ? allAppts : allAppts.filter((a) => a.status === tab);

  return (
    <CoastalCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <FlatList
          data={visible}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
          ListHeaderComponent={
            <View style={{ gap: 14, marginBottom: 4 }}>
              <View style={styles.header}>
                <View>
                  <Text style={[styles.sub, { color: palette.muted }]}>
                    {dashboard?.profile?.department || 'Lecturer portal'}
                  </Text>
                  <Text style={[styles.title, { color: palette.ink }]}>Requests</Text>
                </View>
                <View style={styles.headerActions}>
                  <IconGlassButton
                    icon={isDark ? 'sunny-outline' : 'moon-outline'}
                    onPress={toggleTheme}
                  />
                  <IconGlassButton
                    icon="notifications-outline"
                    badgeCount={dashboard?.unreadNotifications ?? 0}
                    onPress={() => navigation.navigate('Notifications')}
                  />
                </View>
              </View>

              {dashboard?.nextAppointment && (
                <HeroGlassCard>
                  <Text style={styles.heroEyebrow}>Up next</Text>
                  <Text style={styles.heroTitle}>{dashboard.nextAppointment.studentName}</Text>
                  <Text style={styles.heroMeta}>
                    {formatShortDate(dashboard.nextAppointment.date)} ·{' '}
                    {formatTimeHM(dashboard.nextAppointment.startTime)} –{' '}
                    {formatTimeHM(dashboard.nextAppointment.endTime)}
                  </Text>
                </HeroGlassCard>
              )}

              <View style={styles.metricsRow}>
                <GlassCard style={styles.metricTile}>
                  <Text style={[styles.metricNum, { color: palette.status.PENDING.text }]}>
                    {dashboard?.pendingCount ?? 0}
                  </Text>
                  <Text style={[styles.metricLabel, { color: palette.muted }]}>Pending</Text>
                </GlassCard>
                <GlassCard style={styles.metricTile}>
                  <Text style={[styles.metricNum, { color: palette.status.APPROVED.text }]}>
                    {dashboard?.approvedCount ?? 0}
                  </Text>
                  <Text style={[styles.metricLabel, { color: palette.muted }]}>Approved</Text>
                </GlassCard>
                <GlassCard style={styles.metricTile}>
                  <Text style={[styles.metricNum, { color: palette.cobalt }]}>
                    {dashboard?.openFutureSlots ?? 0}
                  </Text>
                  <Text style={[styles.metricLabel, { color: palette.muted }]}>Open slots</Text>
                </GlassCard>
              </View>

              <GlassCard style={styles.segCard}>
                <View style={styles.segRow}>
                  {(['PENDING', 'APPROVED', 'ALL'] as const).map((t) => {
                    const active = tab === t;
                    return (
                      <Pressable
                        key={t}
                        onPress={() => setTab(t)}
                        style={[styles.segBtn, active && { backgroundColor: palette.chipActiveBg }]}
                      >
                        <Text
                          style={[
                            styles.segText,
                            { color: active ? palette.chipActiveText : palette.muted },
                          ]}
                        >
                          {t === 'PENDING' ? 'Pending' : t === 'APPROVED' ? 'Approved' : 'All'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </GlassCard>
            </View>
          }
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="checkmark-done-outline" size={32} color={palette.muted} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>Nothing waiting here</Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                New student appointment requests will show up right here for one-tap approval.
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => (
            <GlassCard style={styles.reqCard} strong={item.status === 'PENDING'}>
              <View style={styles.reqHead}>
                <AvatarBadge name={item.studentName} size={44} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.studentName, { color: palette.ink }]}>
                    {item.studentName}
                  </Text>
                  <Text style={[styles.slotMeta, { color: palette.muted }]}>
                    {formatShortDate(item.date)} · {formatTimeHM(item.startTime)} –{' '}
                    {formatTimeHM(item.endTime)}
                  </Text>
                </View>
                <StatusPill status={item.status} />
              </View>

              <View
                style={[
                  styles.topicBox,
                  { backgroundColor: palette.glassBg, borderColor: palette.glassBorder },
                ]}
              >
                <Text style={[styles.topicText, { color: palette.inkSecondary }]}>
                  {item.reason}
                </Text>
              </View>

              {item.status === 'PENDING' && (
                <View style={styles.actionRow}>
                  <PrimaryButton
                    label="Decline"
                    variant="decline"
                    loading={busyId === item.id}
                    onPress={() => handleAction(item.id, 'decline')}
                    style={{ flex: 1, height: 44 }}
                  />
                  <PrimaryButton
                    label="Approve"
                    variant="approve"
                    loading={busyId === item.id}
                    onPress={() => handleAction(item.id, 'approve')}
                    style={{ flex: 1, height: 44 }}
                  />
                </View>
              )}

              {item.status === 'APPROVED' && (
                <View style={styles.actionRow}>
                  <PrimaryButton
                    label="Cancel"
                    variant="decline"
                    loading={busyId === item.id}
                    onPress={() => handleAction(item.id, 'cancel')}
                    style={{ flex: 1, height: 44 }}
                  />
                  <PrimaryButton
                    label="Complete"
                    loading={busyId === item.id}
                    onPress={() => handleAction(item.id, 'complete')}
                    style={{ flex: 1, height: 44 }}
                  />
                </View>
              )}
            </GlassCard>
          )}
        />
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: 18,
  },
  list: {
    gap: 12,
    paddingTop: 10,
    paddingBottom: 124,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sub: {
    fontSize: 13,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12.5,
    fontWeight: '600',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  heroMeta: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13.5,
    marginTop: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricTile: {
    flex: 1,
    borderRadius: 20,
  },
  metricNum: {
    fontSize: 24,
    fontWeight: '800',
  },
  metricLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  segCard: {
    borderRadius: 18,
  },
  segRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segBtn: {
    flex: 1,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  reqCard: {
    borderRadius: 24,
  },
  reqHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  studentName: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  slotMeta: {
    fontSize: 12.5,
    marginTop: 2,
  },
  topicBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  topicText: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13.5,
    textAlign: 'center',
  },
});
