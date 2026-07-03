import React,
{
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  StyleSheet,
} from 'react-native';

import AsyncStorage
from '@react-native-async-storage/async-storage';
import {SafeAreaView} from 'react-native-safe-area-context';

import {
  getAdminOrdersAPI,
} from '../../services/adminOrder';

const AdminOrderListScreen = ({
  navigation,
}) => {

  const [orders,setOrders] =
    useState([]);

  const [loading,setLoading] =
    useState(true);

  const [refreshing,setRefreshing] =
    useState(false);

  const [search,setSearch] =
    useState('');

  const [role,setRole] =
    useState('');
  const [selectedTab, setSelectedTab] = useState('PLACED');
  const TABS = [
  {
    title: 'Placed',
    value: 'PLACED',
  },
  {
    title: 'Cancelled',
    value: 'CANCELLED',
  },
  {
    title: 'Return',
    value: 'RETURN',
  },
  {
    title: 'Delivered',
    value: 'DELIVERED',
  },
];

  useEffect(() => {

    loadOrders();

  }, []);

  const loadOrders =
    async () => {

      try {

        setLoading(true);

        const user =
          await AsyncStorage.getItem(
            'USER_DATA'
          );

        const parsedUser =
          JSON.parse(user);

        const response =
          await getAdminOrdersAPI({

            admin_id:
              parsedUser.id

          });

        if (
          response?.status
        ) {

          setOrders(
            response.orders
          );

          setRole(
            response.role
          );
        }

      } catch(e) {

        console.log(e);

      } finally {

        setLoading(false);
        setRefreshing(false);
      }
    };

  const filteredOrders = orders.filter(item => {

  const matchesSearch =
    item.order_no
      ?.toLowerCase()
      .includes(search.toLowerCase());

  if (!matchesSearch) {
    return false;
  }

  switch (selectedTab) {

    case 'PLACED':
      return [
        'PLACED',
        'CONFIRMED',
        'ASSIGNED',
        'OUT_FOR_DELIVERY',
      ].includes(item.order_status);

    case 'CANCELLED':
      return item.order_status === 'CANCELLED';

    case 'RETURN':
      return [
        'RETURN_REQUESTED',
        'RETURN_APPROVED',
        'RETURN_REJECTED',
        'ITEM_RECEIVED',
        'RETURNED',
      ].includes(item.order_status);

    case 'DELIVERED':
      return item.order_status === 'DELIVERED';

    default:
      return true;
  }
});

  const renderItem =
    ({item}) => {

      return (

        <TouchableOpacity
          style={[
            styles.card,
            item.order_status === 'RETURN_REQUESTED' && styles.returnRequestedCard,
            item.order_status === 'RETURN_APPROVED' && styles.returnApprovedCard,
            item.order_status === 'RETURNED' && styles.returnedCard,
            item.order_status === 'CANCELLED' && styles.cancelledCard,
            item.order_status === 'DELIVERED' && styles.deliveredCard,
          ]}
          onPress={() =>
            navigation.navigate(
              'AdminOrderDetailsScreen',
              {
                orderId: item.id,
              },
            )
          }>

          <Text style={[styles.orderNo, {color:item.order_status === 'RETURN_REQUESTED' ? '#fff' : '#380505'}]}>
            {item.order_no}
          </Text>

          <Text style={{color:item.order_status === 'RETURN_REQUESTED' ? '#fff' : '#380505'}}>
            Customer :
            {item.name}
          </Text>

          <Text style={{color:item.order_status === 'RETURN_REQUESTED' ? '#fff' : '#380505'}}>
            Mobile :
            {item.mobile_number}
          </Text>

          <Text style={{color:item.order_status === 'RETURN_REQUESTED' ? '#fff' : '#380505'}}>
            Amount :
            ₹{item.grand_total}
          </Text>

          <Text style={{color:item.order_status === 'RETURN_REQUESTED' ? '#fff' : '#380505'}}>
            Payment :
            {item.payment_method}
          </Text>

          <Text style={{color:item.order_status === 'RETURN_REQUESTED' ? '#fff' : '#380505'}}>
            Status :
            {item.order_status}
          </Text>

          <Text style={{color:item.order_status === 'RETURN_REQUESTED' ? '#fff' : '#380505'}}>
            Items :
            {item.total_items}
          </Text>

          {item.delivery_member_name ? (

            <Text style={{color:item.order_status === 'RETURN_REQUESTED' ? '#fff' : '#380505'}}>

              Delivery :

              {item.delivery_member_name}

            </Text>

          ) : null}

        </TouchableOpacity>
      );
    };

  if (loading) {

    return (
      <View
        style={styles.loader}>
        <ActivityIndicator
          size="large"
        />
      </View>
    );
  }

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
        <View style={styles.tabContainer}>
  {TABS.map(tab => (

    <TouchableOpacity
      key={tab.value}
      style={[
        styles.tabButton,
        selectedTab === tab.value &&
          styles.activeTab,
      ]}
      onPress={() =>
        setSelectedTab(tab.value)
      }>

      <Text
        style={[
          styles.tabText,
          selectedTab === tab.value &&
            styles.activeTabText,
        ]}>

        {tab.title}

      </Text>

    </TouchableOpacity>

  ))}
</View>
    <View
      style={styles.container}>

      <TextInput
        placeholder="Search Order"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      <FlatList
        data={filteredOrders}
        keyExtractor={item =>
          item.id.toString()
        }
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={
              refreshing
            }
            onRefresh={() => {

              setRefreshing(
                true
              );

              loadOrders();

            }}
          />
        }
      />

    </View>
    </SafeAreaView>
  );
};

export default
AdminOrderListScreen;

const styles =
StyleSheet.create({
safeArea: {flex: 1, backgroundColor: "#fff"},
  container:{
    flex:1,
    backgroundColor:'#fff',
  },

  loader:{
    flex:1,
    justifyContent:'center',
  },

  search:{
    margin:12,
    borderWidth:1,
    borderColor:'#ddd',
    borderRadius:8,
    paddingHorizontal:12,
    height:50,
  },

  card:{
    backgroundColor:'#fff',
    marginHorizontal:12,
    marginBottom:12,
    borderRadius:10,
    padding:12,
    elevation:3,
  },

  orderNo:{
    fontWeight:'bold',
    marginBottom:8,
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
  tabContainer: {
  flexDirection: 'row',
  paddingHorizontal: 12,
  paddingVertical: 10,
  backgroundColor: '#fff',
},

tabButton: {
  flex: 1,
  height: 42,
  marginHorizontal: 4,
  borderRadius: 12,
  backgroundColor: '#f2f2f2',
  justifyContent: 'center',
  alignItems: 'center',
},

activeTab: {
  backgroundColor: '#1E88E5',
},

tabText: {
  color: '#444',
  fontWeight: '600',
  fontSize: 13,
},

activeTabText: {
  color: '#fff',
},

returnRequestedCard: {
  backgroundColor: '#e35525', // Light Red
  borderLeftWidth: 6,
  borderLeftColor: '#e8a010',
},

returnApprovedCard: {
  backgroundColor: '#FFF8E1', // Light Orange
  borderLeftWidth: 6,
  borderLeftColor: '#FB8C00',
},

returnedCard: {
  backgroundColor: '#F3E5F5', // Light Purple
  borderLeftWidth: 6,
  borderLeftColor: '#8E24AA',
},

cancelledCard: {
  backgroundColor: '#FFEBEE',
  borderLeftWidth: 6,
  borderLeftColor: '#C62828',
},

deliveredCard: {
  backgroundColor: '#E8F5E9',
  borderLeftWidth: 6,
  borderLeftColor: '#2E7D32',
},

});