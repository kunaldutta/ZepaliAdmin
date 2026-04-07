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
import { addOperator } from '../../services/ticketBookingServices';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/globalStyles';

//await AsyncStorage.setItem('USER_DATA', JSON.stringify(json.user));
const AddOperatorScreen = () => {
  const [nameEn, setNameEn] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [nameNe, setNameNe] = useState('');
  const [phone, setPhone] = useState(''); // ✅ NEW
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
  if (!nameEn) {
    Alert.alert('Validation', 'English name required');
    return;
  }

  if (!phone) {
    Alert.alert('Validation', 'Phone number required');
    return;
  }

  try {
    setLoading(true);

    // ✅ GET USER DATA
    const userData = await AsyncStorage.getItem('USER_DATA');
    const user = JSON.parse(userData);
    console.log('User Data:', user); // ✅ DEBUG LOG
    const vendorId = user?.id; // 👈 IMPORTANT

    if (!vendorId) {
      Alert.alert('Error', 'Vendor ID missing. Please login again.');
      return;
    }

    const res = await addOperator({
      vendor_id: vendorId, // ✅ SEND THIS
      name_en: nameEn,
      name_hi: nameHi,
      name_ne: nameNe,
      phone: phone,
    });

    if (res.status) {
      Alert.alert('Success', 'Operator added');

      setNameEn('');
      setNameHi('');
      setNameNe('');
      setPhone('');
    } else {
      Alert.alert('Error', res.message || 'Failed to add operator');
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
        style={styles.input}
        placeholderTextColor={colors.placeholderTextColor}
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.title}>Add Operator</Text>

        {renderInput(
          'Operator Name (English)*',
          nameEn,
          setNameEn,
          'Enter operator name'
        )}

        {renderInput(
          'Operator Name (Hindi)',
          nameHi,
          setNameHi,
          'हिंदी में नाम'
        )}

        {renderInput(
          'Operator Name (Nepali)',
          nameNe,
          setNameNe,
          'नेपाली नाम'
        )}

        {renderInput(
          'Phone Number*',
          phone,
          setPhone,
          'Enter phone number',
          'phone-pad' // ✅ numeric keyboard
        )}

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Adding...' : 'Add Operator'}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

export default AddOperatorScreen;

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