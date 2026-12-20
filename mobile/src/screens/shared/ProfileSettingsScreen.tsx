import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../api/client';
import {
  AvatarBadge,
  CoastalCanvas,
  GlassCard,
  GlassInput,
  PrimaryButton,
  SectionHeader,
} from '../../components/GlassUI';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../theme/ThemeContext';

export function ProfileSettingsScreen() {
  const { palette, isDark, toggleTheme } = useTheme();
  const { user, logout, refreshUser, apiBaseUrl, setApiBaseUrl } = useAuth();

  const [department, setDepartment] = useState(user?.lecturerProfile?.department ?? '');
  const [office, setOffice] = useState(user?.lecturerProfile?.office ?? '');
  const [biography, setBiography] = useState(user?.lecturerProfile?.biography ?? '');
  const [contactEmail, setContactEmail] = useState(
    user?.lecturerProfile?.contactEmail ?? user?.email ?? ''
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [serverDraft, setServerDraft] = useState(apiBaseUrl);
  const [serverSaved, setServerSaved] = useState(false);

  useEffect(() => {
    if (user?.role === 'LECTURER') {
      api
        .getOwnLecturerProfile()
        .then((p) => {
          setDepartment(p.department);
          setOffice(p.office);
          setBiography(p.biography);
          setContactEmail(p.contactEmail);
        })
        .catch(() => {});
    }
  }, [user?.role]);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await api.updateOwnLecturerProfile({
        department: department.trim() || 'General Studies',
        office: office.trim() || 'TBA',
        biography: biography.trim(),
        contactEmail: contactEmail.trim() || user?.email,
      });
      await refreshUser();
      setProfileMsg('Profile saved.');
    } catch (err: any) {
      setProfileMsg(err?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveServer = async () => {
    await setApiBaseUrl(serverDraft);
    setServerSaved(true);
    setTimeout(() => setServerSaved(false), 2000);
  };

  if (!user) return null;

  return (
    <CoastalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.pageTitle, { color: palette.ink }]}>Profile</Text>

          <GlassCard strong>
            <View style={styles.userRow}>
              <AvatarBadge name={user.fullName} size={56} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.userName, { color: palette.ink }]}>{user.fullName}</Text>
                <Text style={[styles.userEmail, { color: palette.muted }]}>{user.email}</Text>
                <View style={[styles.roleBadge, { backgroundColor: palette.chipActiveBg }]}>
                  <Text style={[styles.roleBadgeText, { color: palette.chipActiveText }]}>
                    {user.role}
                  </Text>
                </View>
              </View>
            </View>
          </GlassCard>

          <SectionHeader title="Appearance" />
          <GlassCard>
            <View style={styles.switchRow}>
              <View>
                <Text style={[styles.rowTitle, { color: palette.ink }]}>Dark glass mode</Text>
                <Text style={[styles.rowSub, { color: palette.muted }]}>
                  Switch between Coastal Light and Deep Navy Glass
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#CBD5E1', true: palette.cobalt }}
                thumbColor="#FFFFFF"
              />
            </View>
          </GlassCard>

          {user.role === 'LECTURER' && (
            <>
              <SectionHeader title="Lecturer office details" />
              <GlassCard>
                <View style={{ gap: 10 }}>
                  <GlassInput
                    icon="business-outline"
                    placeholder="Department"
                    value={department}
                    onChangeText={setDepartment}
                  />
                  <GlassInput
                    icon="location-outline"
                    placeholder="Office room"
                    value={office}
                    onChangeText={setOffice}
                  />
                  <GlassInput
                    icon="mail-outline"
                    placeholder="Contact email"
                    value={contactEmail}
                    onChangeText={setContactEmail}
                    autoCapitalize="none"
                  />
                  <GlassInput
                    icon="document-text-outline"
                    placeholder="Short biography & consultation topics"
                    value={biography}
                    onChangeText={setBiography}
                    multiline
                  />
                  {profileMsg && (
                    <Text style={{ color: palette.cobalt, fontSize: 13, fontWeight: '600' }}>
                      {profileMsg}
                    </Text>
                  )}
                  <PrimaryButton
                    label="Save lecturer profile"
                    onPress={handleSaveProfile}
                    loading={savingProfile}
                  />
                </View>
              </GlassCard>
            </>
          )}

          <SectionHeader title="Server connection" />
          <GlassCard>
            <View style={{ gap: 10 }}>
              <GlassInput
                icon="server-outline"
                value={serverDraft}
                onChangeText={setServerDraft}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="http://localhost:8080"
              />
              <PrimaryButton
                label={serverSaved ? 'Server URL saved' : 'Update backend URL'}
                variant="glass"
                onPress={handleSaveServer}
              />
            </View>
          </GlassCard>

          <PrimaryButton
            label="Sign out"
            variant="decline"
            icon="log-out-outline"
            onPress={logout}
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      </SafeAreaView>
    </CoastalCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 124,
    gap: 12,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 13.5,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
    marginTop: 6,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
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
});
