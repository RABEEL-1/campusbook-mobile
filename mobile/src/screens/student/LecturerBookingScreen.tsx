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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { AppointmentDto, LecturerDto, SlotDto } from '../../api/types';
import {
  AvatarBadge,
  CoastalCanvas,
  GlassCard,
  GlassInput,
  IconGlassButton,
  PrimaryButton,
  SectionHeader,
  StatusPill,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';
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
          setSelectedSlot(res[0]);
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
      setError('Select a time slot first.');
      return;
    }
    const topic = reason.trim() || 'Academic consultation and coursework discussion';
    setSubmitting(true);
    try {
      const appt = await api.bookAppointment(selectedSlot.id, topic);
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
            <View style={styles.orbRingOuter}>
              <GlassCard style={styles.orbRingGlass} innerStyle={styles.orbRingInner}>
                <LinearGradient colors={['#2B5CFF', '#1842D6']} style={styles.orbCheckCircle}>
                  <Ionicons name="checkmark" size={40} color="#FFFFFF" />
                </LinearGradient>
              </GlassCard>
            </View>

            <Text style={[styles.confirmTitle, { color: palette.ink }]}>Request sent</Text>
            <Text style={[styles.confirmSub, { color: palette.muted }]}>
              {bookedAppt.lecturerName} will review your request and send a confirmation.
            </Text>

            <GlassCard style={styles.summaryCard} innerStyle={{ padding: 0 }} strong>
              <View style={styles.summaryHead}>
                <AvatarBadge name={bookedAppt.lecturerName} size={42} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.lecName, { color: palette.ink }]}>
                    {bookedAppt.lecturerName}
                  </Text>
                  <Text style={[styles.lecDept, { color: palette.muted }]}>
                    {bookedAppt.lecturerDepartment}
                  </Text>
                </View>
                <StatusPill status={bookedAppt.status} />
              </View>
              <View style={[styles.divider, { backgroundColor: palette.hairline }]} />
              <View style={styles.summaryGrid}>
                <View style={styles.summaryCell}>
                  <Text style={[styles.summaryLabel, { color: palette.muted }]}>Date</Text>
                  <Text style={[styles.summaryVal, { color: palette.ink }]}>
                    {formatShortDate(bookedAppt.date)}
                  </Text>
                </View>
                <View style={styles.summaryCell}>
                  <Text style={[styles.summaryLabel, { color: palette.muted }]}>Time</Text>
                  <Text style={[styles.summaryVal, { color: palette.ink }]}>
                    {formatTimeHM(bookedAppt.startTime)} to {formatTimeHM(bookedAppt.endTime)}
                  </Text>
                </View>
                <View style={styles.summaryCell}>
                  <Text style={[styles.summaryLabel, { color: palette.muted }]}>Office</Text>
                  <Text style={[styles.summaryVal, { color: palette.ink }]} numberOfLines={1}>
                    {bookedAppt.lecturerOffice}
                  </Text>
                </View>
                <View style={styles.summaryCell}>
                  <Text style={[styles.summaryLabel, { color: palette.muted }]}>Topic</Text>
                  <Text style={[styles.summaryVal, { color: palette.ink }]} numberOfLines={1}>
                    {bookedAppt.reason}
                  </Text>
                </View>
              </View>
            </GlassCard>

            <View style={{ width: '100%', gap: 10, marginTop: 'auto', paddingTop: 20 }}>
              <PrimaryButton
                label="View bookings"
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
              <Text style={[styles.navTitle, { color: palette.ink }]}>Book office hours</Text>
              <View style={{ width: 40 }} />
            </View>

            {/* Clean centered editorial lecturer header */}
            <View style={styles.profileHead}>
              <AvatarBadge name={lecturer.fullName} size={64} round />
              <Text style={[styles.profileName, { color: palette.ink }]}>{lecturer.fullName}</Text>
              <Text style={[styles.profileMeta, { color: palette.muted }]}>
                {lecturer.department}
              </Text>
              <Text style={[styles.profileOffice, { color: palette.muted }]}>
                {lecturer.office}
              </Text>
            </View>

            <SectionHeader title="Day" rightText={`${uniqueDates.length} available`} />
            {loadingSlots ? (
              <ActivityIndicator color={palette.accent} style={{ marginVertical: 24 }} />
            ) : uniqueDates.length === 0 ? (
              <GlassCard>
                <Text style={[styles.emptyText, { color: palette.muted }]}>
                  No open future slots available right now.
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
                          const firstOnDay = slots.find((s) => s.date === d) ?? null;
                          setSelectedSlot(firstOnDay);
                        }}
                        style={[
                          styles.datePill,
                          {
                            backgroundColor: active ? palette.pillActiveBg : palette.surface,
                            borderColor: active ? palette.pillActiveBg : palette.surfaceBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dateWeekday,
                            { color: active ? palette.pillActiveText : palette.muted },
                          ]}
                        >
                          {weekday}
                        </Text>
                        <Text
                          style={[
                            styles.dateNum,
                            { color: active ? palette.pillActiveText : palette.ink },
                          ]}
                        >
                          {dayNum}
                        </Text>
                        <View
                          style={[
                            styles.dateDot,
                            {
                              backgroundColor: active
                                ? palette.pillActiveText
                                : palette.status.APPROVED.dot,
                            },
                          ]}
                        />
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <SectionHeader title="Time" rightText={`${slotsForDate.length} open`} />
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
                            backgroundColor: active ? palette.accent : palette.surface,
                            borderColor: active ? palette.accent : palette.surfaceBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.slotBtnText,
                            { color: active ? '#FFFFFF' : palette.ink },
                          ]}
                        >
                          {formatTimeHM(slot.startTime)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <SectionHeader title="Topic" rightText="Optional" />
                <GlassInput
                  placeholder="What would you like to discuss?"
                  value={reason}
                  onChangeText={setReason}
                />
              </>
            )}

            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={16} color="#E5484D" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          {selectedSlot && (
            <View style={styles.sheetWrap}>
              <GlassCard style={styles.sheetBar} innerStyle={styles.sheetInner} strong>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.sheetDate, { color: palette.muted }]}>
                    {formatShortDate(selectedSlot.date)}
                  </Text>
                  <Text style={[styles.sheetTime, { color: palette.ink }]}>
                    {formatTimeHM(selectedSlot.startTime)} to {formatTimeHM(selectedSlot.endTime)}
                  </Text>
                </View>
                <PrimaryButton
                  label="Confirm"
                  onPress={handleBook}
                  loading={submitting}
                  style={{ width: 136, height: 46 }}
                />
              </GlassCard>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 120,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navTitle: {
    fontFamily: FONT.sans,
    fontSize: 15.5,
    fontWeight: '600',
  },
  profileHead: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  profileName: {
    fontFamily: FONT.serif,
    fontSize: 30,
    letterSpacing: -0.4,
    marginTop: 12,
  },
  profileMeta: {
    fontFamily: FONT.sans,
    fontSize: 14,
    marginTop: 2,
  },
  profileOffice: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
  datesRow: {
    gap: 8,
  },
  datePill: {
    width: 56,
    height: 72,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dateWeekday: {
    fontFamily: FONT.sans,
    fontSize: 11.5,
    fontWeight: '500',
  },
  dateNum: {
    fontFamily: FONT.sans,
    fontSize: 19,
    fontWeight: '700',
  },
  dateDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  slotBtn: {
    width: '31%',
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotBtnText: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    fontWeight: '600',
  },
  emptyText: {
    fontFamily: FONT.sans,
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
    fontFamily: FONT.sans,
    flex: 1,
    color: '#E5484D',
    fontSize: 13,
    fontWeight: '500',
  },
  sheetWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
  },
  sheetBar: {
    borderRadius: 26,
  },
  sheetInner: {
    paddingVertical: 12,
    paddingLeft: 18,
    paddingRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetDate: {
    fontFamily: FONT.sans,
    fontSize: 12,
  },
  sheetTime: {
    fontFamily: FONT.sans,
    fontSize: 15.5,
    fontWeight: '700',
    marginTop: 1,
  },
  confirmSafe: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 52,
    paddingBottom: 26,
  },
  confirmWrap: {
    flex: 1,
    alignItems: 'center',
  },
  orbRingOuter: {
    width: 136,
    height: 136,
  },
  orbRingGlass: {
    width: 136,
    height: 136,
    borderRadius: 68,
  },
  orbRingInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  orbCheckCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmTitle: {
    fontFamily: FONT.serif,
    fontSize: 36,
    letterSpacing: -0.5,
    marginTop: 22,
  },
  confirmSub: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
    maxWidth: 290,
  },
  summaryCard: {
    width: '100%',
    borderRadius: 24,
    marginTop: 24,
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  lecName: {
    fontFamily: FONT.sans,
    fontSize: 16,
    fontWeight: '600',
  },
  lecDept: {
    fontFamily: FONT.sans,
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  summaryCell: {
    width: '46%',
  },
  summaryLabel: {
    fontFamily: FONT.sans,
    fontSize: 12,
  },
  summaryVal: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    fontWeight: '600',
    marginTop: 2,
  },
});
