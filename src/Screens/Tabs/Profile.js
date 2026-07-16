import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScrollView } from 'react-native';

export default function Profile({navigation}) {
  const [userAdminAccessForTicketBooking, setUserAdminAccess] = useState(null);
  const [userAdminAccessStatus, setUserAdminAccessStatus] = useState(null);
  const [parsedAdmin, setParsedAdmin] = useState(null);
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {text: "Cancel", style: "cancel"},
      {text: "Logout", onPress: () => console.log("Logout pressed")}
    ]);
  };

  useEffect(() => {
  (async () => {
    const usrData = await AsyncStorage.getItem('USER_DATA');
    const parsedUser = JSON.parse(usrData);
    setParsedAdmin(parsedUser);
    const data = await AsyncStorage.getItem('USER_ACCESS_DATA');
    const parsed = JSON.parse(data);
   const hasAccessForTicketBooking = parsed.find(item => item.category_id === 9);
   console.log('User access for Ticket Booking:', hasAccessForTicketBooking?.admin_access);
   setUserAdminAccess(hasAccessForTicketBooking?.admin_access);
   setUserAdminAccessStatus(hasAccessForTicketBooking?.status);
    
  })();
}, []);

  return (
    <SafeAreaView style={styles.safeArea}>
    <ScrollView
    style={{ flex: 1 }}
    contentContainerStyle={styles.container}
    showsVerticalScrollIndicator={false}
  >
      <Text style={styles.title}>Profile</Text>

      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('ManageAccessScreen')}>
        <Text style={styles.text}>Manage Access</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate("AdminBookingsScreen", {
          vendor_id: parsedAdmin.id,
        })}>
        <Text style={styles.text}>Ticket Bookings Requests</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('AddProduct')}>
        <Text style={styles.text}>Add Product</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('EditProfile')}>
        <Text style={styles.text}>Edit Profile</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('Members')}>
        <Text style={styles.text}>Members</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('CategoryScreen')}>
        <Text style={styles.text}>Categories</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('AdminOrderListScreen')}>
        <Text style={styles.text}>Orders</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('AssignOfferScreen')}>
        <Text style={styles.text}>Assign Offer</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('AddOfferScreen')}>
        <Text style={styles.text}>Add Offer</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('PrinterScreen')}>
        <Text style={styles.text}>Print</Text>
      </TouchableOpacity>
      

      {(userAdminAccessForTicketBooking !== 'pending' 
      && userAdminAccessForTicketBooking !== 'rejected') && 
      (userAdminAccessStatus !== 'pending' && userAdminAccessStatus !== 'rejected') && (
        <TouchableOpacity
          style={styles.item}
          onPress={() => navigation.navigate('TicketBooking')}>
          <Text style={styles.text}>Ticket Booking</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.item}
        onPress={handleLogout}>
        <Text style={[styles.text, {color: 'red'}]}>Logout</Text>
      </TouchableOpacity>
      

    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea:{
  flex:1,
  backgroundColor:"#fff"
  },
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20
  },
  item: {
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12
  },
  text: {
    fontSize: 16,
    fontWeight: '500'
  }
});