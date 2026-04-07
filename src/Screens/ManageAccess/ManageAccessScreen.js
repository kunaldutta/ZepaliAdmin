import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import {BASE_URL} from '../../network/apiClient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {colors} from '../../styles/globalStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ManageAccessScreen() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAdminOwner, setIsAdminOwner] = useState(false);

  const listRef = useRef(null);              // ✅ NEW
  const scrollOffset = useRef(0);            // ✅ NEW

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    const data = await AsyncStorage.getItem('USER_ACCESS_DATA');
    const parsed = JSON.parse(data);
    setIsAdminOwner(parsed.some(item => item.admin_access === "owner"));
   
    try {
      const res = await fetch(`${BASE_URL}/get_admin_members.php`);
      const json = await res.json();

      if (json.status) {
        setData(json.data);

        // ✅ Restore scroll AFTER render
        setTimeout(() => {
          listRef.current?.scrollToOffset({
            offset: scrollOffset.current,
            animated: false,
          });
        }, 100);
      }
    } catch (e) {
      console.log(e);
    }
    setLoading(false);
  };

  /* ================= ROLE SELECTION ================= */

  const showRoleSelection = (accessId) => {
    Alert.alert(
      "Select Role",
      "Choose role for this user",
      [
        {
          text: "Owner",
          onPress: () => updateAccess(accessId, "owner", "approved"),
        },
        {
          text: "Member",
          onPress: () => updateAccess(accessId, "member", "approved"),
        },
        {
          text: "Delivery Boy",
          onPress: () => updateAccess(accessId, "delivery-boy", "approved"),
        },
        {
          text: "External Member",
          onPress: () => updateAccess(accessId, "external-member", "approved"),
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  /* ================= UPDATE ================= */

  const updateAccess = async (accessId, role, status) => {
    try {
      const formData = new FormData();
      formData.append("access_id", accessId);
      formData.append("admin_access", role);
      formData.append("status", status);

      const res = await fetch(`${BASE_URL}/update_admin_access.php`, {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (json.status) {
        Alert.alert("Success", json.message);

        // ✅ Refresh BUT keep scroll
        fetchAdmins();
      } else {
        Alert.alert("Error", json.message);
      }
    } catch (e) {
      Alert.alert("Error", "Something went wrong");
    }
  };

  /* ================= STATUS BADGE ================= */

  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return {backgroundColor: "#28a745"};
      case "rejected":
        return {backgroundColor: "#dc3545"};
      default:
        return {backgroundColor: "#ffc107"};
    }
  };

  /* ================= UI ================= */

  const renderItem = ({item}) => {
    return (
      <View style={styles.card}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.mobile}>{item.mobile_no}</Text>

        {item.access_list.map(access => (
          <View key={access.access_id} style={styles.row}>

            <View style={styles.rowTop}>
              <Text style={styles.category}>
                Category: {access.category_name}
              </Text>

              <View style={[styles.statusBadge, getStatusStyle(access.status)]}>
                <Text style={styles.statusText}>{access.status}</Text>
              </View>
            </View>

            <Text style={styles.role}>
              Role: {access.admin_access || "N/A"}
            </Text>

            { isAdminOwner && (<View style={styles.btnRow}>
              <TouchableOpacity
                style={styles.approve}
                onPress={() => showRoleSelection(access.access_id)}
              >
                <Text style={styles.btnText}>Approve</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.reject}
                onPress={() =>
                  updateAccess(access.access_id, "member", "rejected")
                }
              >
                <Text style={styles.btnText}>Reject</Text>
              </TouchableOpacity>
            </View>)}

          </View>
        ))}
      </View>
    );
  };

  if (loading) {
    return <ActivityIndicator style={{marginTop: 50}} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        ref={listRef}   // ✅ NEW
        data={data}
        keyExtractor={(item) => item.admin_id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{padding: 10}}

        // ✅ Track scroll position
        onScroll={(event) => {
          scrollOffset.current = event.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
      />
    </SafeAreaView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10,
    elevation: 2,
  },

  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: "#000",
  },

  mobile: {
    fontSize: 13,
    color: "#666",
    marginBottom: 8,
  },

  row: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#f9f9f9",
  },

  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  category: {
    fontSize: 14,
    fontWeight: '500',
  },

  role: {
    marginTop: 4,
    fontSize: 13,
    color: "#444",
  },

  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
  },

  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: '600',
  },

  btnRow: {
    flexDirection: 'row',
    marginTop: 10,
  },

  approve: {
    backgroundColor: "#28a745",
    padding: 8,
    borderRadius: 6,
    marginRight: 10,
  },

  reject: {
    backgroundColor: "#dc3545",
    padding: 8,
    borderRadius: 6,
  },

  btnText: {
    color: "#fff",
    fontWeight: '600',
  },
});