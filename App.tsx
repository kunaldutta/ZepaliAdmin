import React, {JSX, useEffect, useRef} from 'react';
import {StatusBar, StyleSheet, useColorScheme} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

// Screens
import Login from './src/Screens/Login';
import SignUp from './src/Screens/SignUp';
import MainTabs from './src/navigation/MainTabs';
import AddProduct from './src/Screens/Product/AddProduct';
import AddProductColor from './src/Screens/Product/AddProductColor';
import ProductDetailScreen from './src/Screens/Product/ProductDetailScreen';
import CategoryPopup from './src/Components/CategoryPopup';
import EditProduct from './src/Screens/Product/EditProduct';
import CategoryScreen from './src/Screens/Categories/CategoryScreen';
import TicketBooking from './src/Screens/TicketBooking/TicketBooking';
import AddRouteScreen from './src/Screens/TicketBooking/AddRouteScreen';
import AddBusScreen from './src/Screens/TicketBooking/AddBusScreen';
import AddOperatorScreen from './src/Screens/TicketBooking/AddOperatorScreen';
import AddScheduleScreen from './src/Screens/TicketBooking/AddScheduleScreen';
import ManageAccessScreen from './src/Screens/ManageAccess/ManageAccessScreen';
import BusSchedulesScreen from './src/Screens/TicketBooking/BusSchedulesScreen';
import AdminBookingsScreen from './src/Screens/TicketBooking/AdminBookingsScreen';
import BusListScreen from './src/Screens/TicketBooking/BusListScreen';
import RechargeScreen from './src/Screens/Rechages/RechargeScreen';
import AssignOfferScreen from './src/Screens/Offers/AssignOfferScreen';
import AddOfferScreen from './src/Screens/Offers/AddOfferScreen'
import AdminOrderListScreen from './src/Screens/Orders/AdminOrderListScreen';
import AdminOrderDetailsScreen from './src/Screens/Orders/AdminOrderDetailsScreen';

// Firebase + Notifee
import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';
import PrinterScreen from './src/Screens/Printer/PrinterScreen';


// Notification Service
import {
  requestUserPermission,
  getFCMToken,
} from './src/services/NotificationService';

const Stack = createNativeStackNavigator();

function App(): JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  // ✅ Prevent duplicate notifications
  const lastMessageId = useRef<string | null>(null);

  /* =========================
     INITIAL SETUP
  ========================= */
  useEffect(() => {
    requestUserPermission();
    getFCMToken();

    // Background handler
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('📩 Background:', remoteMessage);
    });
  }, []);

  /* =========================
     NOTIFEE SETUP + FOREGROUND
  ========================= */
  useEffect(() => {
    async function setup() {
      await notifee.createChannel({
        id: 'default',
        name: 'Default',
        importance: AndroidImportance.HIGH,
      });
    }

    setup();

    const unsubscribe = messaging().onMessage(async remoteMessage => {

      try {
        // ✅ Prevent duplicate
        if (lastMessageId?.current === (remoteMessage.messageId)) {
          return;
        }
        lastMessageId.current = remoteMessage.messageId ?? null ;

        // ✅ USE DATA PAYLOAD
        const title =
          typeof remoteMessage?.data?.title === 'string'
            ? remoteMessage.data.title
            : 'Notification';

        const body =
          typeof remoteMessage?.data?.body === 'string'
            ? remoteMessage.data.body
            : 'You have a new update';

        await notifee.displayNotification({
          title,
          body,

          android: {
            channelId: 'default',
            smallIcon: 'ic_notification', // ✅ correct icon
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
          },

          data: remoteMessage.data, // ✅ pass data for click handling
        });
      } catch (error) {
        console.log('❌ NOTIFEE ERROR:', error);
      }
    });

    return unsubscribe;
  }, []);

  /* =========================
     NAVIGATION
  ========================= */
  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      <NavigationContainer>
        <Stack.Navigator screenOptions={{headerShown: false}}>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="SignUp" component={SignUp} />

          <Stack.Screen name="AddProduct" component={AddProduct} />
          <Stack.Screen name="ProductDetailScreen" component={ProductDetailScreen} />
          <Stack.Screen name="CategoryPopup" component={CategoryPopup} />
          <Stack.Screen name="EditProduct" component={EditProduct} />
          <Stack.Screen name="AddProductColor" component={AddProductColor} />
          <Stack.Screen name="CategoryScreen" component={CategoryScreen} />

          <Stack.Screen name="TicketBooking" component={TicketBooking} />
          <Stack.Screen name="AddRouteScreen" component={AddRouteScreen} />
          <Stack.Screen name="AddBusScreen" component={AddBusScreen} />
          <Stack.Screen name="AddOperatorScreen" component={AddOperatorScreen} />
          <Stack.Screen name="AddScheduleScreen" component={AddScheduleScreen} />
          <Stack.Screen name="ManageAccessScreen" component={ManageAccessScreen} />
          <Stack.Screen name="BusSchedulesScreen" component={BusSchedulesScreen} />
          <Stack.Screen name="AdminBookingsScreen" component={AdminBookingsScreen} />
          <Stack.Screen name="BusListScreen" component={BusListScreen} />
          <Stack.Screen name="RechargeScreen" component={RechargeScreen} />
          <Stack.Screen name="AssignOfferScreen" component={AssignOfferScreen} />
          <Stack.Screen name="AddOfferScreen" component={AddOfferScreen} />
          <Stack.Screen name="AdminOrderListScreen" component={AdminOrderListScreen} />
          <Stack.Screen name="AdminOrderDetailsScreen" component={AdminOrderDetailsScreen} />
          <Stack.Screen name="PrinterScreen" component={PrinterScreen} />
          
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;