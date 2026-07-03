import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  FlatList,
  PermissionsAndroid,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';

import MapView from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addBus, getOperators } from '../../services/ticketBookingServices'; // ✅ added getOperators
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

const GOOGLE_API_KEY = 'AIzaSyANm3-dyEEaxm3poZcXtU1C_lM-8CFfBD4';
const CLOSE_ZOOM = 0.001;
const NORMAL_ZOOM = 0.008;


const AddBusScreen = ({route, navigation}) => {
  const { bus } = route.params || {};
  console.log("Received bus data:", bus); // ✅ LOGGING THE RECEIVED BUS DATA
  const mapRef = useRef(null);
  const flatListRef = useRef(null); // ✅ ADD THIS
  const debounceTimer = useRef(null);
  const lastLocation = useRef({
    lat: latitude,
    lng: longitude,
  });
  const isFirstLoad = useRef(true);

  const [busName, setBusName] = useState(bus?.bus_name || '');
  const [busType, setBusType] = useState(bus?.bus_type || '');
  const [seats, setSeats] = useState(String(bus?.total_seats) || '');

  // ✅ NEW STATES
  const [operators, setOperators] = useState([]);
  const [selectedOperator, setSelectedOperator] = useState(bus?.operator?.operator_id || null);

  const [address, setAddress] = useState(bus?.bus_stop_address || '');
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const [latitude, setLatitude] = useState(Number(bus?.latitude) || 17.465809);
  const [longitude, setLongitude] = useState(Number(bus?.longitude) || 78.362732);
  const [otherOperatorDisabled, setOtherOperatorDisabled] = useState(false);

  // ✅ LOAD INITIAL ADDRESS + OPERATORS
  useEffect(() => {
    //reverseGeocode(latitude, longitude);
    loadOperators(); // ✅ added
    setSelectedOperator(bus?.operator?.operator_id || null); // ✅ set selected operator if editing
  }, []);

  // ✅ LOAD OPERATORS WITH FILTER
  const loadOperators = async () => {
  try {
    const userData = await AsyncStorage.getItem('USER_DATA');
    const user = JSON.parse(userData);

    const res = await getOperators();
    let ops = res?.data || [];

    // 🔥 FILTER ONLY FOR EXTERNAL MEMBER
    if (user?.admin_access === 'external-member') {
      ops = ops.filter(op => op.vendor_id == user.id);
    }

    setOperators(ops);

    if (ops.length > 0) {
      const busOperatorId = bus?.operator?.operator_id;

      // ✅ FIND INDEX OF BUS OPERATOR
      const index = ops.findIndex(
        (op) => String(op.id) === String(busOperatorId)
      );

      if (index !== -1) {
        // ✅ FOUND → select + scroll
        setSelectedOperator(String(busOperatorId));
        setOtherOperatorDisabled(busOperatorId ? true : false);
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({
            index,
            animated: true,
          });
        }, 300);
      } else {
        // ❌ NOT FOUND → fallback first
        setSelectedOperator(String(ops[0].id));
      }
    }

  } catch (e) {
    console.log('Operator error:', e);
  }
};

  // 🔥 GET ADDRESS FROM LAT LNG
  const reverseGeocode = async (lat, lng) => {
    try {
      setLoadingAddress(true);

      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`
      );

      const data = await res.json();

      if (data.status === 'OK' && data.results.length > 0) {
        console.log("Reverse Geocode Result:", data.results[0]); // ✅ LOGGING THE GEOCODE RESULT
        setAddress(data.results[0].formatted_address);
      } else {
        setAddress('');
      }
    } catch (e) {
      console.log('Geocode Error:', e);
    } finally {
      setLoadingAddress(false);
    }
  };

  const searchPlaces = async (text) => {
    setAddress(text);

    if (text.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${text}&key=${GOOGLE_API_KEY}`
      );

      const data = await res.json();

      if (data.status === 'OK') {
        setSuggestions(data.predictions);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const getPlaceDetails = async (placeId, description) => {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_API_KEY}`
      );

      const data = await res.json();
      const loc = data.result.geometry.location;

      setLatitude(loc.lat);
      setLongitude(loc.lng);
      setAddress(description);
      setSuggestions([]);

      mapRef.current.animateToRegion({
        latitude: loc.lat,
        longitude: loc.lng,
        latitudeDelta: 0.001,
        longitudeDelta: 0.001,
      });
    } catch (e) {
      console.log(e);
    }
  };

  const getCurrentLocation = async () => {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );

    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      Alert.alert('Permission denied');
      return;
    }

    Geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setLatitude(lat);
        setLongitude(lng);
        reverseGeocode(lat, lng);

        mapRef.current.animateToRegion({
          latitude: lat,
          longitude: lng,
          latitudeDelta: CLOSE_ZOOM,
          longitudeDelta: CLOSE_ZOOM,
        });
      },
      (err) => Alert.alert('Error', err.message),
      { enableHighAccuracy: false }
    );
  };

  // ✅ SUBMIT (ONLY CHANGE: operator_id)
  const handleSubmit = async () => {
    if (!busName || !seats || !address || !selectedOperator) {
      Alert.alert('Fill all required fields');
      return;
    }

    await addBus({
      bus_id: bus?.bus_id, // ✅ include bus_id for update
      operator_id: selectedOperator, // ✅ changed from vendor_id
      bus_name: busName,
      bus_type: busType,
      total_seats: seats,
      bus_stop_address: address,
      latitude,
      longitude,
    });

    Alert.alert('Success', 'Bus Added');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
    <KeyboardAvoidingView style={{ flex: 1 }}>
      <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} />
              </TouchableOpacity>
      
              <Text style={styles.headerTitle}>{bus?.bus_id ? 'Edit Bus' : 'Add Bus'}</Text>
              <View style={{ width: 30 }} />
            </View>
      <View style={{ flex: 1 }}>

        {/* FORM */}
        <View style={styles.form}>

          {/* ✅ OPERATOR DROPDOWN */}
          <FlatList
            ref={flatListRef}
            data={operators}
            horizontal
            keyExtractor={(item) => item.id.toString()}
            style={{ marginBottom: 10 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                disabled ={otherOperatorDisabled}
                style={[
                  styles.operatorItem,
                  selectedOperator === item.id && styles.selectedOperator
                ]}
                onPress={() => setSelectedOperator(item.id)}
              >
                <Text>{item.name}</Text>
              </TouchableOpacity>
            )}
          />

          <TextInput style={styles.input} placeholder="Bus Name" value={busName} onChangeText={setBusName} />
          <TextInput style={styles.input} placeholder="Bus Type" value={busType} onChangeText={setBusType} />
          <TextInput style={styles.input} placeholder="Seats" value={seats} onChangeText={setSeats} keyboardType="numeric" />

          <TextInput
            style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
            placeholder="Search location"
            value={address}
            onChangeText={searchPlaces}
            multiline={true}
          />

          <View style={styles.addressBox}>
            {loadingAddress ? (
              <ActivityIndicator />
            ) : (
              <Text numberOfLines={3}>
                {address || "Move map to select location"}
              </Text>
            )}
          </View>

          {suggestions.length > 0 && (
            <FlatList
              data={suggestions}
              keyExtractor={(item) => item.place_id}
              style={styles.list}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => getPlaceDetails(item.place_id, item.description)}>
                  <Text style={styles.suggestion}>{item.description}</Text>
                </TouchableOpacity>
              )}
            />
          )}

          <TouchableOpacity style={styles.locBtn} onPress={getCurrentLocation}>
            <Text style={{ color: '#fff' }}>Use Current Location</Text>
          </TouchableOpacity>
        </View>

        {/* MAP + PIN */}
        <View style={{ flex: 1 }}>
                    <MapView
                      ref={mapRef}
                      style={{ flex: 1 }}
                      initialRegion={{
                        latitude,
                        longitude,
                        latitudeDelta: CLOSE_ZOOM,
                        longitudeDelta: CLOSE_ZOOM,
                      }}
                      onRegionChangeComplete={(region) => {
            // ✅ skip first auto trigger
            if (isFirstLoad.current) {
              isFirstLoad.current = false;
              return;
            }

            const latDiff = Math.abs(region.latitude - lastLocation.current.lat);
            const lngDiff = Math.abs(region.longitude - lastLocation.current.lng);

            // ✅ ignore small movement
            if (latDiff < 0.0003 && lngDiff < 0.0003) return;

            lastLocation.current = {
              lat: region.latitude,
              lng: region.longitude,
            };

            setLatitude(region.latitude);
            setLongitude(region.longitude);

            // ✅ debounce API call
            if (debounceTimer.current) {
              clearTimeout(debounceTimer.current);
            }

            debounceTimer.current = setTimeout(() => {
              reverseGeocode(region.latitude, region.longitude);
            }, 700);
          }}
          />

          <View style={styles.pinContainer}>
            <Text style={{ fontSize: 36 }}>📍</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
          <Text style={{ color: '#fff' }}>{bus?.bus_id ? 'Update Bus' : 'Add Bus'}</Text>
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddBusScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    alignItems: 'center'
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  form: {
    padding: 15,
    backgroundColor: '#fff',
  },

  title: {
    fontSize: 22,
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },

  addressBox: {
    backgroundColor: '#f1f1f1',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },

  list: {
    maxHeight: 150,
  },

  suggestion: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },

  locBtn: {
    backgroundColor: 'green',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  pinContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -18,
    marginTop: -46,
  },

  btn: {
    backgroundColor: 'blue',
    padding: 15,
    alignItems: 'center',
  },

  // ✅ NEW STYLES
  operatorItem: {
    padding: 10,
    borderWidth: 1,
    marginRight: 10,
    borderRadius: 6,
  },

  selectedOperator: {
    backgroundColor: '#d0f0ff',
  },
});