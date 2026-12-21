import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { LecturerDto } from '../../api/types';
import { AvatarBadge, CoastalCanvas, GlassCard, GlassInput } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';

export function LecturersDirectoryScreen({ navigation }: { navigation: any }) {
  const { palette } = useTheme();
  const [query, setQuery] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [lecturers, setLecturers] = useState<LecturerDto[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [depts, list] = await Promise.all([
        api.listDepartments(),
        api.listLecturers(query.trim() || undefined, selectedDept || undefined),
      ]);
      setDepartments(depts);
      setLecturers(list);
    } catch {
      // keep previous list
    } finally {
      setRefreshing(false);
    }
  }, [query, selectedDept]);

  useEffect(() => {
    const timer = setTimeout(load, 180);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        >
          <Text style={[styles.title, { color: palette.ink }]}>Lecturers</Text>

          <GlassInput
            icon="search-outline"
            placeholder="Search by name or department"
            value={query}
            onChangeText={setQuery}
            style={{ marginTop: 10 }}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
            style={{ flexGrow: 0, marginTop: 12, marginBottom: 14 }}
          >
            <Pressable
              onPress={() => setSelectedDept(null)}
              style={[
                styles.chip,
                {
                  backgroundColor: !selectedDept ? palette.pillActiveBg : palette.surface,
                  borderColor: !selectedDept ? palette.pillActiveBg : palette.surfaceBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: !selectedDept ? palette.pillActiveText : palette.inkSecondary },
                ]}
              >
                All
              </Text>
            </Pressable>
            {departments.map((dept) => {
              const active = selectedDept === dept;
              return (
                <Pressable
                  key={dept}
                  onPress={() => setSelectedDept(active ? null : dept)}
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
                    {dept}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Unified frosted directory sheet (Linear / Revolut Contacts style) */}
          {lecturers.length === 0 ? (
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="search-outline" size={28} color={palette.muted} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>No matching lecturers</Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                Clear your search or choose another department.
              </Text>
            </GlassCard>
          ) : (
            <GlassCard style={styles.sheet} innerStyle={{ padding: 0 }} strong>
              {lecturers.map((item, idx) => (
                <Pressable
                  key={item.id}
                  onPress={() => navigation.navigate('LecturerBooking', { lecturer: item })}
                  style={[
                    styles.row,
                    idx < lecturers.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: palette.hairline,
                    },
                  ]}
                >
                  <AvatarBadge name={item.fullName} size={48} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.name, { color: palette.ink }]}>{item.fullName}</Text>
                    <Text style={[styles.dept, { color: palette.muted }]} numberOfLines={1}>
                      {item.department}
                    </Text>
                    <View style={styles.availRow}>
                      <View
                        style={[
                          styles.availDot,
                          {
                            backgroundColor:
                              item.openSlotCount > 0
                                ? palette.status.APPROVED.dot
                                : palette.muted,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.availText,
                          {
                            color:
                              item.openSlotCount > 0
                                ? palette.status.APPROVED.text
                                : palette.muted,
                          },
                        ]}
                      >
                        {item.openSlotCount > 0
                          ? `${item.openSlotCount} slots open`
                          : 'Fully booked'}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={17} color={palette.muted} />
                </Pressable>
              ))}
            </GlassCard>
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
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 34,
    letterSpacing: -0.5,
  },
  chipsRow: {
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
  sheet: {
    borderRadius: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  name: {
    fontFamily: FONT.sans,
    fontSize: 15.5,
    fontWeight: '600',
  },
  dept: {
    fontFamily: FONT.sans,
    fontSize: 13,
    marginTop: 2,
  },
  availRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },
  availDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  availText: {
    fontFamily: FONT.sans,
    fontSize: 12,
    fontWeight: '600',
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
