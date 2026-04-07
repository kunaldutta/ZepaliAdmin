import { get, post } from '../network/apiService';
import API from '../network/apiEndpoints';

export const rechargeMobile = async (data) => {
  return await post(API.RECHARGE, data);
};