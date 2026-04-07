import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { BASE_URL } from '../../network/apiClient';
import ImageZoomModal from '../../Components/ImageZoomModal';
import { getProductDetail } from '../../services/productService';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen({ route, navigation }) {

  /* ================= PARAMS ================= */
  const { productId, colorCode } = route.params || {};

  /* ================= STATE ================= */
  const [product, setProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [colorName, setColorName] = useState('');

  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const [visible, setVisible] = useState(false);
  const [zoomImages, setZoomImages] = useState([]);
  const [zoomIndex, setZoomIndex] = useState(0);

  const scrollRef = useRef();

  /* ================= LOAD PRODUCT ================= */
  useEffect(() => {
    loadProduct(colorCode);
  }, []);

  const loadProduct = async (color = '') => {
    try {

      const res = await getProductDetail(productId, color);

      if (res?.status) {

        setColorName(res.product.selected_color.color);
        setProduct(res.product);

        const selColor = res.product.selected_color;

        setSelectedColor(selColor);
        setSelectedVariant(selColor?.variants?.[0]);
      }

    } catch (error) {
      console.log("DETAIL ERROR:", error);
      Alert.alert("Error", "Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  /* ================= HANDLERS ================= */

  const changeColor = async (color) => {
    setLoading(true);
    await loadProduct(color.color);
    setActiveIndex(0);
  };

  const selectImage = (index) => {
    scrollRef.current?.scrollTo({
      x: width * index,
      animated: true
    });
    setActiveIndex(index);
  };

  /* ================= UI GUARD ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!product || !selectedColor) {
    return (
      <View style={styles.center}>
        <Text>Product not found</Text>
      </View>
    );
  }
  
  const images = selectedColor.images || [];

  /* ================= UI ================= */

  return (
    <SafeAreaView style={styles.safeArea}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Product Detail</Text>
        <View style={{ width: 30 }} />
      </View>

      <View style={{ flex: 1 }}>

        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>

          {/* IMAGES */}
          <ScrollView
            horizontal
            pagingEnabled
            ref={scrollRef}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / width);
              setActiveIndex(index);
            }}
          >
            {images.map((img, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => {
                  console.log('IMAGES. ==',BASE_URL + img)
                  const imgs = images.map(item => ({
                    url: BASE_URL + item
                  }));

                  setZoomImages(imgs);
                  setZoomIndex(i);
                  setVisible(true);
                }}
              >
                <Image
                  source={{ uri: BASE_URL + img }}
                  style={styles.image}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* DOTS */}
          <View style={styles.dots}>
            {images.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, activeIndex === i && styles.activeDot]}
              />
            ))}
          </View>

          {/* INFO */}
          <View style={styles.container}>

            <Text style={styles.name}>{product.product_name}</Text>

            {selectedVariant && (
              <Text style={styles.price}>₹ {selectedVariant.price}</Text>
            )}

            {/* COLOR */}
            <Text style={styles.title}>Color: {colorName}</Text>

            <ScrollView horizontal style={{ marginTop: 10 }}>
              {product.colors.map(c => (
                <TouchableOpacity
                  key={c.color}
                  onPress={() => changeColor(c)}
                  style={[
                    styles.colorImageBox,
                    selectedColor?.color === c.color && styles.selectedColor
                  ]}
                >
                  <Image
                    source={{ uri: BASE_URL + c.image }}
                    style={styles.colorImage}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* SIZE */}
            <Text style={styles.title}>Select Size</Text>

            <ScrollView horizontal style={{ marginTop: 10 }}>
              {selectedColor?.variants.map((v, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setSelectedVariant(v)}
                  style={[
                    styles.sizeBtn,
                    selectedVariant?.measurement_value === v.measurement_value &&
                      styles.selectedSize
                  ]}
                >
                  <Text>{v.measurement_value}</Text>
                  <Text>Stock: {v.stock}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* DESCRIPTION */}
            <Text style={styles.title}>Product Description</Text>
            <Text style={styles.description}>
              {product.description}
            </Text>

          </View>
        </ScrollView>

        {/* ✅ ADMIN BUTTON (UNCHANGED) */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={() =>{
              
              navigation.navigate("EditProduct", {
                color: selectedColor,
                variant: selectedVariant,
                product: product
              })
            }}
          >
            <Text style={styles.cartText}>
              Update Product
            </Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size="large" />
          </View>
        )}
      </View>

      {/* ZOOM */}
      <ImageZoomModal
        visible={visible}
        images={zoomImages}
        index={zoomIndex}
        onClose={() => setVisible(false)}
      />

    </SafeAreaView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({

  safeArea: { flex: 1, backgroundColor: '#fff' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    alignItems: 'center'
  },

  headerTitle: { fontSize: 18, fontWeight: 'bold' },

  image: { width, height: 300 },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    margin: 10
  },

  dot: {
    width: 8,
    height: 8,
    backgroundColor: '#ccc',
    margin: 4,
    borderRadius: 4
  },

  activeDot: { backgroundColor: 'green' },

  container: { padding: 15 },

  name: { fontSize: 20, fontWeight: 'bold' },

  price: {
    fontSize: 18,
    color: '#e53935',
    marginVertical: 5,
    fontWeight: 'bold'
  },

  title: { marginTop: 15, fontWeight: 'bold' },

  description: { marginTop: 8, color: '#444' },

  sizeBtn: {
    padding: 10,
    borderWidth: 1,
    marginRight: 10,
    borderRadius: 6
  },

  selectedSize: { backgroundColor: '#ddd' },

  bottomBar: { padding: 15 },

  cartBtn: {
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },

  cartText: { color: '#fff', fontWeight: 'bold' },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },

  colorImageBox: {
    width: 75,
    height: 70,
    borderRadius: 10,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center'
  },

  selectedColor: {
    borderWidth: 2,
    borderColor: '#000'
  },

  colorImage: {
    width: '100%',
    height: '100%'
  }

});