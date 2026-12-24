
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerNotifications() {
  if (!Device.isDevice) {
    return null;
  }

  const existing =
    await Notifications.getPermissionsAsync();

  let status = existing.status;

  if (status !== 'granted') {
    const requested =
      await Notifications.requestPermissionsAsync();

    status = requested.status;
  }

  if (status !== 'granted') {
    return null;
  }

  const token =
    await Notifications.getExpoPushTokenAsync();

  return token.data;
}

export async function sendLocalNotification(
  title: string,
  body: string
) {
  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
    },
    trigger: null,
  });
}
