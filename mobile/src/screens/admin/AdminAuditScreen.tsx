import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../api/client';
import { AuditLogDto } from '../../api/types';
import { CoastalCanvas, GlassCard } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { formatRelativeTime } from '../../utils/date';

export function AdminAuditScreen() {
  const { palette } = useTheme();
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.adminListAudit(60);
      setLogs(res);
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

  return (
    <CoastalCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={[styles.title, { color: palette.ink }]}>Audit trail</Text>
        <Text style={[styles.sub, { color: palette.muted }]}>
          Every sign-in, booking decision, and admin policy change
        </Text>

        <FlatList
          data={logs}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
          renderItem={({ item }) => (
            <GlassCard style={styles.card}>
              <View style={styles.head}>
                <Text style={[styles.action, { color: palette.cobalt }]}>{item.action}</Text>
                <Text style={[styles.time, { color: palette.muted }]}>
                  {formatRelativeTime(item.createdAt)}
                </Text>
              </View>
              <Text style={[styles.actor, { color: palette.ink }]}>
                {item.actorName} ({item.actorRole})
              </Text>
              <Text style={[styles.details, { color: palette.inkSecondary }]}>{item.details}</Text>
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
    marginBottom: 12,
  },
  list: {
    gap: 10,
    paddingBottom: 124,
  },
  card: {
    borderRadius: 20,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  action: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  time: {
    fontSize: 11.5,
  },
  actor: {
    fontSize: 14,
    fontWeight: '600',
  },
  details: {
    fontSize: 13,
    marginTop: 3,
    lineHeight: 18,
  },
});
