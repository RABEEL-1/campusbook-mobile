import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { SlotDto } from '../../api/types';
import {
  CoastalCanvas,
  GlassCard,
  PrimaryButton,
  SectionHeader,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';
import { formatShortDate, formatTimeHM } from '../../utils/date';

interface DaySchedule {
  label: string;
  dayOfWeek: number;
  enabled: boolean;
  start: string;
  end: string;
}

const DEFAULT_WEEK: DaySchedule[] = [
  { label: 'Monday', dayOfWeek: 1, enabled: true, start: '09:00', end: '12:00' },
  { label: 'Tuesday', dayOfWeek: 2, enabled: false, start: '10:00', end: '12:00' },
  { label: 'Wednesday', dayOfWeek: 3, enabled: true, start: '09:00', end: '11:00' },
  { label: 'Thursday', dayOfWeek: 4, enabled: true, start: '10:00', end: '13:00' },
  { label: 'Friday', dayOfWeek: 5, enabled: true, start: '09:00', end: '10:00' },
];

function nextDateForWeekday(targetIsoDay: number): string {
  const now = new Date();
  const currentIsoDay = now.getUTCDay() === 0 ? 7 : now.getUTCDay();
  let diff = targetIsoDay - currentIsoDay;
  if (diff <= 0) diff += 7;
  const target = new Date(now.getTime() + diff * 86400000);
  return target.toISOString().slice(0, 10);
}

function countSlotsInBlock(start: string, end: string, duration: number): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const mins = eh * 60 + em - (sh * 60 + sm);
  return mins > 0 ? Math.floor(mins / duration) : 0;
}

export function LecturerSlotsScreen() {
  const { palette } = useTheme();
  const [slots, setSlots] = useState<SlotDto[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [acceptBookings, setAcceptBookings] = useState(true);
  const [slotLength, setSlotLength] = useState<15 | 20 | 30>(20);
  const [week, setWeek] = useState<DaySchedule[]>(DEFAULT_WEEK);
  const [publishing, setPublishing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.listOwnSlots(false);
      setSlots(res);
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

  const totalPlannedSlots = useMemo(
    () =>
      week.reduce(
        (acc, d) => (d.enabled ? acc + countSlotsInBlock(d.start, d.end, slotLength) : acc),
        0
      ),
    [week, slotLength]
  );

  const toggleDay = (idx: number) => {
    setWeek((prev) => prev.map((d, i) => (i === idx ? { ...d, enabled: !d.enabled } : d)));
  };

  const handlePublishWeek = async () => {
    setError(null);
    setFeedback(null);
    setPublishing(true);
    let created = 0;
    let skipped = 0;
    try {
      for (const day of week) {
        if (!day.enabled) continue;
        const res = await api.createBatchSlots({
          date: nextDateForWeekday(day.dayOfWeek),
          startTime: day.start,
          endTime: day.end,
          durationMinutes: slotLength,
          weeks: 1,
        });
        created += res.createdCount;
        skipped += res.skippedCount;
      }
      setFeedback(`Published ${created} slots (${skipped} skipped).`);
      await load();
    } catch (err: any) {
      setError(err?.message || 'Could not publish weekly slots.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async (slot: SlotDto) => {
    if (!slot.editable) return;
    try {
      await api.deleteSlot(slot.id);
      await load();
    } catch {}
  };

  const grouped = useMemo(() => {
    const map = new Map<string, SlotDto[]>();
    for (const s of slots) {
      const list = map.get(s.date) ?? [];
      list.push(s);
      map.set(s.date, list);
    }
    return Array.from(map.entries()).slice(0, 4);
  }, [slots]);

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        >
          <Text style={[styles.title, { color: palette.ink }]}>Office hours</Text>

          <GlassCard style={{ borderRadius: 22 }} strong>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: palette.ink }]}>Accept bookings</Text>
                <Text style={[styles.cardSub, { color: palette.muted }]}>
                  Allow students to reserve your open slots
                </Text>
              </View>
              <Switch
                value={acceptBookings}
                onValueChange={setAcceptBookings}
                trackColor={{ false: '#CBD5E1', true: palette.accent }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={[styles.divider, { backgroundColor: palette.hairline }]} />
            <View style={styles.rowBetween}>
              <Text style={[styles.lengthLabel, { color: palette.inkSecondary }]}>
                Slot length
              </Text>
              <View style={styles.lengthRow}>
                {([15, 20, 30] as const).map((len) => {
                  const active = slotLength === len;
                  return (
                    <Pressable
                      key={len}
                      onPress={() => setSlotLength(len)}
                      style={[
                        styles.lenChip,
                        active && { backgroundColor: palette.pillActiveBg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.lenText,
                          { color: active ? palette.pillActiveText : palette.muted },
                        ]}
                      >
                        {len}m
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </GlassCard>

          <GlassCard style={{ borderRadius: 22 }} innerStyle={{ paddingVertical: 6, paddingHorizontal: 16 }} strong>
            {week.map((day, idx) => (
              <View
                key={day.label}
                style={[
                  styles.dayRow,
                  idx < week.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: palette.hairline,
                  },
                ]}
              >
                <View style={styles.dayLeft}>
                  <Switch
                    value={day.enabled}
                    onValueChange={() => toggleDay(idx)}
                    trackColor={{ false: '#CBD5E1', true: palette.accent }}
                    thumbColor="#FFFFFF"
                  />
                  <Text
                    style={[
                      styles.dayName,
                      { color: day.enabled ? palette.ink : palette.muted },
                    ]}
                  >
                    {day.label.slice(0, 3)}
                  </Text>
                </View>
                {day.enabled ? (
                  <Text style={[styles.rangeText, { color: palette.ink }]}>
                    {day.start} to {day.end}
                  </Text>
                ) : (
                  <Text style={[styles.unavailText, { color: palette.muted }]}>Off</Text>
                )}
              </View>
            ))}
          </GlassCard>

          {error && <Text style={{ color: '#E5484D', fontFamily: FONT.sans, fontSize: 13 }}>{error}</Text>}
          {feedback && (
            <Text style={{ color: palette.status.APPROVED.text, fontFamily: FONT.sans, fontSize: 13, fontWeight: '600' }}>
              {feedback}
            </Text>
          )}

          <PrimaryButton
            label={`Publish ${totalPlannedSlots} slots`}
            onPress={handlePublishWeek}
            loading={publishing}
            disabled={!acceptBookings || totalPlannedSlots === 0}
          />

          {grouped.length > 0 && (
            <>
              <SectionHeader title="Upcoming slots" rightText={`${slots.length} total`} />
              {grouped.map(([day, daySlots]) => (
                <GlassCard key={day} style={{ borderRadius: 20 }}>
                  <Text style={[styles.dayHeader, { color: palette.ink }]}>
                    {formatShortDate(day)}
                  </Text>
                  <View style={styles.chipsWrap}>
                    {daySlots.map((slot) => {
                      const isBooked = slot.status === 'BOOKED' || slot.status === 'PENDING';
                      return (
                        <View
                          key={slot.id}
                          style={[
                            styles.slotChip,
                            {
                              backgroundColor: isBooked
                                ? palette.status.PENDING.bg
                                : palette.surfaceElevated,
                              borderColor: isBooked
                                ? palette.status.PENDING.dot
                                : palette.surfaceBorder,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.slotChipText,
                              { color: isBooked ? palette.status.PENDING.text : palette.ink },
                            ]}
                          >
                            {formatTimeHM(slot.startTime)}
                          </Text>
                          {slot.editable ? (
                            <Pressable onPress={() => handleDelete(slot)} hitSlop={8}>
                              <Ionicons name="close-circle" size={14} color={palette.muted} />
                            </Pressable>
                          ) : (
                            <Ionicons name="lock-closed" size={12} color={palette.status.PENDING.text} />
                          )}
                        </View>
                      );
                    })}
                  </View>
                </GlassCard>
              ))}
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
    paddingBottom: 124,
    gap: 14,
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 34,
    letterSpacing: -0.5,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitle: {
    fontFamily: FONT.sans,
    fontSize: 15,
    fontWeight: '600',
  },
  cardSub: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  lengthLabel: {
    fontFamily: FONT.sans,
    fontSize: 13.5,
    fontWeight: '500',
  },
  lengthRow: {
    flexDirection: 'row',
    gap: 6,
  },
  lenChip: {
    height: 30,
    paddingHorizontal: 11,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lenText: {
    fontFamily: FONT.sans,
    fontSize: 13,
    fontWeight: '600',
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  dayLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dayName: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    fontWeight: '600',
  },
  rangeText: {
    fontFamily: FONT.sans,
    fontSize: 13.5,
    fontWeight: '600',
  },
  unavailText: {
    fontFamily: FONT.sans,
    fontSize: 13,
  },
  dayHeader: {
    fontFamily: FONT.sans,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 11,
    borderWidth: 1,
  },
  slotChipText: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
