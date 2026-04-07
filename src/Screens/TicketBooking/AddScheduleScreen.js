import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { Picker } from '@react-native-picker/picker';
import {
  addSchedule,
  updateSchedule, // ✅ NEW
  getBuses,
  getRoutes,
} from '../../services/ticketBookingServices';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../styles/globalStyles';

const AddScheduleScreen = ({ route, navigation }) => {

  const schedule = route?.params?.schedule; // ✅ GET DATA

  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);

  const [busId, setBusId] = useState('');
  const [routeId, setRouteId] = useState('');
  const [departure, setDeparture] = useState('');
  const [arrival, setArrival] = useState('');
  const [price, setPrice] = useState('');
  const [seats, setSeats] = useState('');
  const [selectedDays, setSelectedDays] = useState([]);
  const [loading, setLoading] = useState(false);

  const days = [
    'Monday','Tuesday','Wednesday',
    'Thursday','Friday','Saturday','Sunday'
  ];

  useEffect(() => {
    loadData();

    // ✅ PREFILL DATA (EDIT MODE)
    if (schedule) {
      setBusId(schedule.bus_id?.toString() || '');
      setRouteId(schedule.route_id?.toString() || '');
      setDeparture(schedule.departure_time || '');
      setArrival(schedule.arrival_time || '');
      setPrice(schedule.price?.toString() || '');
      setSeats(schedule.available_seats?.toString() || '');

      if (schedule.days_available) {
        setSelectedDays(schedule.days_available.split(','));
      }
    }

  }, []);

  const loadData = async () => {
    try {
      const userData = await AsyncStorage.getItem('USER_DATA');
      const user = JSON.parse(userData);

      const vendorId = user?.id;

      const busRes = await getBuses(vendorId);
      const routeRes = await getRoutes();

      if (busRes?.status) setBuses(busRes.data || []);
      if (routeRes?.status) setRoutes(routeRes.data || []);

    } catch (e) {
      Alert.alert('Error', 'Failed to load data');
    }
  };

  const toggleDay = (day) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleSubmit = async () => {

    if (!busId || !routeId || !departure || !price || !seats) {
      Alert.alert('Validation', 'Please fill required fields');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        bus_id: busId,
        route_id: routeId,
        departure_time: departure,
        arrival_time: arrival,
        price,
        journey_date: null,
        available_seats: seats,
        days_available: selectedDays.length
          ? selectedDays.join(',')
          : 'All',
      };

      let res;

      if (schedule) {
        // ✅ UPDATE
        res = await addSchedule({
          ...payload,
          schedule_id: schedule.schedule_id
        });
      } else {
        // ✅ ADD
        res = await addSchedule(payload);
      }

      if (res.status) {
        Alert.alert(
          'Success',
          schedule ? 'Schedule updated' : 'Schedule added'
        );

        navigation.goBack(); // ✅ go back after success

      } else {
        Alert.alert('Error', res.message || 'Something went wrong');
      }

    } catch (e) {
      Alert.alert('Error', 'Network issue');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    label,
    value,
    setter,
    placeholder,
    keyboardType = 'default'
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={setter}
        placeholder={placeholder}
        keyboardType={keyboardType}
        style={styles.input}
        placeholderTextColor={colors.placeholderTextColor}
      />
    </View>
  );

  const renderPicker = (label, value, setter, data) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={value}
          onValueChange={(val) => setter(val.toString())} // ✅ FIX
          style={{ color: '#000' }}
          dropdownIconColor="black"
        >
          <Picker.Item label={`Select ${label}`} value="" />

          {data.map(item => (
            <Picker.Item
              key={item.id}
              label={
                label === 'Route'
                  ? `${item.source} → ${item.destination}`
                  : item.bus_name
              }
              value={item.id.toString()} // ✅ FIX
            />
          ))}
        </Picker>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.title}>
          {schedule ? 'Edit Schedule' : 'Add Schedule'}
        </Text>

        {renderPicker('Bus', busId, setBusId, buses)}
        {renderPicker('Route', routeId, setRouteId, routes)}

        {renderInput('Departure Time*', departure, setDeparture, '18:00:00')}
        {renderInput('Arrival Time', arrival, setArrival, '06:00:00')}
        {renderInput('Price*', price, setPrice, 'Enter price', 'numeric')}
        {renderInput('Available Seats*', seats, setSeats, 'Enter seats', 'numeric')}

        {/* Days */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Select Days</Text>

          <View style={styles.daysContainer}>
            {days.map(day => {
              const isSelected = selectedDays.includes(day);

              return (
                <TouchableOpacity
                  key={day}
                  onPress={() => toggleDay(day)}
                  style={[
                    styles.dayButton,
                    isSelected && styles.daySelected,
                  ]}
                >
                  <Text style={[
                    styles.dayText,
                    isSelected && { color: '#fff' }
                  ]}>
                    {day.slice(0,3)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading
              ? 'Saving...'
              : schedule
              ? 'Update Schedule'
              : 'Add Schedule'}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

export default AddScheduleScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  container: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 25,
    color: '#222',
  },
  inputContainer: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    color: '#444',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 15,
  },
  pickerWrapper: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#eee',
    margin: 5,
  },
  daySelected: {
    backgroundColor: '#28a745',
  },
  dayText: {
    fontSize: 13,
    color: '#333',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#007bff',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});