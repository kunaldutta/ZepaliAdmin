import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  FlatList
} from 'react-native';
import { BASE_URL } from '../network/apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CategoryPopup({ visible, onClose, onSelect }) {

  const [categories, setCategories] = useState([]);

  const fetchCategories = async () => {
  try {

    const userData = await AsyncStorage.getItem('USER_ACCESS_DATA');

    if (!userData) {
      setCategories([]);
      return;
    }

    const parsedData = JSON.parse(userData);

    const userDetailData = Array.isArray(parsedData)
      ? parsedData
      : [parsedData];


    const res = await fetch(`${BASE_URL}/get_categories.php`);
    const json = await res.json();

    if (json.status === 'success') {

      // Owner with ALL access
      const hasAllAccess = userDetailData.some(
        item =>
          item.category_id === 'all' &&
          item.status === 'approved'
      );

      if (hasAllAccess) {
        setCategories(json.data);
        return;
      }

      // Approved category IDs
      const approvedCategoryIds = userDetailData
        .filter(
          item =>
            item.status === 'approved'
        )
        .map(
          item => Number(item.category_id)
        );


      const filteredCategories = json.data.filter(
        item =>
          approvedCategoryIds.includes(Number(item.id))
      );


      setCategories(filteredCategories);
    }

  } catch (e) {
    console.log('CATEGORY ERROR:', e);
  }
};

  useEffect(() => {
    if (visible) {
      fetchCategories();
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>

          <Text style={styles.title}>Select Category</Text>

          <FlatList
            data={categories}
            keyExtractor={(item) => item.id.toString()}
            ListEmptyComponent={
              <Text style={{ textAlign: 'center', marginTop: 20 }}>
                No approved categories
              </Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.item}
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
              >
                <Text style={styles.text}>
                  {item.category_name}
                </Text>
              </TouchableOpacity>
            )}
          />

          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },

  popup: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20
  },

  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 15,
    textAlign: 'center'
  },

  item: {
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    marginBottom: 10
  },

  text: {
    fontSize: 16,
    textAlign: 'center'
  },

  cancel: {
    textAlign: 'center',
    marginTop: 10,
    color: 'red'
  }
});