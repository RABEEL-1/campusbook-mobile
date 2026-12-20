import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { NotificationDto } from '../../api/types';
import { CoastalCanvas, GlassCard, IconGlassButton } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { formatRelativeTime } from '../../utils/date';

export function NotificationsScreen({ navigation }: { navigation: any }) {
  const { palette } = useTheme();
  const [items, setItems] = useState<NotificationDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.listNotifications();
      setItems(res.items);
      setUnreadCount(res.unreadCount);
    } catch {
      // handled silently on pull refresh
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const markRead = async (item: NotificationDto) => {
    if (!item.read) {
      try {
        await api.markNotificationRead(item.id);
        setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {}
    }
  };

  const markAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {}
  };

  const visible = filter === 'UNREAD' ? items.filter((i) => !i.read) : items;

  return (
    <CoastalCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {navigation.canGoBack() && (
              <IconGlassButton icon="chevron-back" onPress={() => navigation.goBack()} />
            )}
            <View>
              <Text style={[styles.title, { color: palette.ink }]}>Notifications</Text>
              <Text style={[styles.sub, { color: palette.muted }]}>
                {unreadCount} unread
              </Text>
            </View>
          </View>
          {unreadCount > 0 && (
            <Pressable onPress={markAllRead} hitSlop={8}>
              <Text style={[styles.markAll, { color: palette.cobalt }]}>Mark all read</Text>
            </Pressable>
          )}
        </View>

        <GlassCard style={styles.segCard}>
          <View style={styles.segRow}>
            {(['ALL', 'UNREAD'] as const).map((tab) => {
              const active = filter === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setFilter(tab)}
                  style={[styles.segBtn, active && { backgroundColor: palette.chipActiveBg }]}
                >
                  <Text
                    style={[
                      styles.segText,
                      { color: active ? palette.chipActiveText : palette.muted },
                    ]}
                  >
                    {tab === 'ALL' ? `All (${items.length})` : `Unread (${unreadCount})`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        <FlatList
          data={visible}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="notifications-off-outline" size={32} color={palette.muted} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>All caught up</Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                Booking approvals, cancellations, and reminders will appear here.
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => markRead(item)}>
              <GlassCard style={styles.notifCard} strong={!item.read}>
                <View style={styles.notifRow}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: item.read ? 'transparent' : palette.cobalt },
                    ]}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.notifMessage,
                        { color: palette.ink, fontWeight: item.read ? '400' : '600' },
                      ]}
                    >
                      {item.message}
                    </Text>
                    <Text style={[styles.notifTime, { color: palette.muted }]}>
                      {formatRelativeTime(item.createdAt)}
                    </Text>
                  </View>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  sub: {
    fontSize: 13,
  },
  markAll: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  segCard: {
    borderRadius: 18,
    marginBottom: 12,
  },
  segRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segBtn: {
    flex: 1,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  list: {
    gap: 10,
    paddingBottom: 120,
  },
  notifCard: {
    borderRadius: 20,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  notifMessage: {
    fontSize: 14.5,
    lineHeight: 20,
  },
  notifTime: {
    fontSize: 12,
    marginTop: 4,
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
