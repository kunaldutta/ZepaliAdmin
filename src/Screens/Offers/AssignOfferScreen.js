// AssignOfferScreen.js

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert
} from 'react-native';

import {
  fetchProductsAPI,
  fetchOffersAPI,
  assignOfferAPI,
  fetchMeasurementsAPI // ✅ NEW
} from '../../services/adminOfferService';

import { SafeAreaView } from 'react-native-safe-area-context';
import OfferModal from '../../Components/OfferModal';

const AssignOfferScreen = ({ navigation }) => {

  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [measurements, setMeasurements] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [selectedMeasurement, setSelectedMeasurement] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedOfferObj, setSelectedOfferObj] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      loadMeasurements();
    }
  }, [selectedProduct]);

  /* ================= LOAD PRODUCTS & OFFERS ================= */
  const loadData = async () => {
    try {
      setLoading(true);

      const productRes = await fetchProductsAPI();
      const offerRes = await fetchOffersAPI();

      if (productRes?.status) setProducts(productRes.data || []);
      if (offerRes?.status) setOffers(offerRes.data || []);

    } catch (error) {
      console.log("Load Error:", error);
      Alert.alert("Error", "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOAD MEASUREMENTS ================= */
  const loadMeasurements = async () => {
    try {
      const res = await fetchMeasurementsAPI(selectedProduct);

      if (res?.status) {
        setMeasurements(res.data || []);
      }
    } catch (error) {
      console.log("Measurement Error:", error);
    }
  };

  /* ================= ASSIGN OFFER ================= */
  const assignOffer = async () => {

    if (!selectedProduct || !selectedOffer) {
      Alert.alert("Validation", "Please select product and offer");
      return;
    }

    try {
      setSubmitting(true);

      const res = await assignOfferAPI({
        product_id: selectedProduct,
        offer_id: selectedOffer,
        category_id: 0,
        measurement_id: selectedMeasurement || 0 // ✅ IMPORTANT
      });

      if (res?.status) {
        Alert.alert("Success", "Offer assigned successfully");

        setSelectedProduct(null);
        setSelectedOffer(null);
        setSelectedMeasurement(null);
        setMeasurements([]);

      } else {
        Alert.alert("Error", res?.message || "Failed to assign");
      }

    } catch (error) {
      console.log("Assign Error:", error);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>

      {/* ===== HEADER ===== */}
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Assign Offer</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.container}>

        {/* ===== PRODUCTS ===== */}
        <Text style={styles.sectionTitle}>Select Product</Text>

        {products.map(p => (
          <TouchableOpacity
            key={p.id}
            style={[
              styles.card,
              selectedProduct === p.id && styles.selected
            ]}
            onPress={() => {
              setSelectedProduct(p.id);
              setSelectedMeasurement(null);
            }}
          >
            <Text style={[
              styles.text,
              selectedProduct === p.id && styles.selectedText
            ]}>
              {p.product_name}
            </Text>
          </TouchableOpacity>
        ))}

        {/* ===== MEASUREMENTS ===== */}
        {measurements.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Select Variant</Text>

            {measurements.map(m => (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.card,
                  selectedMeasurement === m.id && styles.selected
                ]}
                onPress={() => setSelectedMeasurement(m.id)}
              >
                <Text style={[
                  styles.text,
                  selectedMeasurement === m.id && styles.selectedText
                ]}>
                  {m.measurement_value} - {m.color}
                </Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* ===== OFFERS ===== */}
        {/* <Text style={styles.sectionTitle}>Select Offer</Text>
        <Text>Offers Count: {offers.length}</Text>
        {offers.map(o => (
          <TouchableOpacity
            key={o.id}
            style={[
              styles.card,
              selectedOffer === o.id && styles.selected
            ]}
            onPress={() => setSelectedOffer(o.id)}
          >
            <Text style={[
              styles.text,
              selectedOffer === o.id && styles.selectedText
            ]}>
              {o.title} ({o.offer_percentage}% OFF)
            </Text>
          </TouchableOpacity>
        ))} */}
          <Text style={styles.sectionTitle}>Select Offer</Text>

          <TouchableOpacity
            style={styles.card}
            onPress={() => setShowOfferModal(true)}
          >
            <Text style={styles.text}>
              {selectedOfferObj
                ? `${selectedOfferObj.title} (${selectedOfferObj.offer_percentage}% OFF)`
                : 'Select Offer'}
            </Text>
          </TouchableOpacity>
        {/* ===== BUTTON ===== */}
        <TouchableOpacity
          style={[styles.button, submitting && { opacity: 0.6 }]}
          onPress={assignOffer}
          disabled={submitting}
        >
          {submitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>Assign Offers</Text>}
        </TouchableOpacity>

      </ScrollView>
      <OfferModal
        visible={showOfferModal}
        onClose={() => setShowOfferModal(false)}
        onSelectOffer={(offer) => {

          setSelectedOffer(offer.id);

          setSelectedOfferObj(offer);

          setShowOfferModal(false);
        }}
/>
    </SafeAreaView>
  );
};

export default AssignOfferScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },

  container: { flex: 1, padding: 15 },

  topHeader: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  headerTitle: { fontSize: 18, fontWeight: "bold" },
  backText: { fontSize: 22, fontWeight: "600" },

  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10
  },

  card: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 8,
    backgroundColor: '#f9f9f9'
  },

  selected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50'
  },

  text: { color: '#333' },
  selectedText: { color: '#fff' },

  button: {
    marginTop: 20,
    backgroundColor: '#2196F3',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center'
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold'
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});