import React, { useCallback, useState } from 'react';
import {
  FlatList,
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
import { AppointmentDto, AppointmentStatus } from '../../api/types';
import { CoastalCanvas, GlassCard, PrimaryButton, StatusPill } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { formatShortDate, formatTimeHM } from '../../utils/date';

const STATUS_FILTERS: { label: string; value: AppointmentStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Declined', value: 'DECLINED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export function StudentBookingsScreen() {
  const { palette } = useTheme();
  const [filter, setFilter] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [items, setItems] = useState<AppointmentDto[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.listAppointments(filter === 'ALL' ? undefined : filter);
      setItems(res);
    } catch {
      // handled silently
    } finally {
      setRefreshing(false);
    }
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const cancelBooking = async (id: number) => {
    setBusyId(id);
    try {
      await api.cancelAppointment(id, 'Cancelled by student from mobile app');
      await load();
    } catch {
      // ignore
    } finally {
      setBusyId(null);
    }
  };

  return (
    <CoastalCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={[styles.title, { color: palette.ink }]}>My bookings</Text>
        <Text style={[styles.sub, { color: palette.muted }]}>
          Track approvals, lecturer notes, and upcoming sessions
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          style={{ flexGrow: 0, marginTop: 14, marginBottom: 12 }}
        >
          {STATUS_FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <Pressable
                key={f.value}
                onPress={() => setFilter(f.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? palette.chipActiveBg : palette.glassBg,
                    borderColor: active ? palette.chipActiveBg : palette.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? palette.chipActiveText : palette.inkSecondary },
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="calendar-clear-outline" size={32} color={palette.muted} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>No bookings here</Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                Tap the + button below to pick a lecturer and reserve an open office-hour slot.
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => (
            <GlassCard style={styles.card}>
              <View style={styles.row}>
                <View style={styles.timeCol}>
                  <Text style={[styles.timeText, { color: palette.ink }]}>
                    {formatTimeHM(item.startTime)}
                  </Text>
                  <Text style={[styles.dateText, { color: palette.muted }]}>
                    {formatShortDate(item.date)}
                  </Text>
                </View>
                <View style={[styles.vr, { backgroundColor: palette.line }]} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.topLine}>
                    <Text style={[styles.lecName, { color: palette.ink }]} numberOfLines={1}>
                      {item.lecturerName}
                    </Text>
                    <StatusPill status={item.status} />
                  </View>
                  <Text style={[styles.office, { color: palette.muted }]}>
                    {item.lecturerDepartment} · {item.lecturerOffice}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.reasonBox,
                  { backgroundColor: palette.glassBg, borderColor: palette.glassBorder },
                ]}
              >
                <Text style={[styles.reasonText, { color: palette.inkSecondary }]}>
                  {item.reason}
                </Text>
                {item.decisionNote ? (
                  <Text style={[styles.noteText, { color: palette.cobalt }]}>
                    Lecturer note: {item.decisionNote}
                  </Text>
                ) : null}
              </View>

              {(item.status === 'PENDING' || item.status === 'APPROVED') && (
                <PrimaryButton
                  label="Cancel appointment"
                  variant="decline"
                  loading={busyId === item.id}
                  onPress={() => cancelBooking(item.id)}
                  style={{ height: 42, marginTop: 10 }}
                />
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
    paddingTop: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  sub: {
    fontSize: 13.5,
    marginTop: 2,
  },
  chipsRow: {
    gap: 8,
  },
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    gap: 12,
    paddingBottom: 124,
  },
  card: {
    borderRadius: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeCol: {
    width: 66,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 11,
    marginTop: 2,
    textAlign: 'center',
  },
  vr: {
    width: 1,
    alignSelf: 'stretch',
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  lecName: {
    fontSize: 15.5,
    fontWeight: '700',
    flex: 1,
  },
  office: {
    fontSize: 12.5,
  },
  reasonBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  reasonText: {
    fontSize: 13,
    lineHeight: 18,
  },
  noteText: {
    fontSize: 12.5,
    fontWeight: '600',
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
