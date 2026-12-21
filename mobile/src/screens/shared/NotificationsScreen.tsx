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
import { FONT } from '../../theme/tokens';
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
            <Text style={[styles.title, { color: palette.ink }]}>Alerts</Text>
          </View>
          {unreadCount > 0 && (
            <Pressable onPress={markAllRead} hitSlop={8}>
              <Text style={[styles.markAll, { color: palette.accent }]}>Mark all read</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.chipsRow}>
          {[
            { key: 'ALL' as const, label: 'All' },
            { key: 'UNREAD' as const, label: `Unread (${unreadCount})` },
          ].map((c) => {
            const active = filter === c.key;
            return (
              <Pressable
                key={c.key}
                onPress={() => setFilter(c.key)}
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
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <FlatList
          data={visible}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="notifications-off-outline" size={30} color={palette.muted} />
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>All caught up</Text>
              <Text style={[styles.emptySub, { color: palette.muted }]}>
                Booking approvals and schedule updates will appear here.
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => markRead(item)}>
              <GlassCard style={styles.notifCard} innerStyle={styles.notifInner} strong={!item.read}>
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: item.read ? 'transparent' : palette.accent },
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
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 34,
    letterSpacing: -0.5,
  },
  markAll: {
    fontFamily: FONT.sans,
    fontSize: 13.5,
    fontWeight: '600',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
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
  list: {
    gap: 10,
    paddingBottom: 120,
  },
  notifCard: {
    borderRadius: 20,
  },
  notifInner: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 7,
  },
  notifMessage: {
    fontFamily: FONT.sans,
    fontSize: 14,
    lineHeight: 20,
  },
  notifTime: {
    fontFamily: FONT.sans,
    fontSize: 12,
    marginTop: 4,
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
