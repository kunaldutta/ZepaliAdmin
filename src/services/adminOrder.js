import { get, post } from '../network/apiService';
import API from '../network/apiEndpoints';

/* =========================
   ADMIN ORDERS
========================= */

export const getAdminOrdersAPI =
  async data => {

    return await post(
      API.GET_ADMIN_ORDERS,
      data,
    );
};

/* =========================
   ORDER DETAILS
========================= */

export const getAdminOrderDetailsAPI =
  async data => {

    return await post(
      API.GET_ADMIN_ORDER_DETAILS,
      data,
    );
};

/* =========================
   DELIVERY MEMBERS
========================= */

export const getDeliveryMembersAPI =
  async data => {

    return await post(
      API.GET_DELIVERY_MEMBERS,
      data,
    );
};

/* =========================
   ASSIGN DELIVERY MEMBER
========================= */

export const assignDeliveryMemberAPI =
  async data => {

    return await post(
      API.ASSIGN_DELIVERY_MEMBER,
      data,
    );
};

/* =========================
   UPDATE STATUS
========================= */

export const updateOrderStatusAPI =
  async data => {

    return await post(
      API.UPDATE_ORDER_STATUS,
      data,
    );
};