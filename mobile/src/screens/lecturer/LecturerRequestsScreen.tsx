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
  PrimaryButton,
  StatusPill,
} from '../../components/GlassUI';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';
import { formatRelativeTime, formatShortDate, formatTimeHM } from '../../utils/date';

export function LecturerRequestsScreen() {
  const { palette } = useTheme();
  const { user } = useAuth();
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
      if (action === 'approve') await api.approveAppointment(id, 'Approved via CampusBook');
      if (action === 'decline') await api.declineAppointment(id, 'Please book another open slot');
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
                <Text style={[styles.title, { color: palette.ink }]}>Requests</Text>
                <AvatarBadge name={user?.fullName || 'Lecturer'} size={40} round />
              </View>

              <View style={styles.chipsRow}>
                {[
                  { key: 'PENDING' as const, label: `Pending (${dashboard?.pendingCount ?? 0})` },
                  { key: 'APPROVED' as const, label: `Approved (${dashboard?.approvedCount ?? 0})` },
                  { key: 'ALL' as const, label: 'History' },
                ].map((c) => {
                  const active = tab === c.key;
                  return (
                    <Pressable
                      key={c.key}
                      onPress={() => setTab(c.key)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? palette.pillActiveBg : palette.surface,
                          borderColor: active ? palette.pillActiveBg : palette.surfaceBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: active ? palette.pillActiveText : palette.inkSecondary },
                        ]}
                      >
                        {c.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          }
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="checkmark-done-outline" size={30} color={palette.muted} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>Queue is clear</Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                Student requests will appear here when they book one of your open slots.
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => (
            <GlassCard style={styles.reqCard} strong>
              <View style={styles.reqHead}>
                <AvatarBadge name={item.studentName} size={42} round />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.studentName, { color: palette.ink }]}>
                    {item.studentName}
                  </Text>
                  <Text style={[styles.slotMeta, { color: palette.muted }]}>
                    {formatShortDate(item.date)}, {formatTimeHM(item.startTime)} to{' '}
                    {formatTimeHM(item.endTime)}
                  </Text>
                </View>
                <Text style={[styles.ago, { color: palette.muted }]}>
                  {formatRelativeTime(item.createdAt)}
                </Text>
              </View>

              <View style={styles.quoteRow}>
                <View style={[styles.quoteBar, { backgroundColor: palette.accent }]} />
                <Text style={[styles.topicText, { color: palette.inkSecondary }]}>
                  {item.reason}
                </Text>
              </View>

              {item.status !== 'PENDING' && (
                <View style={{ marginTop: 10 }}>
                  <StatusPill status={item.status} />
                </View>
              )}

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
    paddingHorizontal: 20,
  },
  list: {
    gap: 14,
    paddingTop: 12,
    paddingBottom: 124,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 34,
    letterSpacing: -0.5,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontFamily: FONT.sans,
    fontSize: 13,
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
    fontFamily: FONT.sans,
    fontSize: 15.5,
    fontWeight: '600',
  },
  slotMeta: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
  ago: {
    fontFamily: FONT.sans,
    fontSize: 11.5,
  },
  quoteRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingVertical: 2,
  },
  quoteBar: {
    width: 3,
    borderRadius: 2,
  },
  topicText: {
    fontFamily: FONT.sans,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: FONT.sans,
    fontSize: 16,
    fontWeight: '600',
  },
  emptySub: {
    fontFamily: FONT.sans,
    fontSize: 13.5,
    textAlign: 'center',
  },
});
