import React, {useEffect, useState} from 'react';
import {
  Modal,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import {getOffers} from '../services/adminOfferService';

const OfferModal = ({
  visible,
  onClose,
  onSelectOffer,
}) => {

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      fetchOffers();
    }
  }, [visible]);

  const fetchOffers = async () => {
    try {
      setLoading(true);

      const response = await getOffers();

      if (response?.status) {
        setOffers(response.offers || []);
      }
    } catch (error) {
      console.log('Offer Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>

          <Text style={styles.heading}>
            Available Offers
          </Text>

          {loading ? (
            <ActivityIndicator size="large" />
          ) : (
            <FlatList
              data={offers}
              keyExtractor={item => item.id.toString()}
              ListEmptyComponent={
                <Text style={{textAlign: 'center'}}>
                  No offers available
                </Text>
              }
              renderItem={({item}) => (
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => {
                    onSelectOffer(item);
                    onClose();
                  }}>

                  <Text style={styles.title}>
                    {item.title}
                  </Text>

                  <Text style={styles.discount}>
                    {item.offer_percentage}% OFF
                  </Text>

                  <Text style={styles.amount}>
                    Minimum Order ₹{item.offer_on_amount}
                  </Text>

                  <Text style={styles.apply}>
                    APPLY
                  </Text>

                </TouchableOpacity>
              )}
            />
          )}

          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}>
            <Text style={{color: '#fff'}}>
              Close
            </Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
};

export default OfferModal;
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },

  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 15,
    maxHeight: '70%',
  },

  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },

  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  discount: {
    fontSize: 18,
    color: 'green',
    marginTop: 5,
  },

  amount: {
    color: '#666',
    marginTop: 5,
  },

  apply: {
    color: '#2196F3',
    fontWeight: 'bold',
    marginTop: 10,
  },

  closeButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
});