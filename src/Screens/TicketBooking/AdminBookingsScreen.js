import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
  TextInput,
  Button,
  ScrollView,
  Alert,
  TouchableWithoutFeedback
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  getAdminBookings,
  updateBookingAdmin
} from "../../services/ticketBookingServices";

const AdminBookingsScreen = ({ route }) => {
  const { vendor_id } = route.params;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const [busNumber, setBusNumber] = useState("");
  const [operatorPhone, setOperatorPhone] = useState("");

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await getAdminBookings(vendor_id);
      if (res?.status) setBookings(res.data);
    } catch (e) {
      console.log("Error:", e);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (item) => {
    setSelectedBooking(item);
    setBusNumber(item.bus_number || "");
    setOperatorPhone(item.operator_phone || "");
    setModalVisible(true);
  };

  const handleUpdate = async () => {
    if (!busNumber) {
      Alert.alert("Error", "Please enter bus number");
      return;
    }

    try {
      const payload = {
        vendor_id,
        booking_id: selectedBooking.booking_id,
        status: "Confirmed",
        bus_number: busNumber,
        operator_phone: operatorPhone // optional
      };

      const res = await updateBookingAdmin(payload);

      if (res?.status) {
        Alert.alert("Success", "Booking updated");
        setModalVisible(false);
        loadBookings();
      } else {
        Alert.alert("Error", res?.message || "Failed");
      }
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "API failed");
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => openModal(item)}>
      <Text style={styles.title}>
        {item.bus_name} ({item.bus_type})
      </Text>
      <Text>🚌 {item.bus_number}</Text>
      <Text>📍 {item.source.en} → {item.destination.en}</Text>
      <Text>💰 ₹{item.total_amount}</Text>
      <Text>👥 {item.total_passengers}</Text>
      <Text>📞 {item.operator_phone}</Text>
      <Text style={{ color: item.status === "Confirmed" ? "green" : "red" }}>
        {item.status}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.booking_id.toString()}
        renderItem={renderItem}
      />

      {/* 🔥 75% HEIGHT MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
      >
        {/* BACKDROP */}
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        {/* BOTTOM SHEET */}
        <View style={styles.modalContainer}>
          <SafeAreaView style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ padding: 15 }}>
              
              <Text style={styles.modalTitle}>Update Booking</Text>

              {/* Bus Number */}
              <Text style={styles.label}>Bus Number</Text>
              <TextInput
                value={busNumber}
                onChangeText={setBusNumber}
                style={styles.input}
                placeholder="Enter Bus Number"
              />

              {/* Phone OPTIONAL */}
              <Text style={styles.label}>Bus Phone (Optional)</Text>
              <TextInput
                value={''}
                onChangeText={setOperatorPhone}
                style={styles.input}
                placeholder="Leave empty for default"
                keyboardType="numeric"
              />

              {/* Passengers */}
              <Text style={styles.sectionTitle}>Passengers</Text>

              {selectedBooking?.passengers?.map((p, i) => (
                <View key={i} style={styles.passengerCard}>
                  <Text>👤 {p.name}</Text>
                  <Text>🎂 {p.age}</Text>
                  <Text>⚧ {p.gender}</Text>
                  <Text>📞 {p.phone}</Text>
                </View>
              ))}

              {/* Buttons */}
              <View style={{ marginTop: 20 }}>
                <Button title="Confirm Booking" onPress={handleUpdate} />
              </View>

              <View style={{ marginTop: 10 }}>
                <Button title="Close" color="red" onPress={() => setModalVisible(false)} />
              </View>

            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default AdminBookingsScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f5f6fa" },
  loader: { flex: 1, justifyContent: "center" },

  card: {
    backgroundColor: "#fff",
    margin: 10,
    padding: 15,
    borderRadius: 12,
    elevation: 3
  },

  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)"
  },

  modalContainer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: "75%", // ✅ 75% height
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10
  },

  label: {
    marginTop: 10,
    fontWeight: "600"
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginTop: 5
  },

  sectionTitle: {
    marginTop: 15,
    fontWeight: "bold"
  },

  passengerCard: {
    backgroundColor: "#f1f1f1",
    padding: 10,
    borderRadius: 8,
    marginTop: 8
  }
});