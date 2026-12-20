import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../api/client';
import { AdminDashboardDto } from '../../api/types';
import {
  CoastalCanvas,
  GlassCard,
  HeroGlassCard,
  IconGlassButton,
  SectionHeader,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { formatRelativeTime } from '../../utils/date';

export function AdminOverviewScreen({ navigation }: { navigation: any }) {
  const { palette, isDark, toggleTheme } = useTheme();
  const [data, setData] = useState<AdminDashboardDto | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.adminDashboard();
      setData(res);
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

  const toggleSelfReg = async (value: boolean) => {
    try {
      await api.adminUpdateSettings(value);
      setData((prev) => (prev ? { ...prev, allowSelfRegistration: value } : prev));
    } catch {}
  };

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        >
          <View style={styles.header}>
            <View>
              <Text style={[styles.sub, { color: palette.muted }]}>Administrator</Text>
              <Text style={[styles.title, { color: palette.ink }]}>Overview</Text>
            </View>
            <IconGlassButton
              icon={isDark ? 'sunny-outline' : 'moon-outline'}
              onPress={toggleTheme}
            />
          </View>

          <HeroGlassCard>
            <Text style={styles.heroEyebrow}>CampusBook platform</Text>
            <Text style={styles.heroBig}>{data?.totalAppointments ?? 0} total bookings</Text>
            <View style={styles.heroStats}>
              <Text style={styles.heroStatText}>
                {data?.pendingAppointments ?? 0} pending
              </Text>
              <Text style={styles.heroStatText}>
                {data?.approvedAppointments ?? 0} approved
              </Text>
              <Text style={styles.heroStatText}>
                {data?.completedAppointments ?? 0} completed
              </Text>
            </View>
          </HeroGlassCard>

          <View style={styles.bentoGrid}>
            <GlassCard style={styles.bentoTile}>
              <Text style={[styles.num, { color: palette.ink }]}>{data?.totalUsers ?? 0}</Text>
              <Text style={[styles.label, { color: palette.muted }]}>Total users</Text>
            </GlassCard>
            <GlassCard style={styles.bentoTile}>
              <Text style={[styles.num, { color: palette.cobalt }]}>{data?.studentCount ?? 0}</Text>
              <Text style={[styles.label, { color: palette.muted }]}>Students</Text>
            </GlassCard>
            <GlassCard style={styles.bentoTile}>
              <Text style={[styles.num, { color: palette.violet }]}>{data?.lecturerCount ?? 0}</Text>
              <Text style={[styles.label, { color: palette.muted }]}>Lecturers</Text>
            </GlassCard>
            <GlassCard style={styles.bentoTile}>
              <Text style={[styles.num, { color: palette.status.APPROVED.text }]}>
                {data?.activeUsers ?? 0}
              </Text>
              <Text style={[styles.label, { color: palette.muted }]}>Active accounts</Text>
            </GlassCard>
          </View>

          <SectionHeader title="System policy" />
          <GlassCard>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: palette.ink }]}>
                  Allow self-registration
                </Text>
                <Text style={[styles.rowSub, { color: palette.muted }]}>
                  Let students and lecturers create accounts from the app
                </Text>
              </View>
              <Switch
                value={data?.allowSelfRegistration ?? true}
                onValueChange={toggleSelfReg}
                trackColor={{ false: '#CBD5E1', true: palette.cobalt }}
                thumbColor="#FFFFFF"
              />
            </View>
          </GlassCard>

          <SectionHeader
            title="Recent activity"
            actionLabel="Full audit"
            onAction={() => navigation.navigate('Audit')}
          />
          <View style={{ gap: 10 }}>
            {(data?.recentAuditLogs ?? []).slice(0, 6).map((log) => (
              <GlassCard key={log.id} style={styles.auditCard}>
                <View style={styles.auditHead}>
                  <Text style={[styles.auditAction, { color: palette.cobalt }]}>{log.action}</Text>
                  <Text style={[styles.auditTime, { color: palette.muted }]}>
                    {formatRelativeTime(log.createdAt)}
                  </Text>
                </View>
                <Text style={[styles.auditDetails, { color: palette.ink }]}>
                  {log.actorName}: {log.details}
                </Text>
              </GlassCard>
            ))}
          </View>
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
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sub: {
    fontSize: 13,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
    fontWeight: '600',
  },
  heroBig: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 6,
  },
  heroStats: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 12,
  },
  heroStatText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '600',
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  bentoTile: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 22,
  },
  num: {
    fontSize: 26,
    fontWeight: '800',
  },
  label: {
    fontSize: 12.5,
    marginTop: 2,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  auditCard: {
    borderRadius: 18,
  },
  auditHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  auditAction: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  auditTime: {
    fontSize: 11.5,
  },
  auditDetails: {
    fontSize: 13.5,
    lineHeight: 19,
  },
});
