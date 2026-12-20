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
  GlassInput,
  PrimaryButton,
  SectionHeader,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { formatShortDate, formatTimeHM, getTomorrowIsoDate } from '../../utils/date';

export function LecturerSlotsScreen() {
  const { palette } = useTheme();
  const [slots, setSlots] = useState<SlotDto[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [date, setDate] = useState(getTomorrowIsoDate());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [batchMode, setBatchMode] = useState(true);
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [weeks, setWeeks] = useState('1');
  const [saving, setSaving] = useState(false);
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

  const grouped = useMemo(() => {
    const map = new Map<string, SlotDto[]>();
    for (const s of slots) {
      const list = map.get(s.date) ?? [];
      list.push(s);
      map.set(s.date, list);
    }
    return Array.from(map.entries());
  }, [slots]);

  const handleAdd = async () => {
    setError(null);
    setFeedback(null);
    setSaving(true);
    try {
      if (batchMode) {
        const res = await api.createBatchSlots({
          date: date.trim(),
          startTime: startTime.trim(),
          endTime: endTime.trim(),
          durationMinutes: Number(durationMinutes) || 30,
          weeks: Number(weeks) || 1,
        });
        setFeedback(`Added ${res.createdCount} slots (${res.skippedCount} skipped).`);
      } else {
        await api.createSlot({
          date: date.trim(),
          startTime: startTime.trim(),
          endTime: endTime.trim(),
        });
        setFeedback('Availability slot created.');
      }
      await load();
    } catch (err: any) {
      setError(err?.message || 'Could not create slot.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slot: SlotDto) => {
    if (!slot.editable) return;
    try {
      await api.deleteSlot(slot.id);
      await load();
    } catch (err: any) {
      setError(err?.message || 'Could not remove slot.');
    }
  };

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        >
          <Text style={[styles.title, { color: palette.ink }]}>Office hours</Text>
          <Text style={[styles.sub, { color: palette.muted }]}>
            Publish single or recurring slots for students to book
          </Text>

          <GlassCard strong>
            <View style={styles.toggleRow}>
              <View>
                <Text style={[styles.cardTitle, { color: palette.ink }]}>
                  Split into recurring slots
                </Text>
                <Text style={[styles.cardSub, { color: palette.muted }]}>
                  Automatically divide a time block into bookable sessions
                </Text>
              </View>
              <Switch
                value={batchMode}
                onValueChange={setBatchMode}
                trackColor={{ false: '#CBD5E1', true: palette.cobalt }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={{ gap: 10, marginTop: 12 }}>
              <GlassInput
                icon="calendar-outline"
                placeholder="Date (YYYY-MM-DD)"
                value={date}
                onChangeText={setDate}
              />
              <View style={styles.twoCol}>
                <GlassInput
                  icon="time-outline"
                  placeholder="Start (09:00)"
                  value={startTime}
                  onChangeText={setStartTime}
                  style={{ flex: 1 }}
                />
                <GlassInput
                  icon="time-outline"
                  placeholder="End (11:00)"
                  value={endTime}
                  onChangeText={setEndTime}
                  style={{ flex: 1 }}
                />
              </View>

              {batchMode && (
                <View style={styles.twoCol}>
                  <GlassInput
                    icon="hourglass-outline"
                    placeholder="Minutes (30)"
                    value={durationMinutes}
                    onChangeText={setDurationMinutes}
                    keyboardType="number-pad"
                    style={{ flex: 1 }}
                  />
                  <GlassInput
                    icon="repeat-outline"
                    placeholder="Weeks (1-8)"
                    value={weeks}
                    onChangeText={setWeeks}
                    keyboardType="number-pad"
                    style={{ flex: 1 }}
                  />
                </View>
              )}

              {error && <Text style={{ color: '#E5484D', fontSize: 13 }}>{error}</Text>}
              {feedback && (
                <Text style={{ color: palette.status.APPROVED.text, fontSize: 13, fontWeight: '600' }}>
                  {feedback}
                </Text>
              )}

              <PrimaryButton
                label={batchMode ? 'Publish office hours' : 'Add single slot'}
                icon="add-circle-outline"
                onPress={handleAdd}
                loading={saving}
              />
            </View>
          </GlassCard>

          <SectionHeader title={`Upcoming slots (${slots.length})`} />

          {grouped.length === 0 ? (
            <GlassCard>
              <Text style={{ color: palette.muted, textAlign: 'center', fontSize: 14 }}>
                No upcoming slots yet. Publish your first block above.
              </Text>
            </GlassCard>
          ) : (
            grouped.map(([day, daySlots]) => (
              <GlassCard key={day} style={styles.dayCard}>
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
                          styles.slotPill,
                          {
                            backgroundColor: isBooked
                              ? palette.status.PENDING.bg
                              : palette.glassStrongBg,
                            borderColor: isBooked
                              ? palette.status.PENDING.text
                              : palette.glassBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.slotPillText,
                            {
                              color: isBooked ? palette.status.PENDING.text : palette.ink,
                            },
                          ]}
                        >
                          {formatTimeHM(slot.startTime)}–{formatTimeHM(slot.endTime)}
                        </Text>
                        {slot.editable ? (
                          <Pressable onPress={() => handleDelete(slot)} hitSlop={8}>
                            <Ionicons name="close-circle" size={16} color={palette.muted} />
                          </Pressable>
                        ) : (
                          <Ionicons
                            name="lock-closed"
                            size={13}
                            color={palette.status.PENDING.text}
                          />
                        )}
                      </View>
                    );
                  })}
                </View>
              </GlassCard>
            ))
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
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  sub: {
    fontSize: 13.5,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  dayCard: {
    borderRadius: 22,
  },
  dayHeader: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  slotPillText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
