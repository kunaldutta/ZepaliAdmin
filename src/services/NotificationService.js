import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { PermissionsAndroid, Platform } from 'react-native';

/* =========================
   REQUEST PERMISSION
========================= */
export async function requestUserPermission() {
  if (Platform.OS === 'android') {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
  }

  const authStatus = await messaging().requestPermission();

  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log('✅ Notification permission granted');
  }
}

/* =========================
   GET FCM TOKEN
========================= */
export async function getFCMToken() {

  await messaging().registerDeviceForRemoteMessages();

  const token = await messaging().getToken();

  console.log('FCM Token:', token);
  
  console.log('🔥 FCM Token:', token);
  return token;
}

/* =========================
   CREATE CHANNEL (IMPORTANT)
========================= */
async function createChannel() {
  await notifee.createChannel({
    id: 'default',
    name: 'Default Channel',
    importance: AndroidImportance.HIGH,
  });
}

/* =========================
   FOREGROUND + CLICK HANDLER
========================= */
export function notificationListener(navigation) {

  // ✅ Create channel once
  createChannel();

  /* =========================
     FOREGROUND MESSAGE
  ========================= */
  messaging().onMessage(async remoteMessage => {
    console.log('🔥 Foreground:', remoteMessage);

    const title = String(
      remoteMessage?.notification?.title ||
      remoteMessage?.data?.title ||
      'Notification'
    );

    const body = String(
      remoteMessage?.notification?.body ||
      remoteMessage?.data?.body ||
      ''
    );

    await notifee.displayNotification({
      title,
      body,
      data: remoteMessage.data,

      android: {
        channelId: 'default',
        smallIcon: 'ic_notification', // ✅ MUST EXIST
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
        },
      },
    });
  });

  /* =========================
     BACKGROUND CLICK
  ========================= */
  messaging().onNotificationOpenedApp(remoteMessage => {
    console.log('👉 Opened from background:', remoteMessage);

    const screen = remoteMessage?.data?.screen;
    if (screen && navigation) {
      navigation.navigate(screen);
    }
  });

  /* =========================
     QUIT STATE CLICK
  ========================= */
  messaging()
    .getInitialNotification()
    .then(remoteMessage => {
      if (remoteMessage) {
        console.log('👉 Opened from quit state:', remoteMessage);

        const screen = remoteMessage?.data?.screen;
        if (screen && navigation) {
          navigation.navigate(screen);
        }
      }
    });

  /* =========================
     NOTIFEE CLICK (FOREGROUND)
  ========================= */
  notifee.onForegroundEvent(({ type, detail }) => {
    if (type === 1) { // EventType.PRESS
      const data = detail.notification?.data;

      console.log('🔥 CLICK DATA:', data);

      if (data?.screen && navigation) {
        navigation.navigate(data.screen);
      }
    }
  });
}

/* =========================
   BACKGROUND HANDLER
========================= */
export async function backgroundHandler() {
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('🔥 Background:', remoteMessage);
  });
}