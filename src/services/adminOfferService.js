// services/adminService.js

import { get, post } from '../network/apiService';
import API from '../network/apiEndpoints';

/* ================= GET PRODUCTS ================= */
export const fetchProductsAPI = async () => {
  try {
    const res = await get(API.GET_PRODUCTS);

    console.log("Products API:", res);

    return res;
  } catch (error) {
    console.log("fetchProductsAPI ERROR:", error);
    throw error;
  }
};



/* ================= GET OFFERS ================= */
export const fetchOffersAPI = async () => {
  try {
    const res = await get(API.GET_OFFERS);

    console.log("Offers API:", res);

    return res;
  } catch (error) {
    console.log("fetchOffersAPI ERROR:", error);
    throw error;
  }
};

/* ================= ASSIGN OFFER ================= */
export const assignOfferAPI = async (data) => {
  try {
    const res = await post(API.ASSIGN_OFFER, data);

    console.log("Assign Offer API:", res);

    return res;
  } catch (error) {
    console.log("assignOfferAPI ERROR:", error);
    throw error;
  }
};

export const createOfferAPI = async (data) => {
  try {
    const res = await post(API.ADD_OFFER, data);
    console.log("Create Offer API:", res);
    return res;
  } catch (error) {
    console.log("createOfferAPI ERROR:", error);
    throw error;
  }
};

export const fetchMeasurementsAPI = async (productId) => {
  try {
  return await get(`${API.GET_MEASUREMENTS}?product_id=${productId}`);
  } catch (error) {
    console.log("createOfferAPI ERROR:", error);
    throw error;
  }
};

export const getOffers = async () => {
  return await get(API.GET_OFFERS);
};