import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
  Image,
  Linking,
} from 'react-native';

import AsyncStorage
from '@react-native-async-storage/async-storage';
import {SafeAreaView} from 'react-native-safe-area-context';

import DropdownField from '../../Components/DropdownField';
import RNBluetoothClassic from 'react-native-bluetooth-classic';


import {
  getAdminOrderDetailsAPI,
  getDeliveryMembersAPI,
  assignDeliveryMemberAPI,
  updateOrderStatusAPI,
} from '../../services/adminOrder';

const AdminOrderDetailsScreen = ({
  route,
  navigation,
}) => {

  const {orderId} =
    route.params;
  console.log('ORDER ID', route.params);
  const [loading, setLoading] =
    useState(true);

  const [order, setOrder] =
    useState(null);

  const [adminId, setAdminId] =
    useState(null);

  const [deliveryMembers,
    setDeliveryMembers] =
    useState([]);

  const [
    selectedDeliveryMember,
    setSelectedDeliveryMember,
  ] = useState('');

  const [
    selectedOrderStatus,
    setSelectedOrderStatus,
  ] = useState('');

  const [
    memberModalVisible,
    setMemberModalVisible,
  ] = useState(false);

  const [
    statusModalVisible,
    setStatusModalVisible,
  ] = useState(false);

  const [invoicePreviewVisible, setInvoicePreviewVisible] = useState(false);
  const [invoiceText, setInvoiceText] = useState("");
  const [addressPreviewVisible, setAddressPreviewVisible] = useState(false);
  const [addressText, setAddressText] = useState("");
  const orgName = 'Zepali Pvt. Ltd.'
  const GST_No = '36AACCZ9808Q1ZD';
  const PAN_No = 'AACCZ9808Q';
  const CIN_No = 'U47912TS2026PTC214704';
  const TAN_No = 'HYDZ09202E';
  const orgAddress = ' Plot N0. - 22, Anand Nagar, Kondapur,\r\n Kothaguda, Rangareddy, \r\n Serilingampally, Hyderabad - 500084';
  const support_No = '+91 7842366922';
  const support_email = 'support@zepali.net';
  

  const ORDER_STATUS = [
    'PLACED',
    'CONFIRMED',
    'ASSIGNED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ];

  useEffect(() => {
    loadData();
  }, []);

  const updateItemStatus = async (
  orderItemId,
  status,
) => {

  try {

    const res =
      await updateOrderStatusAPI({

        order_id: orderId,

        order_item_id: orderItemId,

        admin_id: adminId,

        status,

        remarks:
          'Updated by Admin',
      });

    if (res?.status) {

      Alert.alert(
        'Success',
        'Item status updated',
      );

      await getOrderDetails();

    } else {

      Alert.alert(
        'Error',
        res?.message,
      );
    }

  } catch (e) {

    Alert.alert(
      'Error',
      'Unable to update item status',
    );
  }
};

  const loadData = async () => {

    try {

      setLoading(true);

      const user =
        await AsyncStorage.getItem(
          'USER_DATA',
        );

      if (user) {

        const parsed =
          JSON.parse(user);

        setAdminId(parsed.id);
      }

      await Promise.all([
        getOrderDetails(),
        getDeliveryMembers(),
      ]);

    } catch (e) {

      console.log(e);

    } finally {

      setLoading(false);
    }
  };

  const getOrderDetails =
    async () => {

      try {

        const res =
          await getAdminOrderDetailsAPI({
            order_id: orderId,
          });

        if (res?.status) {

          setOrder(
            res.order,
          );

          setSelectedOrderStatus(
            res.order.order_status,
          );

          if (
            res.order.delivery_member
              ?.id
          ) {

            setSelectedDeliveryMember(
              String(
                res.order.delivery_member.id,
              ),
            );
          }
        }

      } catch (e) {

        console.log(
          'ORDER DETAILS ERROR',
          e,
        );
      }
    };

  const getDeliveryMembers =
    async () => {

      try {

        const res =
          await getDeliveryMembersAPI(
            {},
          );

        if (res?.status) {

          setDeliveryMembers(
            res.members || [],
          );
        }

      } catch (e) {

        console.log(
          'DELIVERY MEMBER ERROR',
          e,
        );
      }
    };

  const assignMember =
    async memberId => {

      try {

        const res =
          await assignDeliveryMemberAPI({
            order_id: orderId,
            delivery_member_id:
              memberId,
            admin_id: adminId,
          });

        if (res?.status) {

          Alert.alert(
            'Success',
            'Delivery member assigned',
          );

          setMemberModalVisible(
            false,
          );

          await getOrderDetails();

        } else {

          Alert.alert(
            'Error',
            res?.message ||
              'Something went wrong',
          );
        }

      } catch (e) {

        Alert.alert(
          'Error',
          'Unable to assign member',
        );
      }
    };

  const updateStatus =
    async status => {
  //     if (status === order.order_status) {
  //   Alert.alert(
  //     'Already Updated',
  //     'This order is already in "' + status + '" status.'
  //   );
  //   return;
  // }
  const alreadyExists = order.history?.some(
    item => item.status === status
  );

  if (alreadyExists) {
    Alert.alert(
      'Invalid Status',
      `"${status}" status has already been used for this order.`
    );
    return;
  }
      try {

        const res =
          await updateOrderStatusAPI({
            order_id: orderId,
            admin_id: adminId,
            status,
            remarks:
              'Status updated from Admin',
          });

        if (res?.status) {

          Alert.alert(
            'Success',
            'Order status updated',
          );

          setStatusModalVisible(
            false,
          );

          await getOrderDetails();

        } else {

          Alert.alert(
            'Error',
            res?.message,
          );
        }

      } catch (e) {

        Alert.alert(
          'Error',
          'Unable to update status',
        );
      }
    };

  if (
    loading ||
    !order
  ) {

    return (

      <View
        style={
          styles.loaderContainer
        }>

        <ActivityIndicator
          size="large"
        />

      </View>
    );
  }

  const openNavigation = () => {
  const latitude = order?.delivery_address?.latitude;
  const longitude = order?.delivery_address?.longitude;

  if (!latitude || !longitude) {
    Alert.alert('Location not available');
    return;
  }

  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  const url = Platform.OS === 'ios'
    ? `http://maps.apple.com/?daddr=${lat},${lng}`
    : `google.navigation:q=${lat},${lng}`;

  Linking.openURL(url).catch(() => {
    // Fallback if Google Maps navigation is unavailable
    const fallback = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Linking.openURL(fallback);
  });
};

const makePhoneCall = (phoneNumber) => {
  if (!phoneNumber) {
    Alert.alert('Phone number not available');
    return;
  }

  Linking.openURL(`tel:${phoneNumber}`).catch(() => {
    Alert.alert('Unable to open dialer');
  });
};
const printAddress = async (order) => {
  try {

    const devices = await RNBluetoothClassic.getBondedDevices();

    const printer = devices.find(
      d => d.name === "Printer001"
    );

    if (!printer) {
      Alert.alert("Printer not found");
      return;
    }

    await printer.connect();

    const address =
`
================================
        DELIVERY ADDRESS
================================

Name : ${order.delivery_address.user_name}

Mobile : ${order.delivery_address.contact_no}

Address :
${order.delivery_address.address_1}

${order.delivery_address.address_2}

Landmark : ${order.delivery_address.land_mark}

${order.delivery_address.city}

${order.delivery_address.state}

${order.delivery_address.zip_code}

--------------------------------

Order :
${order.order_no}

Customer :
${order.customer_name}

================================



`;

    await printer.write(address);

    // Uncomment later if you want to disconnect
    // await printer.disconnect();

  } catch (e) {

    console.log(e);

    Alert.alert(
      "Print Error",
      e.message
    );

  }
};

const printInvoice = async (order) => {
  try {

    const devices = await RNBluetoothClassic.getBondedDevices();

    const printer = devices.find(
      d => d.name === "Printer001"
    );

    if (!printer) {
      Alert.alert("Printer not found");
      return;
    }

    await printer.connect();
  //   const orgName = 'Zepali Pvt. Ltd.'
  // const GST_No = '1234567890'
  // const PAN_No = '1234567890'
  // const CIN_No = '1234567890'
  // const orgAddress = 'Plot N0. - 22, Anand Nagar, Kondapur \n Kothaguda, Rangareddy, \n Serilingampally, Hyderabad - 500084';

    let receipt = "";

    receipt += "================================\r\n";
    receipt += "            ZEPALI\r\n";
    receipt += "================================\r\n\r\n";

    receipt += `        ${orgName}\r\n`;
    receipt += `       \r\n`;
    receipt += `GST No.: ${GST_No}\r\n`;
    receipt += `PAN No.: ${PAN_No}\r\n`;
    receipt += `CIN No.: ${CIN_No}\r\n`;
    receipt += `TAN No.: ${TAN_No}\r\n`;
    receipt += `       \r\n`;
    receipt += `Address:        \r\n`;
    receipt += `       \r\n`;
    receipt += `${orgAddress}\r\n\n`;
    receipt += `Contact Us: \r\n`;
    receipt += `Mob: ${support_No}\r\n`;
    receipt += `Email: ${support_email}\r\n`;
    receipt += "================================\r\n\r\n";


    receipt += `Order : ${order.order_no}\r\n`;
    receipt += `Date  : ${order.created_at}\r\n`;
    receipt += `Payment : ${order.payment_method}\r\n`;
    receipt += `Status  : ${order.order_status}\r\n`;

    receipt += "\r\n";
    receipt += "--------------------------------\r\n";

    order.items.forEach((item) => {

      receipt += `${item.product_name}\r\n`;

      if (item.measurement) {
        receipt += `Size  : ${item.measurement}\r\n`;
      }

      if (item.color) {
        receipt += `Color : ${item.color}\r\n`;
      }

      receipt += `Qty ${item.quantity} x Rs. ${parseFloat(item.product_price).toFixed(2)}\r\n`;

      receipt += `Total Rs.${parseFloat(item.total_price).toFixed(2)}\r\n`;

      receipt += "--------------------------------\r\n";

    });

    receipt += "\r\n";

    receipt += `Subtotal : Rs. ${parseFloat(order.total_original_price).toFixed(2)}\r\n`;
    receipt += `Discount : Rs. ${parseFloat(order.total_discount).toFixed(2)}\r\n`;
    receipt += `GST      : Rs. ${parseFloat(order.gst_amount).toFixed(2)}\r\n`;
    receipt += `Delivery : Rs. ${parseFloat(order.delivery_charge).toFixed(2)}\r\n`;

    if (parseFloat(order.points_discount) > 0) {
      receipt += `Points   : Rs. ${parseFloat(order.points_discount).toFixed(2)}\r\n`;
    }

    receipt += "================================\r\n";

    receipt += `Grand Total : Rs. ${parseFloat(order.grand_total).toFixed(2)}\r\n`;

    receipt += "================================\r\n\r\n";

    receipt += "        Thank You\r\n\r\n\r\n";

    await printer.write(receipt);

    // await printer.disconnect();

  } catch (e) {

    console.log(e);

    Alert.alert(
      "Print Error",
      e.message
    );

  }
};

const previewInvoice = (order) => {

  let receipt = "";

  receipt += "================================\n";
  receipt += "            ZEPALI\n";
  receipt += "================================\n\n";

    receipt += `        ${orgName}\r\n`;
    receipt += `       \r\n`;
    receipt += `GST No.: ${GST_No}\r\n`;
    receipt += `PAN No.: ${PAN_No}\r\n`;
    receipt += `CIN No.: ${CIN_No}\r\n`;
    receipt += `TAN No.: ${TAN_No}\r\n`;
    receipt += `       \r\n`;
    receipt += `Address:        \r\n`;
    receipt += `       \r\n`;
    receipt += `${orgAddress}\r\n\n`;
    receipt += `Contact Us: \r\n`;
    receipt += `Mob: ${support_No}\r\n`;
    receipt += `Email: ${support_email}\r\n`;
    receipt += "================================\r\n\r\n";
    

  receipt += `Order : ${order.order_no}\n`;
  receipt += `Date  : ${order.created_at}\n`;
  receipt += `Payment : ${order.payment_method}\n`;
  receipt += `Status  : ${order.order_status}\n\n`;

  receipt += "--------------------------------\n";

  order.items.forEach(item => {

    receipt += `${item.product_name}\n`;

    if (item.measurement)
      receipt += `Size  : ${item.measurement}\n`;

    if (item.color)
      receipt += `Color : ${item.color}\n`;

    receipt += `Qty ${item.quantity} x Rs. ${item.product_price}\n`;

    receipt += `Total Rs. ${item.total_price}\n`;

    receipt += "--------------------------------\n";

  });

  receipt += "\n";

  receipt += `Subtotal : Rs. ${order.total_original_price}\n`;
  receipt += `Discount : Rs. ${order.total_discount}\n`;
  receipt += `GST      : Rs. ${order.gst_amount}\n`;
  receipt += `Delivery : Rs. ${order.delivery_charge}\n`;

  if (parseFloat(order.points_discount) > 0) {
    receipt += `Points   : Rs. ${order.points_discount}\n`;
  }

  receipt += "================================\n";

  receipt += `Grand Total : Rs. ${order.grand_total}\n`;

  receipt += "================================\n\n";

  receipt += "        Thank You\n\n\n";

  setInvoiceText(receipt);
  setInvoicePreviewVisible(true);
};

const previewAddress = (order) => {

  let address = "";

  address += "================================\n";
  address += "        DELIVERY ADDRESS\n";
  address += "================================\n\n";

  address += `Name : ${order.delivery_address.user_name}\n\n`;

  address += `Mobile : ${order.delivery_address.contact_no}\n\n`;

  address += "Address :\n";

  address += `${order.delivery_address.address_1}\n`;

  address += `${order.delivery_address.address_2}\n`;

  if (order.delivery_address.land_mark) {

    address += `Landmark : ${order.delivery_address.land_mark}\n`;

  }

  address += `${order.delivery_address.city}\n`;

  address += `${order.delivery_address.state}\n`;

  address += `${order.delivery_address.zip_code}\n\n`;

  address += "--------------------------------\n";

  address += `Order No :\n`;

  address += `${order.order_no}\n\n`;

  address += `Customer :\n`;

  address += `${order.customer_name}\n`;

  address += "\n================================\n\n\n";

  setAddressText(address);

  setAddressPreviewVisible(true);

};

  return (
    <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                          <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => navigation.goBack()}
                          >
                            <Text style={styles.backText}>←</Text>
                          </TouchableOpacity>
                
                          <Text style={styles.headerTitle}>Add Offers</Text>
                          <View style={{width: 40}} />
                        </View>
    <View
      style={
        styles.container
      }>

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }>

        {/* ORDER INFO */}

        <View
          style={
            styles.card
          }>
          <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 8,
              }}
            >
          <Text
            style={
              styles.heading
            }>

            Order Information

          </Text>

          <TouchableOpacity
                style={styles.callButton}
                onPress={() =>{previewInvoice(order);}}
                  
              >
                <Text style={styles.callButtonText}>Print Invoice</Text>
              </TouchableOpacity>
          </View>

          <Text>
            Order No :
            {' '}
            {
              order.order_no
            }
          </Text>

          <Text>
            Status :
            {' '}
            {
              order.order_status
            }
          </Text>

          <Text>
            Payment :
            {' '}
            {
              order.payment_method
            }
          </Text>

          <Text>
            Payment Status :
            {' '}
            {
              order.payment_status
            }
          </Text>

          <Text>
            Total :
            ₹
            {
              order.grand_total
            }
          </Text>

        </View>

        {/* CUSTOMER */}

        <View
          style={
            styles.card
          }>

          <Text
            style={
              styles.heading
            }>

            Customer Details

          </Text>

          <Text>
            Name :
            {' '}
            {
              order.customer_name
            }
          </Text>

          <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 8,
              }}
            >
              <Text>
                Mobile : {order.customer_mobile}
              </Text>

              <TouchableOpacity
                style={styles.callButton}
                onPress={() =>
                  makePhoneCall(order.customer_mobile)
                }
              >
                <Text style={styles.callButtonText}>📞 Call</Text>
              </TouchableOpacity>
            </View>

        </View>
                {/* ADDRESS */}

        <View style={styles.card}>
        <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 8,
              }}
            >
          <Text style={styles.heading}>
            Delivery Address
          </Text>
          <TouchableOpacity
                style={styles.callButton}
                onPress={() =>
                  {previewAddress(order)}
                }
              >
                <Text style={styles.callButtonText}>Print Address</Text>
              </TouchableOpacity>
          </View>

          <Text>
            {order.delivery_address?.address_1}
          </Text>

          <Text>
            {order.delivery_address?.address_2}
          </Text>

          <Text>
            {order.delivery_address?.city},
            {' '}
            {order.delivery_address?.state}
          </Text>

          <Text>
            {order.delivery_address?.zip_code}
          </Text>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 8,
            }}
          >
            <Text>
              Contact : {order.delivery_address?.contact_no}
            </Text>

            <TouchableOpacity
              style={styles.callButton}
              onPress={() =>
                makePhoneCall(order.delivery_address?.contact_no)
              }
            >
              <Text style={styles.callButtonText}>📞 Call</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.navigateButton}
            onPress={openNavigation}
          >
            <Text style={styles.navigateButtonText}>
              Map Navigate
            </Text>
          </TouchableOpacity>

        </View>

        {/* DELIVERY MEMBER */}

        <View style={styles.card}>

          <Text style={styles.heading}>
            Delivery Member
          </Text>

          <Text>
            {order.delivery_member?.name || 'Not Assigned'}
          </Text>

          <Text>
            {order.delivery_member?.mobile || ''}
          </Text>

          <DropdownField
            label="Assign Delivery Member"
            value={
              deliveryMembers.find(
                x =>
                  String(x.id) ===
                  selectedDeliveryMember,
              )?.name
            }
            placeholder="Select Delivery Member"
            onPress={() =>
              setMemberModalVisible(true)
            }
          />

        </View>

        {/* UPDATE STATUS */}

        <View style={styles.card}>

          <DropdownField
            label="Order Status"
            value={selectedOrderStatus}
            placeholder="Select Status"
            onPress={() =>
              setStatusModalVisible(true)
            }
          />

          <TouchableOpacity
            style={styles.button}
            onPress={() =>
              updateStatus(
                selectedOrderStatus,
              )
            }>

            <Text style={styles.buttonText}>
              Update Status
            </Text>

          </TouchableOpacity>

        </View>

        {/* PRODUCTS */}

        <View style={styles.card}>

          <Text style={styles.heading}>
            Products
          </Text>

          {order.items?.map(item => (

            <View
              key={item.id}
              style={styles.productCard}>

              {!!item.image && (

                <Image
                  source={{
                    uri: item.image,
                  }}
                  style={styles.productImage}
                />

              )}

              <View
                style={{
                  flex: 1,
                }}>

                <Text
                  style={
                    styles.productTitle
                  }>

                  {item.product_name}

                </Text>

                <Text>
                  Size :
                  {' '}
                  {item.measurement}
                </Text>

                <Text>
                  Color :
                  {' '}
                  {item.color}
                </Text>

                <Text>
                  Qty :
                  {' '}
                  {item.quantity}
                </Text>

                <Text>
                  ₹
                  {item.product_price}
                </Text>

                <Text>
                  Status :
                  {' '}
                  {item.item_status}
                </Text>

                <View style={{marginTop: 10}}>

                  {item.item_status ===
                    'RETURN_REQUESTED' && (

                    <>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() =>
                          updateItemStatus(
                            item.id,
                            'RETURN_APPROVED',
                          )
                        }>

                        <Text style={styles.actionText}>
                          Approve Return
                        </Text>

                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.rejectButton}
                        onPress={() =>
                          updateItemStatus(
                            item.id,
                            'RETURN_REJECTED',
                          )
                        }>

                        <Text style={styles.actionText}>
                          Reject Return
                        </Text>

                      </TouchableOpacity>

                    </>
                  )}

                  {item.item_status ===
                    'RETURN_APPROVED' && (

                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() =>
                        updateItemStatus(
                          item.id,
                          'ITEM_RECEIVED',
                        )
                      }>

                      <Text style={styles.actionText}>
                        Mark Item Received
                      </Text>

                    </TouchableOpacity>

                  )}

                  {item.item_status ===
                    'ITEM_RECEIVED' && (

                    <Text
                      style={{
                        color: 'green',
                        fontWeight: '700',
                      }}>

                      Refund Processing...

                    </Text>

                  )}

                  {item.item_status ===
                    'RETURNED' && (

                    <Text
                      style={{
                        color: 'green',
                        fontWeight: '700',
                      }}>

                      Refund Completed

                    </Text>

                  )}

                </View>
              <View style={{marginTop: 10, height: 100, backgroundColor: '#eee'}}>
                  <Text>{item?.return_request?.reason}</Text>
                  {item?.return_request?.refund_preference === 'UPI' && (
                    <>
                    <Text>Refund Preference: {item?.return_request?.refund_preference}</Text>
                    <Text>UPI ID: {item?.return_request?.refund_upi_id}</Text>
                    </>
                  )}
                  {item?.return_request?.refund_preference === 'BANK' && (
                    <>
                    <Text>Account Holder Name: {item?.return_request?.account_holder_name}</Text>
                    <Text>Bank Name: {item?.return_request?.bank_name}</Text>
                    <Text>Account Number: {item?.return_request?.account_number}</Text>
                    <Text>IFSC Code: {item?.return_request?.ifsc_code}</Text>
                    </>
                  )}

                </View>
              </View>

            </View>

          ))}

        </View>

        {/* HISTORY */}

        <View style={styles.card}>

          <Text style={styles.heading}>
            Order History
          </Text>

          {order.history?.map(
            history => (

              <View
                key={history.id}
                style={
                  styles.historyItem
                }>

                <Text
                  style={
                    styles.historyStatus
                  }>

                  {history.status}

                </Text>

                <Text>
                  {
                    history.remarks
                  }
                </Text>

                <Text>
                  By :
                  {' '}
                  {
                    history.admin_name
                  }
                </Text>

                <Text>
                  {
                    history.created_at
                  }
                </Text>

              </View>

            ),
          )}

        </View>

      </ScrollView>

      {/* DELIVERY MEMBER MODAL */}

      <Modal
        visible={
          memberModalVisible
        }
        transparent
        animationType="slide">

        <View
          style={
            styles.modalContainer
          }>

          <View
            style={
              styles.modalContent
            }>

            <FlatList
              data={
                deliveryMembers
              }
              keyExtractor={item =>
                String(item.id)
              }
              renderItem={({
                item,
              }) => (

                <TouchableOpacity
                  style={
                    styles.modalItem
                  }
                  onPress={() => {

                    setSelectedDeliveryMember(
                      String(item.id),
                    );

                    assignMember(
                      item.id,
                    );
                  }}>

                  <Text>
                    {item.name}
                  </Text>

                </TouchableOpacity>

              )}
            />

            <TouchableOpacity
              style={
                styles.closeButton
              }
              onPress={() =>
                setMemberModalVisible(
                  false,
                )
              }>

              <Text>
                Close
              </Text>

            </TouchableOpacity>

          </View>

        </View>

      </Modal>

      {/* STATUS MODAL */}

      <Modal
        visible={
          statusModalVisible
        }
        transparent
        animationType="slide">

        <View
          style={
            styles.modalContainer
          }>

          <View
            style={
              styles.modalContent
            }>

            <FlatList
              data={ORDER_STATUS}
              keyExtractor={item =>
                item
              }
              renderItem={({
                item,
              }) => (

                <TouchableOpacity
                  style={
                    styles.modalItem
                  }
                  onPress={() => {

                    setSelectedOrderStatus(
                      item,
                    );

                    setStatusModalVisible(
                      false,
                    );
                  }}>

                  <Text>
                    {item}
                  </Text>

                </TouchableOpacity>

              )}
            />

            <TouchableOpacity
              style={
                styles.closeButton
              }
              onPress={() =>
                setStatusModalVisible(
                  false,
                )
              }>

              <Text>
                Close
              </Text>

            </TouchableOpacity>

          </View>

        </View>

      </Modal>
<Modal
  visible={invoicePreviewVisible}
  animationType="slide"
>
  <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>

    <ScrollView
      contentContainerStyle={{
        padding: 20,
        paddingTop: 50,
        paddingBottom: 30,
      }}
    >

      <Text
        style={{
          fontFamily: "monospace",
          fontSize: 15,
          lineHeight: 24,
        }}
      >
        {invoiceText}
      </Text>

    </ScrollView>

    <TouchableOpacity
      style={styles.button}
      onPress={() => {
        setInvoicePreviewVisible(false);
        printInvoice(order)
      }}
    >
      <Text style={styles.buttonText}>
        Print
      </Text>
    </TouchableOpacity>
    <TouchableOpacity
      style={styles.button}
      onPress={() => {
        setInvoicePreviewVisible(false);
      }}
    >
      <Text style={styles.buttonText}>
        Cancel
      </Text>
    </TouchableOpacity>

  </SafeAreaView>
</Modal>

<Modal
  visible={addressPreviewVisible}
  animationType="slide"
>

  <SafeAreaView
    style={{
      flex: 1,
      backgroundColor: "#fff",
    }}
  >

    <ScrollView
      contentContainerStyle={{
        padding: 20,
        paddingTop: 50,
        paddingBottom: 30,
      }}
    >

      <Text
        style={{
          fontFamily: "monospace",
          fontSize: 15,
          lineHeight: 24,
        }}
      >
        {addressText}
      </Text>

    </ScrollView>

    <TouchableOpacity
      style={styles.button}
      onPress={() => {

        setAddressPreviewVisible(false);

        printAddress(order);

      }}
    >

      <Text style={styles.buttonText}>
        Print
      </Text>

    </TouchableOpacity>

    <TouchableOpacity
      style={styles.button}
      onPress={() => {

        setAddressPreviewVisible(false);

      }}
    >

      <Text style={styles.buttonText}>
        Cancel
      </Text>

    </TouchableOpacity>

  </SafeAreaView>

</Modal>
    </View>
    
    </SafeAreaView>
  );
};

export default
AdminOrderDetailsScreen;

const styles =
StyleSheet.create({
safeArea: {flex: 1, backgroundColor: "#fff"},
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    backgroundColor: '#fff',
    margin: 12,
    padding: 15,
    borderRadius: 10,
    elevation: 3,
  },

  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },

  button: {
    height: 50,
    backgroundColor: '#1e88e5',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },

  productCard: {
    flexDirection: 'row',
    marginBottom: 15,
  },

  productImage: {
    width: 90,
    height: 90,
    borderRadius: 8,
    marginRight: 12,
  },

  productTitle: {
    fontSize: 16,
    fontWeight: '700',
  },

  historyItem: {
    borderLeftWidth: 3,
    borderLeftColor: '#1e88e5',
    paddingLeft: 10,
    marginBottom: 15,
  },

  historyStatus: {
    fontWeight: '700',
    fontSize: 15,
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor:
      'rgba(0,0,0,0.4)',
  },

  modalContent: {
    backgroundColor: '#fff',
    maxHeight: '60%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },

  modalItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },

  closeButton: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
  },
  backText: {
    fontSize: 22,
    color: "#041f3c",
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },

  actionButton: {
  marginTop: 8,
  backgroundColor: '#1e88e5',
  paddingVertical: 10,
  borderRadius: 8,
  alignItems: 'center',
},

rejectButton: {
  marginTop: 8,
  backgroundColor: '#e53935',
  paddingVertical: 10,
  borderRadius: 8,
  alignItems: 'center',
},

actionText: {
  color: '#fff',
  fontWeight: '700',
},
navigateButton: {
  marginTop: 15,
  backgroundColor: '#2E7D32',
  height: 48,
  borderRadius: 8,
  justifyContent: 'center',
  alignItems: 'center',
},

navigateButtonText: {
  color: '#fff',
  fontSize: 16,
  fontWeight: '700',
},
callButton: {
  backgroundColor: '#4CAF50',
  paddingHorizontal: 16,
  paddingVertical: 8,
  borderRadius: 8,
},

callButtonText: {
  color: '#fff',
  fontWeight: '700',
  fontSize: 14,
},

});