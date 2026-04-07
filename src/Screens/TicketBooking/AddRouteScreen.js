import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { getCities, addRoute } from '../../services/ticketBookingServices';

const AddRouteScreen = () => {
  const [cities, setCities] = useState([]);
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔥 Fetch cities
  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const res = await getCities('en'); // change to hi/ne if needed
      if (res.status) {
        setCities(res.data);
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to load cities');
    }
  };

  // 🔥 Submit route
  const handleSubmit = async () => {
    if (!fromCity || !toCity) {
      Alert.alert('Validation', 'Please select both cities');
      return;
    }

    if (fromCity === toCity) {
      Alert.alert('Validation', 'From & To cannot be same');
      return;
    }

    try {
      setLoading(true);

      const res = await addRoute({
        source_city_id: fromCity,
        destination_city_id: toCity,
      });

      if (res.status) {
        Alert.alert('Success', 'Route added');
        setFromCity('');
        setToCity('');
      } else {
        Alert.alert('Error', res?.message);
      }

    } catch (e) {
      Alert.alert('Error', 'Network issue');
    } finally {
      setLoading(false);
    }
  };

  const renderPicker = (label, selectedValue, onChange) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={selectedValue}
          onValueChange={onChange}
        >
          <Picker.Item label="Select City" value="" />

          {cities.map(item => (
            <Picker.Item
              key={item.id}
              label={item.name}
              value={item.id}
            />
          ))}
        </Picker>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.title}>Add Route</Text>

        {renderPicker('From City', fromCity, setFromCity)}
        {renderPicker('To City', toCity, setToCity)}

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Adding...' : 'Add Route'}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

export default AddRouteScreen;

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
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    color: '#444',
  },
  pickerWrapper: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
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