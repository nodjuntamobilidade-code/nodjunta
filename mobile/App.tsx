import React, {
  useEffect,
  useState,
} from 'react';

import LoginScreen from './src/screens/LoginScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import LoadingScreen from './src/screens/LoadingScreen';
import MainMenuScreen, {
  MenuPage,
} from './src/screens/MainMenuScreen';

import RequestTripScreen from './src/screens/RequestTripScreen';
import DriverScreen from './src/screens/DriverScreen';
import DriverGPSScreen from './src/screens/DriverGPSScreen';
import TripHistoryScreen from './src/screens/TripHistoryScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

import ActiveTripsScreen from './src/screens/ActiveTripsScreen';
import TripLocationScreen from './src/screens/TripLocationScreen';
import TripDetailsViewScreen from './src/screens/TripDetailsViewScreen';
import PaymentScreen from './src/screens/PaymentScreen';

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

type AppPage =
  | MenuPage
  | 'tripDetails'
  | 'payment';

export default function App() {
  const [session, setSession] =
    useState<Session | null>(null);

  const [profile, setProfile] =
    useState<UserProfile | null>(null);

  const [loading, setLoading] = useState(true);

  const [authPage, setAuthPage] =
    useState<'login' | 'forgotPassword'>('login');

  const [page, setPage] =
    useState<AppPage>('home');

  const [selectedTripId, setSelectedTripId] =
    useState<string | null>(null);

  useEffect(() => {
    async function restoreSession() {
      try {
        const saved = await getSession();

        if (saved) {
          const userProfile = await getProfile(
            saved.accessToken
          );

          setSession(saved);
          setProfile(userProfile);
        }
      } catch (error) {
        console.error(
          'Erro ao restaurar sessão:',
          error
        );

        await clearSession();
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function handleLogin(
    newSession: Session
  ) {
    try {
      setLoading(true);

      const userProfile = await getProfile(
        newSession.accessToken
      );

      await saveSession(newSession);

      setSession(newSession);
      setProfile(userProfile);
      setPage('home');
    } catch (error) {
      console.error('Erro no login:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await clearSession();

    setSession(null);
    setProfile(null);
    setSelectedTripId(null);
    setPage('home');
  }

  function goHome() {
    setSelectedTripId(null);
    setPage('home');
  }

  function openTripDetails(tripId: string) {
    setSelectedTripId(tripId);
    setPage('tripDetails');
  }

  function openTripLocation(tripId: string) {
    setSelectedTripId(tripId);
    setPage('tripLocation');
  }

  function openPayment(tripId: string) {
    setSelectedTripId(tripId);
    setPage('payment');
  }

  function backToActiveTrips() {
    setSelectedTripId(null);
    setPage('active');
  }

  function backToDetails() {
    setPage('tripDetails');
  }

  if (loading) {
    return <LoadingScreen />;
  }

  if (!session || !profile) {
    if (authPage === 'forgotPassword') {
      return (
        <ForgotPasswordScreen
          onBack={() => setAuthPage('login')}
        />
      );
    }

    return (
      <LoginScreen
        onLogin={handleLogin}
        onForgotPassword={() => setAuthPage('forgotPassword')}
      />
    );
  }

  const token = session.accessToken;
  const userId = session.userId;

  switch (page) {
    case 'request':
      return (
        <RequestTripScreen
          token={token}
          passengerId={userId}
          onBack={goHome}
          onSuccess={backToActiveTrips}
        />
      );

    case 'driver':
      return (
        <DriverScreen
          token={token}
          driverId={userId}
          onBack={goHome}
        />
      );

    case 'gps':
      return (
        <DriverGPSScreen
          token={token}
          onBack={goHome}
        />
      );

    case 'active':
      return (
        <ActiveTripsScreen
          token={token}
          onBack={goHome}
          onOpenDetails={openTripDetails}
        />
      );

    case 'tripDetails':
      if (!selectedTripId) {
        return (
          <ActiveTripsScreen
            token={token}
            onBack={goHome}
            onOpenDetails={openTripDetails}
          />
        );
      }

      return (
        <TripDetailsViewScreen
          token={token}
          tripId={selectedTripId}
          onBack={backToActiveTrips}
          onOpenLocation={openTripLocation}
          onOpenPayment={openPayment}
        />
      );

    case 'tripLocation':
      if (!selectedTripId) {
        return (
          <ActiveTripsScreen
            token={token}
            onBack={goHome}
            onOpenDetails={openTripDetails}
          />
        );
      }

      return (
        <TripLocationScreen
          token={token}
          tripId={selectedTripId}
          onBack={backToDetails}
        />
      );

    case 'payment':
      if (!selectedTripId) {
        return (
          <ActiveTripsScreen
            token={token}
            onBack={goHome}
            onOpenDetails={openTripDetails}
          />
        );
      }

      return (
        <PaymentScreen
          token={token}
          tripId={selectedTripId}
          onBack={backToDetails}
        />
      );

    case 'history':
      return (
        <TripHistoryScreen
          token={token}
          onBack={goHome}
        />
      );

    case 'notifications':
      return (
        <NotificationsScreen
          token={token}
          onBack={goHome}
        />
      );

    case 'profile':
      return (
        <ProfileScreen
          profile={profile}
          onBack={goHome}
          onLogout={handleLogout}
        />
      );

    default:
      return (
        <MainMenuScreen
          role={profile.role}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
  }
}
