import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../api/client';
import { Role, UserDto } from '../../api/types';
import {
  AvatarBadge,
  CoastalCanvas,
  GlassCard,
  GlassInput,
  PrimaryButton,
} from '../../components/GlassUI';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../theme/ThemeContext';

const ROLE_FILTERS: (Role | 'ALL')[] = ['ALL', 'STUDENT', 'LECTURER', 'ADMIN'];

export function AdminUsersScreen() {
  const { palette } = useTheme();
  const { user: currentUser } = useAuth();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<Role | 'ALL'>('ALL');
  const [users, setUsers] = useState<UserDto[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await api.adminListUsers(
        query.trim() || undefined,
        roleFilter === 'ALL' ? undefined : roleFilter
      );
      setUsers(res);
    } catch {
      // handled silently
    } finally {
      setRefreshing(false);
    }
  }, [query, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(load, 180);
    return () => clearTimeout(timer);
  }, [load]);

  const toggleStatus = async (target: UserDto) => {
    setBusyId(target.id);
    try {
      const nextStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      await api.adminUpdateUserStatus(target.id, nextStatus);
      await load();
    } catch {
      // ignore
    } finally {
      setBusyId(null);
    }
  };

  return (
    <CoastalCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={[styles.title, { color: palette.ink }]}>Users</Text>
        <Text style={[styles.sub, { color: palette.muted }]}>
          Manage student, lecturer, and administrator accounts
        </Text>

        <GlassInput
          icon="search-outline"
          placeholder="Search name or email..."
          value={query}
          onChangeText={setQuery}
          style={{ marginTop: 12 }}
        />

        <View style={styles.chipsRow}>
          {ROLE_FILTERS.map((r) => {
            const active = roleFilter === r;
            return (
              <Pressable
                key={r}
                onPress={() => setRoleFilter(r)}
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
                  {r === 'ALL' ? 'All' : r.charAt(0) + r.slice(1).toLowerCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <FlatList
          data={users}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
          renderItem={({ item }) => {
            const isSelf = item.id === currentUser?.id;
            const isActive = item.status === 'ACTIVE';
            return (
              <GlassCard style={styles.card}>
                <View style={styles.row}>
                  <AvatarBadge name={item.fullName} size={44} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.name, { color: palette.ink }]}>{item.fullName}</Text>
                    <Text style={[styles.email, { color: palette.muted }]}>{item.email}</Text>
                    <Text style={[styles.roleText, { color: palette.cobalt }]}>
                      {item.role} · {item.status}
                    </Text>
                  </View>
                </View>

                {!isSelf && (
                  <PrimaryButton
                    label={isActive ? 'Deactivate account' : 'Reactivate account'}
                    variant={isActive ? 'decline' : 'approve'}
                    loading={busyId === item.id}
                    onPress={() => toggleStatus(item)}
                    style={{ height: 40, marginTop: 12 }}
                  />
                )}
              </GlassCard>
            );
          }}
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
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    marginBottom: 12,
  },
  chip: {
    flex: 1,
    height: 36,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  list: {
    gap: 10,
    paddingBottom: 124,
  },
  card: {
    borderRadius: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  email: {
    fontSize: 12.5,
    marginTop: 1,
  },
  roleText: {
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 3,
  },
});
