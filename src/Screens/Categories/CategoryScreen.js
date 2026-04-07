import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors } from '../../styles/globalStyles';
import { BASE_URL } from '../../network/apiClient';

const API = "https://developersdumka.in/IndoNep/";

export default function CategoryScreen({ navigation }) {

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCategories();
  }, []);

  const getCategories = async () => {
  setLoading(true);
  try {
    const res = await fetch(API + "get_categories.php");
    const json = await res.json();

    if (json.status === "success") {

      const sortedData = (json.data || []).sort(
        (a, b) => Number(a.display_position) - Number(b.display_position)
      );

      setCategories(sortedData);
    }

  } catch (e) {
    console.log(e);
  }
  setLoading(false);
};

  // ✅ ADD
  const addCategory = async () => {
    if (!name) return Alert.alert("Enter category name");

    const formData = new FormData();
    formData.append("category_name", name);
    formData.append("display_position", position || 0);

    await fetch(API + "add_category.php", {
      method: "POST",
      body: formData
    });

    resetForm();
    getCategories();
  };

  // ✅ UPDATE
  const updateCategory = async () => {
    const formData = new FormData();
    formData.append("id", editingId);
    formData.append("category_name", name);
    formData.append("display_position", position || 0);

    await fetch(API + "update_category.php", {
      method: "POST",
      body: formData
    });

    resetForm();
    getCategories();
  };

  // ✅ DELETE
  const deleteCategory = (id) => {
    Alert.alert("Delete", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "OK",
        onPress: async () => {
          const formData = new FormData();
          formData.append("id", id);

          await fetch(API + "delete_category.php", {
            method: "POST",
            body: formData
          });

          getCategories();
        }
      }
    ]);
  };

  // ✅ EDIT
  const editItem = (item) => {
    setName(item.category_name);
    setPosition(item.display_position || '');
    setEditingId(item.id);
  };

  const resetForm = () => {
    setName('');
    setPosition('');
    setEditingId(null);
  };

  // ✅ RENDER ITEM
  const renderItem = ({ item }) => (
    <View style={styles.card}>

      <Image source={{ uri: BASE_URL + item.image }} style={styles.image} resizeMode="contain" />

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.category_name}</Text>
        <Text style={styles.position}>
          Position: {item.display_position}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity onPress={() => editItem(item)}>
          <Ionicons name="create-outline" size={20} color="blue" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => deleteCategory(item.id)}>
          <Ionicons name="trash-outline" size={20} color="red" />
        </TouchableOpacity>
      </View>

    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Manage Categories</Text>

        <View style={{ width: 24 }} />
      </View>

      <View style={styles.container}>

        {/* FORM */}
        <TextInput
          placeholder="Category Name"
          value={name}
          onChangeText={setName}
          style={styles.input}
          placeholderTextColor={colors.placeholderTextColor}
        />

        <TextInput
          placeholder="Position (1,2,3...)"
          value={position}
          onChangeText={setPosition}
          keyboardType="numeric"
          style={styles.input}
          placeholderTextColor={colors.placeholderTextColor}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={editingId ? updateCategory : addCategory}
        >
          <Text style={styles.buttonText}>
            {editingId ? "Update Category" : "Add Category"}
          </Text>
        </TouchableOpacity>

        {/* LOADING */}
        {loading && <ActivityIndicator size="large" />}

        {/* LIST */}
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    justifyContent: 'space-between'
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold'
  },

  container: { flex: 1, padding: 15 },

  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10
  },

  button: {
    backgroundColor: '#000',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15
  },

  buttonText: { color: '#fff', fontWeight: 'bold' },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 10
  },

  image: {
    width: 50,
    height: 50,
    borderRadius: 6,
    marginRight: 10
  },

  name: {
    fontSize: 16,
    fontWeight: 'bold'
  },

  position: {
    fontSize: 12,
    color: 'gray'
  },

  actions: {
    flexDirection: 'row',
    gap: 15
  }
});