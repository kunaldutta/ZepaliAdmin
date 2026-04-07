import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';

import { getBusList } from '../../services/ticketBookingServices';
import { SafeAreaView } from "react-native-safe-area-context";

const BusListScreen = ({ navigation }) => {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBuses = async () => {
    try {
      const res = await getBusList();

      if (res.status) {
        setBuses(res.data);
      }
    } catch (e) {
      console.log("Error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBuses();
  };

  // ✅ FIXED renderItem
  const renderItem = useCallback(({ item }) => {
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() => {
          console.log("Clicked bus:", item.bus_id, item.bus_name);
          navigation.navigate('AddBusScreen', { bus: item });
        }}
      >
        <View style={styles.header}>
          <Text style={styles.busName}>{item.bus_name}</Text>
          <Text style={styles.badge}>{item.bus_type}</Text>
        </View>

        <Text style={styles.text}>Seats: {item.total_seats}</Text>

        <Text style={styles.operator}>
          Operator: {item.operator?.name}
        </Text>

        <Text style={styles.phone}>
          📞 {item.operator?.phone}
        </Text>
      </TouchableOpacity>
    );
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={buses}
        keyExtractor={(item, index) => (item.bus_id ?? index).toString()}
        renderItem={renderItem}
        extraData={buses} // ✅ important
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: 10 }}
        removeClippedSubviews={false} // ✅ FIX touch issue
      />
    </SafeAreaView>
  );
};

export default BusListScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f5f6fa" },

  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  busName: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  badge: {
    backgroundColor: '#007BFF',
    color: '#fff',
    paddingHorizontal: 8,
    borderRadius: 6,
  },

  text: {
    marginTop: 6,
  },

  operator: {
    marginTop: 8,
    fontWeight: '600',
  },

  phone: {
    marginTop: 2,
    color: 'gray',
  },
});