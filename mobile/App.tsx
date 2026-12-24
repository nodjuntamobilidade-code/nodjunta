import React, { useEffect, useState } from 'react';
import { Alert, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import LoginScreen from './src/screens/LoginScreen';
import LoadingScreen from './src/screens/LoadingScreen';
import MainMenuScreen, {
  MenuPage,
} from './src/screens/MainMenuScreen';

import RequestTripScreen from './src/screens/RequestTripScreen';
import DriverPage from './src/components/DriverPage';
import DriverGPSScreen from './src/screens/DriverGPSScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import TripHistoryScreen from './src/screens/TripHistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';

import {
  Session,
  getSession,
  saveSession,
  clearSession,
} from './src/services/session';

import {
  getProfile,
  UserProfile,
} from './src/services/profile';

import { colors } from './src/theme/colors';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<MenuPage>('home');

  useEffect(() => {
    async function restore() {
      try {
        const saved = await getSession();

        if (saved) {
          const userProfile = await getProfile(saved.accessToken);
          setProfile(userProfile);
          setSession(saved);
        }
      } catch {
        await clearSession().catch(() => {});
      } finally {
        setLoading(false);
      }
    }

    restore();
  }, []);

  async function handleLogin(next: Session) {
    setLoading(true);

    try {
      const userProfile = await getProfile(next.accessToken);
      await saveSession(next);

      setProfile(userProfile);
      setSession(next);
      setPage('home');
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar a conta.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await clearSession();
    } catch {
      Alert.alert('Erro', 'Não foi possível limpar a sessão.');
      return;
    }

    setSession(null);
    setProfile(null);
    setPage('home');
  }

  function goHome() {
    setPage('home');
  }

  function renderPage() {
    if (loading) return <LoadingScreen />;

    if (!session || !profile) {
      return <LoginScreen onLogin={handleLogin} />;
    }

    switch (page) {
      case 'request':
        return (
          <RequestTripScreen
            token={session.accessToken}
            passengerId={session.userId}
            onBack={goHome}
            onSuccess={goHome}
          />
        );

      case 'driver':
        return (
          <DriverPage
            token={session.accessToken}
            driverId={session.userId}
            onBack={goHome}
          />
        );

      case 'gps':
        return (
          <DriverGPSScreen
            token={session.accessToken}
            onBack={goHome}
          />
        );

      case 'history':
        return (
          <TripHistoryScreen
            token={session.accessToken}
            onBack={goHome}
          />
        );

      case 'notifications':
        return (
          <NotificationsScreen
            token={session.accessToken}
            onBack={goHome}
          />
        );

      case 'profile':
        return (
          <ProfileScreen
            token={session.accessToken}
            onBack={goHome}
            onLogout={handleLogout}
          />
        );

      default:
        return (
          <MainMenuScreen
            role={profile.role}
            onNavigate={setPage}
          />
        );
    }
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      <StatusBar style="dark" />
      {renderPage()}
    </SafeAreaView>
  );
}
