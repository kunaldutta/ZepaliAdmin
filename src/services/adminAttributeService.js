import { get } from '../network/apiService';
import API from '../network/apiEndpoints';

/* ================= GET ATTRIBUTES ================= */

export const fetchAttributesAPI = async (
  categoryId,
) => {
  try {

    const res = await get(
      `${API.GET_PRODUCT_ATTRIBUTES}?category_id=${categoryId}`
    );

    console.log(
      'Attributes API:',
      res,
    );

    return res;

  } catch (error) {

    console.log(
      'fetchAttributesAPI ERROR:',
      error,
    );

    throw error;
  }
};

export const fetchMeasurementUnitsAPI = async (
  categoryId,
) => {

  const response = await get(
    `${API.GET_PRODUCT_MEASUREMENT_UNITS}?category_id=${categoryId}`
  );

  return response;
};