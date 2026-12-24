export type AppPage =
  | 'login'
  | 'home'
  | 'request'
  | 'driver'
  | 'gps'
  | 'history'
  | 'notifications'
  | 'profile'
  | 'tripDetails'
  | 'payment';

export type UserRole =
  | 'passenger'
  | 'driver'
  | 'admin';

export type NavigationParams = {
  tripId?: string;
};

export type NavigationState = {
  page: AppPage;
  params?: NavigationParams;
};
