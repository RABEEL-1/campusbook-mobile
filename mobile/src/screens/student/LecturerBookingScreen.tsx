import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { AppointmentDto, LecturerDto, SlotDto } from '../../api/types';
import {
  AvatarBadge,
  CoastalCanvas,
  GlassCard,
  GlassInput,
  HeroGlassCard,
  IconGlassButton,
  PrimaryButton,
  SectionHeader,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { formatShortDate, formatTimeHM, formatWeekdayDay } from '../../utils/date';

export function LecturerBookingScreen({ route, navigation }: { route: any; navigation: any }) {
  const { palette } = useTheme();
  const lecturer: LecturerDto = route.params.lecturer;

  const [slots, setSlots] = useState<SlotDto[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<SlotDto | null>(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookedAppt, setBookedAppt] = useState<AppointmentDto | null>(null);

  useEffect(() => {
    let mounted = true;
    api
      .getLecturerOpenSlots(lecturer.id)
      .then((res) => {
        if (!mounted) return;
        setSlots(res);
        if (res.length > 0) {
          setSelectedDate(res[0].date);
        }
      })
      .catch((err: any) => {
        if (mounted) setError(err?.message || 'Could not load availability slots.');
      })
      .finally(() => {
        if (mounted) setLoadingSlots(false);
      });
    return () => {
      mounted = false;
    };
  }, [lecturer.id]);

  const uniqueDates = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const s of slots) {
      if (!seen.has(s.date)) {
        seen.add(s.date);
        list.push(s.date);
      }
    }
    return list;
  }, [slots]);

  const slotsForDate = useMemo(
    () => slots.filter((s) => s.date === selectedDate),
    [slots, selectedDate]
  );

  const handleBook = async () => {
    setError(null);
    if (!selectedSlot) {
      setError('Please pick a time slot first.');
      return;
    }
    if (reason.trim().length < 5) {
      setError('Please enter a brief topic (at least 5 characters) for your appointment.');
      return;
    }
    setSubmitting(true);
    try {
      const appt = await api.bookAppointment(selectedSlot.id, reason.trim());
      setBookedAppt(appt);
    } catch (err: any) {
      setError(err?.message || 'Could not book this slot.');
    } finally {
      setSubmitting(false);
    }
  };

  if (bookedAppt) {
    return (
      <CoastalCanvas>
        <SafeAreaView style={styles.confirmSafe}>
          <View style={styles.confirmWrap}>
            <View style={[styles.checkCircle, { backgroundColor: palette.status.APPROVED.bg }]}>
              <Ionicons name="checkmark" size={40} color={palette.status.APPROVED.text} />
            </View>
            <Text style={[styles.confirmTitle, { color: palette.ink }]}>Request sent</Text>
            <Text style={[styles.confirmSub, { color: palette.muted }]}>
              {bookedAppt.lecturerName} has been notified and will confirm your slot shortly.
            </Text>

            <HeroGlassCard style={{ width: '100%', marginTop: 22 }}>
              <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 13 }}>
                Pending approval
              </Text>
              <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '700', marginTop: 4 }}>
                {formatShortDate(bookedAppt.date)} · {formatTimeHM(bookedAppt.startTime)}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.86)', fontSize: 13.5, marginTop: 6 }}>
                {bookedAppt.lecturerName} · {bookedAppt.lecturerOffice}
              </Text>
            </HeroGlassCard>

            <View style={{ width: '100%', gap: 10, marginTop: 24 }}>
              <PrimaryButton
                label="View my bookings"
                onPress={() => navigation.navigate('StudentTabs', { screen: 'Bookings' })}
              />
              <PrimaryButton
                label="Back to home"
                variant="glass"
                onPress={() => navigation.navigate('StudentTabs', { screen: 'Home' })}
              />
            </View>
          </View>
        </SafeAreaView>
      </CoastalCanvas>
    );
  }

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topRow}>
              <IconGlassButton icon="chevron-back" onPress={() => navigation.goBack()} />
              <Text style={[styles.navTitle, { color: palette.ink }]}>Book appointment</Text>
              <View style={{ width: 42 }} />
            </View>

            <GlassCard strong>
              <View style={styles.lecRow}>
                <AvatarBadge name={lecturer.fullName} size={52} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.lecName, { color: palette.ink }]}>{lecturer.fullName}</Text>
                  <Text style={[styles.lecDept, { color: palette.cobalt }]}>
                    {lecturer.department}
                  </Text>
                  <Text style={[styles.lecOffice, { color: palette.muted }]}>
                    {lecturer.office}
                  </Text>
                </View>
              </View>
            </GlassCard>

            <SectionHeader title="Choose a day" />
            {loadingSlots ? (
              <ActivityIndicator color={palette.cobalt} style={{ marginVertical: 24 }} />
            ) : uniqueDates.length === 0 ? (
              <GlassCard>
                <Text style={[styles.emptyText, { color: palette.muted }]}>
                  No open future slots available for this lecturer right now.
                </Text>
              </GlassCard>
            ) : (
              <>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.datesRow}
                >
                  {uniqueDates.map((d) => {
                    const { weekday, dayNum } = formatWeekdayDay(d);
                    const active = selectedDate === d;
                    return (
                      <Pressable
                        key={d}
                        onPress={() => {
                          setSelectedDate(d);
                          setSelectedSlot(null);
                        }}
                        style={[
                          styles.datePill,
                          {
                            backgroundColor: active ? palette.cobalt : palette.glassBg,
                            borderColor: active ? palette.cobalt : palette.glassBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dateWeekday,
                            { color: active ? 'rgba(255,255,255,0.85)' : palette.muted },
                          ]}
                        >
                          {weekday}
                        </Text>
                        <Text style={[styles.dateNum, { color: active ? '#FFFFFF' : palette.ink }]}>
                          {dayNum}
                        </Text>
                        <View
                          style={[
                            styles.dateDot,
                            { backgroundColor: active ? '#FFFFFF' : palette.mint },
                          ]}
                        />
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <SectionHeader title="Available times" />
                <View style={styles.slotsGrid}>
                  {slotsForDate.map((slot) => {
                    const active = selectedSlot?.id === slot.id;
                    return (
                      <Pressable
                        key={slot.id}
                        onPress={() => setSelectedSlot(slot)}
                        style={[
                          styles.slotBtn,
                          {
                            backgroundColor: active ? palette.chipActiveBg : palette.glassBg,
                            borderColor: active ? palette.chipActiveBg : palette.glassBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.slotBtnText,
                            { color: active ? palette.chipActiveText : palette.ink },
                          ]}
                        >
                          {formatTimeHM(slot.startTime)}
                        </Text>
                        <Text
                          style={[
                            styles.slotDur,
                            { color: active ? palette.chipActiveText : palette.muted },
                          ]}
                        >
                          {slot.durationMinutes}m
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <SectionHeader title="What would you like to discuss?" />
                <GlassInput
                  placeholder="e.g. Reviewing chapter 3 methodology and database design..."
                  value={reason}
                  onChangeText={setReason}
                  multiline
                />
              </>
            )}

            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={16} color="#E5484D" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {uniqueDates.length > 0 && (
              <PrimaryButton
                label={
                  selectedSlot
                    ? `Request ${formatShortDate(selectedSlot.date)} at ${formatTimeHM(selectedSlot.startTime)}`
                    : 'Select a time slot'
                }
                disabled={!selectedSlot}
                loading={submitting}
                onPress={handleBook}
                style={{ marginTop: 8 }}
              />
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 42,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  lecRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lecName: {
    fontSize: 17,
    fontWeight: '700',
  },
  lecDept: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  lecOffice: {
    fontSize: 12.5,
    marginTop: 2,
  },
  datesRow: {
    gap: 10,
    paddingVertical: 2,
  },
  datePill: {
    width: 60,
    height: 76,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dateWeekday: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  dateNum: {
    fontSize: 19,
    fontWeight: '800',
  },
  dateDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  slotBtn: {
    width: '30.8%',
    paddingVertical: 11,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  slotDur: {
    fontSize: 11,
    marginTop: 1,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(229, 72, 77, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(229, 72, 77, 0.28)',
  },
  errorText: {
    flex: 1,
    color: '#E5484D',
    fontSize: 13,
    fontWeight: '500',
  },
  confirmSafe: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  confirmWrap: {
    alignItems: 'center',
  },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  confirmTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  confirmSub: {
    fontSize: 14.5,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});
