import { get, post } from '../network/apiService';
import API from '../network/apiEndpoints';

/* FETCH PRODUCTS */

export const fetchProducts = async () => {
  try {
    const data = await get(API.PRODUCTS);
    return data;
  } catch (error) {
    console.log("fetchProducts ERROR:", error);
    throw error;
  }
};

/* ADD PRODUCT */

export const addProduct = async (data) => {
  try {
    const response = await post(API.ADD_PRODUCT, data);
    return response;
  } catch (error) {
    console.log("addProduct ERROR:", error);
    throw error;
  }
};

/* HOME DATA */

export const getHomeData = async (lang, vendorId) => {
  
  const url = `${API.HOME}?lang=${lang}&country_code=+91&vendor_id=${vendorId}`;
  console.log("getHomeData called with lang:", lang, "vendorId:", vendorId);
  console.log("Calling API:", url);

  try {

    const response = await get(url);

    console.log("Home API response:", response);

    return response;

  } catch (error) {

    console.log("getHomeData ERROR:", error);

    throw error;

  }

};
export const getProductDetail = async (productId, color = '') => {

  let url = `${API.GET_PRODUCT_DETAIL}?product_id=${productId}&lang=${"+91"}`;

  // ✅ USE COLOR (NAME) INSTEAD OF color_code
  if (color) {
    url += `&color=${encodeURIComponent(color)}`;
  }

  console.log("Calling Product Detail API:", url);

  try {

    const response = await get(url);

    console.log("Product Detail response:", response);

    return response;

  } catch (error) {

    console.log("getProductDetail ERROR:", error);

    throw error;

  }

};