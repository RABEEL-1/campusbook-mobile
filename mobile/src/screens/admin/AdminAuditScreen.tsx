import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../api/client';
import { AuditLogDto } from '../../api/types';
import { CoastalCanvas, GlassCard } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';
import { formatRelativeTime } from '../../utils/date';

function humanizeDetails(action: string, details: string): string {
  if (action === 'auth.login') return 'Signed in to CampusBook';
  if (action === 'auth.registered') return 'Created a new account';
  return details.replace(/0:0:0:0:0:0:0:1|127\.0\.0\.1/g, 'local session');
}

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
        <Text style={[styles.title, { color: palette.ink }]}>Activity log</Text>

        <FlatList
          data={logs}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
          renderItem={({ item }) => (
            <GlassCard style={styles.card} strong>
              <View style={styles.head}>
                <Text style={[styles.actor, { color: palette.ink }]}>{item.actorName}</Text>
                <Text style={[styles.time, { color: palette.muted }]}>
                  {formatRelativeTime(item.createdAt)}
                </Text>
              </View>
              <Text style={[styles.details, { color: palette.muted }]}>
                {humanizeDetails(item.action, item.details)}
              </Text>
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
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 34,
    letterSpacing: -0.5,
    marginBottom: 14,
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
  actor: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    fontWeight: '600',
  },
  time: {
    fontFamily: FONT.sans,
    fontSize: 11.5,
  },
  details: {
    fontFamily: FONT.sans,
    fontSize: 13,
    lineHeight: 18,
  },
});
