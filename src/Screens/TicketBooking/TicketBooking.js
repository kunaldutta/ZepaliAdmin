import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addCity } from '../../services/ticketBookingServices';
import { colors } from '../../styles/globalStyles';


const TicketBooking = ({navigation}) => {
  const [nameEn, setNameEn] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [nameNe, setNameNe] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');


  const handleSubmit = async () => {
    if (!nameEn || !state || !country) {
      Alert.alert('Validation', 'Please fill required fields');
      return;
    }

    const res = await addCity({
      name_en: nameEn,
      name_hi: nameHi,
      name_ne: nameNe,
      state,
      country,
    });

    if (res.status) {
      Alert.alert('Success', 'City added');
      setNameEn('');
      setNameHi('');
      setNameNe('');
      setState('');
      setCountry('');
    } else {
      Alert.alert('Error', 'Failed');
    }
  };

  const renderInput = (label, value, setter, placeholder) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={setter}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholderTextColor}
        style={styles.input}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        
        <Text style={styles.title}>Add City</Text>

        {renderInput('City Name (English)*', nameEn, setNameEn, 'Enter English name')}
        {renderInput('City Name (Hindi)', nameHi, setNameHi, 'हिंदी में नाम')}
        {renderInput('City Name (Nepali)', nameNe, setNameNe, 'नेपाली नाम')}
        {renderInput('State*', state, setState, 'Enter state')}
        {renderInput('Country*', country, setCountry, 'Enter country')}

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Add City</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('AddRouteScreen')}>
          <Text style={styles.buttonText}>Add Route</Text>
        </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('AddBusScreen')}>
            <Text style={styles.buttonText}>Add Bus</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('BusListScreen')}>
            <Text style={styles.buttonText}>View Bus List</Text>
          </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('AddOperatorScreen')}>
          <Text style={styles.buttonText}>Add Operator</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('AddScheduleScreen')}>
          <Text style={styles.buttonText}>Add Schedule</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('BusSchedulesScreen')}>
          <Text style={styles.buttonText}>View Bus Schedules</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TicketBooking;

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