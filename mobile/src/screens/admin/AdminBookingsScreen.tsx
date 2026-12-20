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
import { api } from '../../api/client';
import { AppointmentDto, AppointmentStatus } from '../../api/types';
import { CoastalCanvas, GlassCard, PrimaryButton, StatusPill } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { formatShortDate, formatTimeHM } from '../../utils/date';

const FILTERS: (AppointmentStatus | 'ALL')[] = [
  'ALL',
  'PENDING',
  'APPROVED',
  'COMPLETED',
  'DECLINED',
  'CANCELLED',
];

export function AdminBookingsScreen() {
  const { palette } = useTheme();
  const [filter, setFilter] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [items, setItems] = useState<AppointmentDto[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.adminListAppointments(filter === 'ALL' ? undefined : filter);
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

  const cancelAsAdmin = async (id: number) => {
    setBusyId(id);
    try {
      await api.cancelAppointment(id, 'Cancelled by administrator');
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
        <Text style={[styles.title, { color: palette.ink }]}>All bookings</Text>
        <Text style={[styles.sub, { color: palette.muted }]}>
          Campus-wide appointment log and oversight
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          style={{ flexGrow: 0, marginTop: 12, marginBottom: 12 }}
        >
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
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
                  {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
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
          renderItem={({ item }) => (
            <GlassCard style={styles.card}>
              <View style={styles.headRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.names, { color: palette.ink }]}>
                    {item.studentName} → {item.lecturerName}
                  </Text>
                  <Text style={[styles.meta, { color: palette.muted }]}>
                    {formatShortDate(item.date)} · {formatTimeHM(item.startTime)} –{' '}
                    {formatTimeHM(item.endTime)}
                  </Text>
                </View>
                <StatusPill status={item.status} />
              </View>
              <Text style={[styles.reason, { color: palette.inkSecondary }]}>{item.reason}</Text>

              {(item.status === 'PENDING' || item.status === 'APPROVED') && (
                <PrimaryButton
                  label="Cancel booking"
                  variant="decline"
                  loading={busyId === item.id}
                  onPress={() => cancelAsAdmin(item.id)}
                  style={{ height: 40, marginTop: 10 }}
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
    gap: 10,
    paddingBottom: 124,
  },
  card: {
    borderRadius: 22,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  names: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  meta: {
    fontSize: 12.5,
    marginTop: 2,
  },
  reason: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
  },
});
