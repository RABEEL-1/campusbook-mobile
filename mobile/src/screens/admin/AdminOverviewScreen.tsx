import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../api/client';
import { AdminDashboardDto } from '../../api/types';
import {
  AvatarBadge,
  CoastalCanvas,
  GlassCard,
  IconGlassButton,
  SectionHeader,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';
import { formatRelativeTime } from '../../utils/date';

function humanizeAuditDetails(action: string, details: string): string {
  if (action === 'auth.login') return 'Signed in to CampusBook';
  if (action === 'auth.registered') return 'Created a new account';
  return details.replace(/0:0:0:0:0:0:0:1|127\.0\.0\.1/g, 'local session');
}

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

  const decided =
    (data?.approvedAppointments ?? 0) +
    (data?.completedAppointments ?? 0) +
    (data?.declinedAppointments ?? 0);
  const approvalRate =
    decided > 0
      ? Math.round(
          (((data?.approvedAppointments ?? 0) + (data?.completedAppointments ?? 0)) / decided) *
            100
        )
      : 100;

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.ink }]}>Overview</Text>
            <View style={styles.headerRight}>
              <IconGlassButton
                icon={isDark ? 'sunny-outline' : 'moon-outline'}
                onPress={toggleTheme}
              />
              <AvatarBadge name="Admin" size={40} round />
            </View>
          </View>

          {/* Editorial 2x2 Hairline Metric Grid (one unified glass surface, not 4 rainbow boxes) */}
          <GlassCard style={styles.metricSheet} innerStyle={{ padding: 0 }} strong>
            <View style={styles.metricRow}>
              <View style={styles.metricCell}>
                <Text style={[styles.metricLabel, { color: palette.muted }]}>Students</Text>
                <Text style={[styles.metricNum, { color: palette.ink }]}>
                  {data?.studentCount ?? 0}
                </Text>
              </View>
              <View style={[styles.vLine, { backgroundColor: palette.hairline }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricLabel, { color: palette.muted }]}>Lecturers</Text>
                <Text style={[styles.metricNum, { color: palette.ink }]}>
                  {data?.lecturerCount ?? 0}
                </Text>
              </View>
            </View>
            <View style={[styles.hLine, { backgroundColor: palette.hairline }]} />
            <View style={styles.metricRow}>
              <View style={styles.metricCell}>
                <Text style={[styles.metricLabel, { color: palette.muted }]}>Bookings</Text>
                <Text style={[styles.metricNum, { color: palette.ink }]}>
                  {data?.totalAppointments ?? 0}
                </Text>
              </View>
              <View style={[styles.vLine, { backgroundColor: palette.hairline }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricLabel, { color: palette.muted }]}>Approval rate</Text>
                <Text style={[styles.metricNum, { color: palette.accent }]}>{approvalRate}%</Text>
              </View>
            </View>
          </GlassCard>

          <SectionHeader title="Registration policy" />
          <GlassCard strong>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: palette.ink }]}>
                  Allow self-registration
                </Text>
                <Text style={[styles.rowSub, { color: palette.muted }]}>
                  Students and lecturers can sign up directly in the app
                </Text>
              </View>
              <Switch
                value={data?.allowSelfRegistration ?? true}
                onValueChange={toggleSelfReg}
                trackColor={{ false: '#CBD5E1', true: palette.accent }}
                thumbColor="#FFFFFF"
              />
            </View>
          </GlassCard>

          <SectionHeader
            title="Recent activity"
            actionLabel="Full log"
            onAction={() => navigation.navigate('Audit')}
          />
          <GlassCard style={styles.auditSheet} innerStyle={{ padding: 0 }} strong>
            {(data?.recentAuditLogs ?? []).slice(0, 5).map((log, idx, arr) => (
              <View
                key={log.id}
                style={[
                  styles.auditRow,
                  idx < arr.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: palette.hairline,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.auditActor, { color: palette.ink }]}>{log.actorName}</Text>
                  <Text style={[styles.auditDetails, { color: palette.muted }]} numberOfLines={1}>
                    {humanizeAuditDetails(log.action, log.details)}
                  </Text>
                </View>
                <Text style={[styles.auditTime, { color: palette.muted }]}>
                  {formatRelativeTime(log.createdAt)}
                </Text>
              </View>
            ))}
          </GlassCard>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 34,
    letterSpacing: -0.5,
  },
  metricSheet: {
    borderRadius: 24,
  },
  metricRow: {
    flexDirection: 'row',
  },
  metricCell: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  vLine: {
    width: 1,
  },
  hLine: {
    height: 1,
  },
  metricLabel: {
    fontFamily: FONT.sans,
    fontSize: 13,
  },
  metricNum: {
    fontFamily: FONT.sans,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.8,
    marginTop: 6,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowTitle: {
    fontFamily: FONT.sans,
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
  auditSheet: {
    borderRadius: 22,
  },
  auditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 12,
  },
  auditActor: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    fontWeight: '600',
  },
  auditDetails: {
    fontFamily: FONT.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
  auditTime: {
    fontFamily: FONT.sans,
    fontSize: 11.5,
  },
});
