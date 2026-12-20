import React, { useCallback, useEffect, useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { LecturerDto } from '../../api/types';
import { AvatarBadge, CoastalCanvas, GlassCard, GlassInput } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';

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
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={[styles.title, { color: palette.ink }]}>Lecturers</Text>
        <Text style={[styles.sub, { color: palette.muted }]}>
          Search by name, department, or research topic
        </Text>

        <GlassInput
          icon="search-outline"
          placeholder="Search lecturers..."
          value={query}
          onChangeText={setQuery}
          style={{ marginTop: 14 }}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          style={{ flexGrow: 0, marginTop: 12, marginBottom: 10 }}
        >
          <Pressable
            onPress={() => setSelectedDept(null)}
            style={[
              styles.chip,
              {
                backgroundColor: !selectedDept ? palette.chipActiveBg : palette.glassBg,
                borderColor: !selectedDept ? palette.chipActiveBg : palette.glassBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: !selectedDept ? palette.chipActiveText : palette.inkSecondary },
              ]}
            >
              All departments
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
                  {dept}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <FlatList
          data={lecturers}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="search-outline" size={30} color={palette.muted} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>No lecturers found</Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                Try clearing your search or choosing another department.
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => navigation.navigate('LecturerBooking', { lecturer: item })}>
              <GlassCard style={styles.card}>
                <View style={styles.row}>
                  <AvatarBadge name={item.fullName} size={50} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.name, { color: palette.ink }]}>{item.fullName}</Text>
                    <Text style={[styles.meta, { color: palette.cobalt }]}>{item.department}</Text>
                    <Text style={[styles.office, { color: palette.muted }]}>{item.office}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={palette.muted} />
                </View>
                {item.biography ? (
                  <Text numberOfLines={2} style={[styles.bio, { color: palette.inkSecondary }]}>
                    {item.biography}
                  </Text>
                ) : null}
                <View style={[styles.footer, { borderTopColor: palette.line }]}>
                  <View style={styles.openDotRow}>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            item.openSlotCount > 0 ? palette.mint : palette.muted,
                        },
                      ]}
                    />
                    <Text style={[styles.openText, { color: palette.inkSecondary }]}>
                      {item.openSlotCount > 0
                        ? `${item.openSlotCount} open slots available`
                        : 'No open slots right now'}
                    </Text>
                  </View>
                  <Text style={[styles.bookCta, { color: palette.cobalt }]}>Book slot</Text>
                </View>
              </GlassCard>
            </Pressable>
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
    paddingVertical: 2,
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
    borderRadius: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  office: {
    fontSize: 12,
    marginTop: 1,
  },
  bio: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  openDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  openText: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  bookCta: {
    fontSize: 13,
    fontWeight: '700',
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
