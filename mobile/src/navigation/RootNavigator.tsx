import React from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { CoastalCanvas } from '../components/GlassUI';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { StudentHomeScreen } from '../screens/student/StudentHomeScreen';
import { LecturersDirectoryScreen } from '../screens/student/LecturersDirectoryScreen';
import { LecturerBookingScreen } from '../screens/student/LecturerBookingScreen';
import { StudentBookingsScreen } from '../screens/student/StudentBookingsScreen';
import { LecturerRequestsScreen } from '../screens/lecturer/LecturerRequestsScreen';
import { LecturerSlotsScreen } from '../screens/lecturer/LecturerSlotsScreen';
import { AdminOverviewScreen } from '../screens/admin/AdminOverviewScreen';
import { AdminUsersScreen } from '../screens/admin/AdminUsersScreen';
import { AdminBookingsScreen } from '../screens/admin/AdminBookingsScreen';
import { AdminAuditScreen } from '../screens/admin/AdminAuditScreen';
import { NotificationsScreen } from '../screens/shared/NotificationsScreen';
import { ProfileSettingsScreen } from '../screens/shared/ProfileSettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

type TabIconMap = Record<string, keyof typeof Ionicons.glyphMap>;

function FloatingGlassTabBar({
  state,
  descriptors,
  navigation,
  icons,
  centerRouteName,
}: BottomTabBarProps & {
  icons: TabIconMap;
  centerRouteName?: string;
}) {
  const { palette, isDark } = useTheme();
  const webGlass =
    Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(24px) saturate(170%)', WebkitBackdropFilter: 'blur(24px) saturate(170%)' } as any)
      : null;

  return (
    <View style={styles.tabBarWrap} pointerEvents="box-none">
      <View
        style={[
          styles.tabBarOuter,
          {
            backgroundColor: palette.tabBarBg,
            borderColor: palette.glassBorder,
            shadowColor: isDark ? '#000000' : '#1F388C',
          },
          webGlass,
        ]}
      >
        {Platform.OS !== 'web' && (
          <BlurView
            intensity={40}
            tint={isDark ? 'dark' : 'light'}
            style={[StyleSheet.absoluteFill, { borderRadius: 34, overflow: 'hidden' }]}
          />
        )}
        <View style={styles.tabRow}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label =
              typeof options.tabBarLabel === 'string'
                ? options.tabBarLabel
                : options.title ?? route.name;
            const isFocused = state.index === index;
            const isCenter = centerRouteName === route.name;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            if (isCenter) {
              return (
                <Pressable key={route.key} onPress={onPress} style={styles.centerWrap}>
                  <LinearGradient
                    colors={['#5B82FF', '#2F5BFF']}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={[
                      styles.centerPlus,
                      {
                        borderColor: isDark
                          ? 'rgba(255,255,255,0.16)'
                          : 'rgba(255,255,255,0.75)',
                      },
                    ]}
                  >
                    <Ionicons name="add" size={28} color="#FFFFFF" />
                  </LinearGradient>
                </Pressable>
              );
            }

            const iconName = icons[route.name] || 'ellipse-outline';
            return (
              <Pressable key={route.key} onPress={onPress} style={styles.tabItem}>
                <Ionicons
                  name={iconName}
                  size={21}
                  color={isFocused ? palette.cobalt : palette.muted}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.tabLabel,
                    { color: isFocused ? palette.cobalt : palette.muted },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function StudentTabs() {
  const icons: TabIconMap = {
    Home: 'home-outline',
    Bookings: 'calendar-outline',
    Lecturers: 'add',
    Alerts: 'notifications-outline',
    Profile: 'person-outline',
  };

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <FloatingGlassTabBar {...props} icons={icons} centerRouteName="Lecturers" />
      )}
    >
      <Tab.Screen name="Home" component={StudentHomeScreen} />
      <Tab.Screen name="Bookings" component={StudentBookingsScreen} />
      <Tab.Screen name="Lecturers" component={LecturersDirectoryScreen} options={{ title: 'Book' }} />
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Profile" component={ProfileSettingsScreen} />
    </Tab.Navigator>
  );
}

function LecturerTabs() {
  const icons: TabIconMap = {
    Requests: 'mail-unread-outline',
    Slots: 'add',
    Alerts: 'notifications-outline',
    Profile: 'person-outline',
  };

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <FloatingGlassTabBar {...props} icons={icons} centerRouteName="Slots" />
      )}
    >
      <Tab.Screen name="Requests" component={LecturerRequestsScreen} />
      <Tab.Screen name="Slots" component={LecturerSlotsScreen} options={{ title: 'Hours' }} />
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Profile" component={ProfileSettingsScreen} />
    </Tab.Navigator>
  );
}

function AdminTabs() {
  const icons: TabIconMap = {
    Overview: 'grid-outline',
    Users: 'people-outline',
    Bookings: 'calendar-outline',
    Audit: 'shield-checkmark-outline',
    Profile: 'person-outline',
  };

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingGlassTabBar {...props} icons={icons} />}
    >
      <Tab.Screen name="Overview" component={AdminOverviewScreen} />
      <Tab.Screen name="Users" component={AdminUsersScreen} />
      <Tab.Screen name="Bookings" component={AdminBookingsScreen} />
      <Tab.Screen name="Audit" component={AdminAuditScreen} />
      <Tab.Screen name="Profile" component={ProfileSettingsScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { user, loading, onboarded } = useAuth();
  const { palette } = useTheme();

  if (loading) {
    return (
      <CoastalCanvas>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={palette.cobalt} />
        </View>
      </CoastalCanvas>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            {!onboarded && <Stack.Screen name="Onboarding" component={OnboardingScreen} />}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : user.role === 'STUDENT' ? (
          <>
            <Stack.Screen name="StudentTabs" component={StudentTabs} />
            <Stack.Screen name="LecturerBooking" component={LecturerBookingScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
          </>
        ) : user.role === 'LECTURER' ? (
          <>
            <Stack.Screen name="LecturerTabs" component={LecturerTabs} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="AdminTabs" component={AdminTabs} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 20,
  },
  tabBarOuter: {
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  tabRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  centerWrap: {
    marginTop: -28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPlus: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2F5BFF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 10,
  },
});
