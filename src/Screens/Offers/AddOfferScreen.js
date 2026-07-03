import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';

import { createOfferAPI } from '../../services/adminOfferService';
import {SafeAreaView} from 'react-native-safe-area-context';

const AddOfferScreen = ({ navigation }) => {

  const [title, setTitle] = useState('');
  const [percentage, setPercentage] = useState('');
  const [minAmount, setMinAmount] = useState('');

  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {

    if (!title || !percentage) {
      Alert.alert("Validation", "Title and percentage required");
      return;
    }

    try {
      setLoading(true);

      const res = await createOfferAPI({
        title: title,
        offer_percentage: Number(percentage),
        offer_on_amount: Number(minAmount || 0)
      });

      if (res?.status) {
        Alert.alert("Success", "Offer created");

        // reset form
        setTitle('');
        setPercentage('');
        setMinAmount('');

        // go back (optional)
        navigation.goBack();

      } else {
        Alert.alert("Error", res?.message || "Failed");
      }

    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
                  <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                  >
                    <Text style={styles.backText}>←</Text>
                  </TouchableOpacity>
        
                  <Text style={styles.headerTitle}>Add Offers</Text>
                  <View style={{width: 40}} />
                </View>
    <View style={styles.container}>

      <Text style={styles.header}>Add Offer</Text>

      <TextInput
        placeholder="Offer Title (e.g. Festival Offer)"
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        placeholder="Discount % (e.g. 20)"
        style={styles.input}
        keyboardType="numeric"
        value={percentage}
        onChangeText={setPercentage}
      />

      <TextInput
        placeholder="Min Cart Amount (optional)"
        style={styles.input}
        keyboardType="numeric"
        value={minAmount}
        onChangeText={setMinAmount}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Create Offer</Text>
        )}
      </TouchableOpacity>

    </View>
    </SafeAreaView>
  );
};

export default AddOfferScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
    safeArea: {flex: 1, backgroundColor: "#fff"},
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff'
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
  },
  backText: {
    fontSize: 22,
    color: "#041f3c",
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
});