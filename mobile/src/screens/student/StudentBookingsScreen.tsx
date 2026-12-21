import React, { useCallback, useMemo, useState } from 'react';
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
import { AppointmentDto } from '../../api/types';
import { CoastalCanvas, GlassCard, StatusPill } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';
import { formatShortDate, formatTimeHM } from '../../utils/date';

type BookingTab = 'UPCOMING' | 'PENDING' | 'PAST';

export function StudentBookingsScreen() {
  const { palette } = useTheme();
  const [tab, setTab] = useState<BookingTab>('UPCOMING');
  const [items, setItems] = useState<AppointmentDto[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.listAppointments();
      setItems(res);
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

  const filtered = useMemo(() => {
    if (tab === 'PENDING') return items.filter((i) => i.status === 'PENDING');
    if (tab === 'PAST')
      return items.filter(
        (i) => i.status === 'COMPLETED' || i.status === 'DECLINED' || i.status === 'CANCELLED'
      );
    return items.filter((i) => i.status === 'APPROVED' || i.status === 'PENDING');
  }, [items, tab]);

  const grouped = useMemo(() => {
    const map = new Map<string, AppointmentDto[]>();
    for (const appt of filtered) {
      const key = formatShortDate(appt.date);
      const list = map.get(key) ?? [];
      list.push(appt);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <CoastalCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={[styles.title, { color: palette.ink }]}>Bookings</Text>

        <GlassCard style={styles.segCard} innerStyle={styles.segInner}>
          {(['UPCOMING', 'PENDING', 'PAST'] as const).map((t) => {
            const active = tab === t;
            return (
              <Pressable
                key={t}
                onPress={() => setTab(t)}
                style={[
                  styles.segBtn,
                  active && { backgroundColor: palette.pillActiveBg },
                ]}
              >
                <Text
                  style={[
                    styles.segText,
                    { color: active ? palette.pillActiveText : palette.muted },
                  ]}
                >
                  {t === 'UPCOMING' ? 'Upcoming' : t === 'PENDING' ? 'Pending' : 'Past'}
                </Text>
              </Pressable>
            );
          })}
        </GlassCard>

        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        >
          {grouped.length === 0 ? (
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="calendar-clear-outline" size={30} color={palette.muted} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>No bookings yet</Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                Tap the plus button below to choose a lecturer and reserve a slot.
              </Text>
            </GlassCard>
          ) : (
            grouped.map(([dayLabel, appts]) => (
              <View key={dayLabel} style={{ gap: 8 }}>
                <Text style={[styles.dayGroup, { color: palette.muted }]}>{dayLabel}</Text>
                <GlassCard style={styles.groupSheet} innerStyle={{ padding: 0 }} strong>
                  {appts.map((item, idx) => (
                    <View
                      key={item.id}
                      style={[
                        styles.row,
                        idx < appts.length - 1 && {
                          borderBottomWidth: 1,
                          borderBottomColor: palette.hairline,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.statusBar,
                          { backgroundColor: palette.status[item.status].dot },
                        ]}
                      />
                      <View style={styles.timeCol}>
                        <Text style={[styles.timeText, { color: palette.ink }]}>
                          {formatTimeHM(item.startTime)}
                        </Text>
                        <Text style={[styles.durText, { color: palette.muted }]}>
                          {item.durationMinutes} min
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.lecName, { color: palette.ink }]} numberOfLines={1}>
                          {item.lecturerName}
                        </Text>
                        <Text style={[styles.reason, { color: palette.muted }]} numberOfLines={2}>
                          {item.decisionNote ? item.decisionNote : item.reason}
                        </Text>
                      </View>
                      <StatusPill status={item.status} />
                    </View>
                  ))}
                </GlassCard>
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 34,
    letterSpacing: -0.5,
  },
  segCard: {
    marginTop: 12,
    marginBottom: 16,
    borderRadius: 15,
  },
  segInner: {
    padding: 4,
    flexDirection: 'row',
    gap: 4,
  },
  segBtn: {
    flex: 1,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: {
    fontFamily: FONT.sans,
    fontSize: 13.5,
    fontWeight: '600',
  },
  list: {
    gap: 16,
    paddingBottom: 124,
  },
  dayGroup: {
    fontFamily: FONT.sans,
    fontSize: 13,
    fontWeight: '600',
  },
  groupSheet: {
    borderRadius: 22,
  },
  row: {
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusBar: {
    width: 3,
    height: 36,
    borderRadius: 2,
  },
  timeCol: {
    width: 52,
  },
  timeText: {
    fontFamily: FONT.sans,
    fontSize: 15,
    fontWeight: '700',
  },
  durText: {
    fontFamily: FONT.sans,
    fontSize: 11.5,
    marginTop: 2,
  },
  lecName: {
    fontFamily: FONT.sans,
    fontSize: 15,
    fontWeight: '600',
  },
  reason: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 2,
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
