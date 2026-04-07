import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity
} from 'react-native';

import { getAllSchedules } from '../../services/ticketBookingServices';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function BusSchedulesScreen({ navigation }) {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSchedules();
  }, []);

  const loadSchedules = async () => {
    setLoading(true);

    try {
      const userData = await AsyncStorage.getItem('USER_DATA');
      const user = JSON.parse(userData);

      const res = await getAllSchedules(user.id);

      if (res.status) {
        setSchedules(res.data);
      } else {
        console.log(res.message);
      }

    } catch (error) {
      console.log('API Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 👉 Navigate without data
  const handleAddMore = () => {
    navigation.navigate('AddScheduleScreen');
  };

  // 👉 Navigate with data
  const handleEdit = (item) => {
    navigation.navigate('AddScheduleScreen', {
      schedule: item
    });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleEdit(item)}
    >
      <Text style={styles.title}>{item.bus_name}</Text>
      <Text>{item?.source} → {item?.destination}</Text>
      <Text>{item.departure_time} → {item.arrival_time}</Text>
      <Text>₹ {item.price}</Text>
      <Text>Seats: {item.available_seats}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>

      {/* 🔘 ADD MORE BUTTON */}
      <TouchableOpacity style={styles.addButton} onPress={handleAddMore}>
        <Text style={styles.addButtonText}>+ Add More</Text>
      </TouchableOpacity>

      <FlatList
        data={schedules}
        keyExtractor={(item) => item.schedule_id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
        onRefresh={loadSchedules}
        refreshing={loading}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },

  addButton: {
    backgroundColor: '#2f80ed',
    margin: 10,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },

  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16
  },

  card: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    elevation: 3
  },

  title: {
    fontSize: 16,
    fontWeight: 'bold'
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});