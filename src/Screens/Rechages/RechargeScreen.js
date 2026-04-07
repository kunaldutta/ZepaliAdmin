import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";

import { rechargeMobile } from "../../services/RechargeService"; // adjust path

const RechargeScreen = () => {
  const [number, setNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRecharge = async () => {
    if (!number || !amount) {
      Alert.alert("Error", "Enter number and amount");
      return;
    }

    const payload = {
      number,
      amount,
    };

    try {
      setLoading(true);

      const response = await rechargeMobile(payload);

      if (response.status) {
        Alert.alert("Success", "Recharge Successful ✅");
      } else {
        Alert.alert("Failed", response.message || "Recharge failed");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recharge</Text>

      <TextInput
        placeholder="Mobile Number"
        value={number}
        onChangeText={setNumber}
        keyboardType="numeric"
        style={styles.input}
        maxLength={10}
      />

      <TextInput
        placeholder="Amount"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={handleRecharge}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Recharge Now</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default RechargeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#5C2D91",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
});