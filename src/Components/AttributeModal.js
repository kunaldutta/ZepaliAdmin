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

import {fetchAttributesAPI} from '../services/adminAttributeService';


const AttributeModal = ({
  visible,
  categoryId,
  onClose,
  onSelectAttribute,
}) => {

    const [attributes, setAttributes] = useState([]);
    const [loading, setLoading] = useState(false);

  useEffect(() => {
  if (visible && categoryId) {
    fetchAttributes();
  }
}, [visible, categoryId]);

  const fetchAttributes = async () => {
    try {
      console.log('ATTRIBUTES');
      setLoading(true);

      const response = await fetchAttributesAPI(categoryId);

      if (response?.status) {
       setAttributes(response.data || []);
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
            Select Product Attribute
          </Text>

          {loading ? (
            <ActivityIndicator size="large" />
          ) : (
            <FlatList
              data={attributes}
              keyExtractor={item => item.id.toString()}
              ListEmptyComponent={
                <Text style={{textAlign: 'center'}}>
                  No attributes available
                </Text>
              }
              renderItem={({item}) => (
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => {
                    onSelectAttribute(item);
                    onClose();
                  }}>

                  <Text style={styles.title}>
                    {item.attribute_name}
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

export default AttributeModal;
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