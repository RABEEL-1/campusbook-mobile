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
import {
  CoastalCanvas,
  GlassCard,
  GlassInput,
  IconGlassButton,
  PrimaryButton,
} from '../../components/GlassUI';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { FONT } from '../../theme/tokens';

export function RegisterScreen({ navigation }: { navigation: any }) {
  const { palette } = useTheme();
  const { register } = useAuth();
  const [role, setRole] = useState<'STUDENT' | 'LECTURER'>('STUDENT');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [office, setOffice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setError(null);
    if (!fullName.trim() || !email.trim() || password.length < 8) {
      setError('Enter your full name, valid email, and a password of at least 8 characters.');
      return;
    }
    if (role === 'LECTURER' && !department.trim()) {
      setError('Enter your department for a lecturer account.');
      return;
    }
    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        department: role === 'LECTURER' ? department.trim() : undefined,
        office: role === 'LECTURER' ? office.trim() : undefined,
      });
    } catch (err: any) {
      setError(err?.message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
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
            <View style={styles.topRow}>
              <IconGlassButton icon="chevron-back" onPress={() => navigation.goBack()} />
            </View>

            <Text style={[styles.title, { color: palette.ink }]}>Create account</Text>
            <Text style={[styles.subtitle, { color: palette.muted }]}>
              Book or manage university office hours in seconds.
            </Text>

            <GlassCard style={styles.roleSwitchCard} innerStyle={{ padding: 4 }}>
              <View style={styles.segRow}>
                {(['STUDENT', 'LECTURER'] as const).map((item) => {
                  const active = role === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setRole(item)}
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
                        {item === 'STUDENT' ? 'Student' : 'Lecturer'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </GlassCard>

            <View style={styles.form}>
              <GlassInput
                icon="person-outline"
                placeholder="Full name"
                value={fullName}
                onChangeText={setFullName}
              />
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
                placeholder="Password (min. 8 characters)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              {role === 'LECTURER' && (
                <>
                  <GlassInput
                    icon="business-outline"
                    placeholder="Department"
                    value={department}
                    onChangeText={setDepartment}
                  />
                  <GlassInput
                    icon="location-outline"
                    placeholder="Office room (optional)"
                    value={office}
                    onChangeText={setOffice}
                  />
                </>
              )}

              {error && (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle-outline" size={16} color="#E5484D" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <PrimaryButton label="Create account" onPress={handleRegister} loading={loading} />
            </View>

            <View style={styles.footerRow}>
              <Text style={[styles.footerText, { color: palette.muted }]}>Already registered? </Text>
              <Pressable onPress={() => navigation.replace('Login')} hitSlop={8}>
                <Text style={[styles.footerLink, { color: palette.accent }]}>Sign in</Text>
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
    paddingTop: 10,
    paddingBottom: 30,
  },
  topRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  title: {
    fontFamily: FONT.serif,
    fontSize: 38,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FONT.sans,
    fontSize: 14.5,
    marginTop: 6,
  },
  roleSwitchCard: {
    marginTop: 20,
    borderRadius: 15,
  },
  segRow: {
    flexDirection: 'row',
    gap: 4,
  },
  segBtn: {
    flex: 1,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: {
    fontFamily: FONT.sans,
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
    gap: 12,
    marginTop: 16,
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
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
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
