import { get, post } from '../network/apiService';
import API from '../network/apiEndpoints';



export const addCity = async (data) => {
  try {
    const response = await post(API.ADD_CITY, data); // ✅ JSON भेज रहे हैं
    return response;
  } catch (error) {
    console.log("addCity ERROR:", error);
    throw error;
  }
};
export const getCities = async () => {
  return await get(API.GET_CITIES, {
    lang: 'en', // ✅ LANGUAGE PARAMETER
  });
};

export const addRoute = async (data) => {
  return await post(API.ADD_ROUTE, data);
};

export const getOperators = async () => {
  return await get(API.GET_OPERATORS);
};

export const addBus = async (data) => {
  console.log("addBus DATA:", data); // ✅ LOGGING THE DATA
  return await post(API.ADD_BUS, data);
};

export const addOperator = async (data) => {
  return await post(API.ADD_OPERATOR, data);
};

export const addSchedule = async (data) => {
  return await post(API.ADD_SCHEDULE, data);
};

export const getSchedules = async (source, destination, lang = 'en') => {
  return await get(
    `${API.GET_SCHEDULES}?source_city_id=${source}&destination_city_id=${destination}&lang=${lang}`
  );
};

export const getBuses = async (vendor_id) => {
  return await get(`${API.GET_BUSES}?vendor_id=${vendor_id}`);
};

export const getRoutes = async () => {
  return await get(API.GET_ROUTES);
};

export const getBusList = async () => {
  return await get(API.GET_BUSES);
};

export const getAllSchedules = async (vendor_id) => {
  return await get(`${API.GET_ALL_SCHEDULES}?vendor_id=${vendor_id}`);
};

export const getAdminBookings = async (vendor_id) => {
  return await get(`${API.GET_ADMIN_BOOKINGS}?vendor_id=${vendor_id}`);
};

export const updateBookingAdmin = async (data) => {
  return await post(API.UPDATE_BOOKING_STATUS, data);
};
