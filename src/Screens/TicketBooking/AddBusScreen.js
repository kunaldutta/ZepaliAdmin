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
import { SafeAreaView } from 'react-native-safe-area-context';
// import { Picker } from '@react-native-picker/picker';
import { getOperators, addBus } from '../../services/ticketBookingServices';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/globalStyles';

const AddBusScreen = ({route, navigation}) => {
  const busToEdit = route.params?.bus; // ✅ Get bus data if passed
  console.log('Bus to Edit:', busToEdit); // ✅ DEBUG LOG
  const [operators, setOperators] = useState([]);
  const [operatorId, setOperatorId] = useState('');
  const [busName, setBusName] = useState(busToEdit?.bus_name || '');
  const [busType, setBusType] = useState(busToEdit?.bus_type || '');
  const [seats, setSeats] = useState(busToEdit?.total_seats?.toString() || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    //loadOperators();
  }, []);

  const loadOperators = async () => {
    try {
      const res = await getOperators();
      if (res.status) {
        setOperators(res.data);
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to load operators');
    }
  };

  const handleSubmit = async () => {
    if (!busName || !seats) {
      Alert.alert('Validation', 'Please fill required fields');
      return;
    }

    try {
      setLoading(true);
      const userData = await AsyncStorage.getItem('USER_DATA');
    const user = JSON.parse(userData); // ✅ DEBUG LOG
    const vendorId = user?.id; // 👈 IMPORTANT

      const res = await addBus({
        vendor_id: vendorId, // ✅ SEND THIS
        bus_name: busName,
        bus_type: busType,
        total_seats: seats,
      });

      if (res.status) {
        Alert.alert('Success', 'Bus added');

        // Reset form
        setOperatorId('');
        setBusName('');
        setBusType('');
        setSeats('');
      } else {
        Alert.alert('Error', 'Failed to add bus');
      }
    } catch (e) {
      Alert.alert('Error', 'Network issue');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (label, value, setter, placeholder, keyboardType = 'default') => (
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.title}>Add Bus</Text>

        {/* Operator Dropdown */}
        <View style={styles.inputContainer}>
          {/* <Text style={styles.label}>Operator*</Text> */}

          {/* <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={operatorId}
              onValueChange={setOperatorId}
            >
              <Picker.Item label="Select Operator" value="" />

              {operators.map(op => (
                <Picker.Item
                  key={op.id}
                  label={op.name}
                  value={op.id}
                />
              ))}
            </Picker>
          </View> */}
        </View>

        {renderInput('Bus Name*', busName, setBusName, 'Enter bus name')}
        {renderInput('Bus Type', busType, setBusType, 'AC / Sleeper / Seater')}
        {renderInput('Total Seats*', seats, setSeats, 'Enter total seats', 'numeric')}

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Adding...' : 'Add Bus'}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

export default AddBusScreen;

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