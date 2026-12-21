import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CoastalCanvas, GlassCard, GlassInput, PrimaryButton } from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { FONT } from '../../theme/tokens';

const DEMO_ACCOUNTS = [
  { label: 'Student', email: 'ama.serwaa@student.edu', password: 'Password123!' },
  { label: 'Lecturer', email: 'k.mensah@university.edu', password: 'Password123!' },
  { label: 'Admin', email: 'admin@university.edu', password: 'Password123!' },
] as const;

export function LoginScreen({ navigation }: { navigation: any }) {
  const { palette } = useTheme();
  const { login, apiBaseUrl, setApiBaseUrl } = useAuth();
  const [email, setEmail] = useState('ama.serwaa@student.edu');
  const [password, setPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showServerBox, setShowServerBox] = useState(false);
  const [serverDraft, setServerDraft] = useState(apiBaseUrl);

  const selectDemo = (idx: number) => {
    setSelectedRoleIdx(idx);
    setEmail(DEMO_ACCOUNTS[idx].email);
    setPassword(DEMO_ACCOUNTS[idx].password);
    setError(null);
  };

  const handleLogin = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your university email and password.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const saveServer = async () => {
    await setApiBaseUrl(serverDraft);
    setShowServerBox(false);
  };

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.brandMark, { color: palette.accent }]}>CampusBook</Text>
            <Text style={[styles.title, { color: palette.ink }]}>Sign in</Text>
            <Text style={[styles.subtitle, { color: palette.muted }]}>
              Use your university email to manage office hours.
            </Text>

            <View style={styles.form}>
              <GlassInput
                icon="mail-outline"
                placeholder="University email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <GlassInput
                icon="lock-closed-outline"
                rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                onRightPress={() => setShowPassword((v) => !v)}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />

              {error && (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle-outline" size={16} color="#E5484D" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <PrimaryButton label="Sign in" onPress={handleLogin} loading={loading} />
            </View>

            <GlassCard style={styles.roleCard} innerStyle={{ padding: 12 }}>
              <Text style={[styles.roleLabel, { color: palette.muted }]}>Demo accounts</Text>
              <View style={styles.segRow}>
                {DEMO_ACCOUNTS.map((acc, idx) => {
                  const active = idx === selectedRoleIdx;
                  return (
                    <Pressable
                      key={acc.label}
                      onPress={() => selectDemo(idx)}
                      style={[
                        styles.segBtn,
                        active && { backgroundColor: palette.pillActiveBg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.segText,
                          { color: active ? palette.pillActiveText : palette.muted },
                        ]}
                      >
                        {acc.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </GlassCard>

            <Pressable
              onPress={() => setShowServerBox((v) => !v)}
              style={styles.serverToggle}
              hitSlop={8}
            >
              <Ionicons name="server-outline" size={13} color={palette.muted} />
              <Text style={[styles.serverToggleText, { color: palette.muted }]}>
                {apiBaseUrl}
              </Text>
            </Pressable>

            {showServerBox && (
              <GlassCard style={styles.serverCard}>
                <GlassInput
                  icon="globe-outline"
                  value={serverDraft}
                  onChangeText={setServerDraft}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="http://192.168.1.10:8080"
                />
                <PrimaryButton
                  label="Save server URL"
                  variant="glass"
                  onPress={saveServer}
                  style={{ marginTop: 10 }}
                />
              </GlassCard>
            )}

            <View style={styles.footerRow}>
              <Text style={[styles.footerText, { color: palette.muted }]}>New to CampusBook? </Text>
              <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
                <Text style={[styles.footerLink, { color: palette.accent }]}>Create account</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 56,
    paddingBottom: 28,
  },
  brandMark: {
    fontFamily: FONT.sans,
    fontSize: 13.5,
    fontWeight: '600',
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 42,
    letterSpacing: -0.6,
    marginTop: 6,
  },
  subtitle: {
    fontFamily: FONT.sans,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  form: {
    gap: 12,
    marginTop: 28,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(229, 72, 77, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(229, 72, 77, 0.25)',
  },
  errorText: {
    fontFamily: FONT.sans,
    flex: 1,
    color: '#E5484D',
    fontSize: 13,
    fontWeight: '500',
  },
  roleCard: {
    marginTop: 24,
    borderRadius: 18,
  },
  roleLabel: {
    fontFamily: FONT.sans,
    fontSize: 12,
    marginBottom: 8,
  },
  segRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segBtn: {
    flex: 1,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: {
    fontFamily: FONT.sans,
    fontSize: 13,
    fontWeight: '600',
  },
  serverToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 18,
  },
  serverToggleText: {
    fontFamily: FONT.sans,
    fontSize: 12,
  },
  serverCard: {
    marginTop: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingTop: 28,
  },
  footerText: {
    fontFamily: FONT.sans,
    fontSize: 14,
  },
  footerLink: {
    fontFamily: FONT.sans,
    fontSize: 14,
    fontWeight: '600',
  },
});
