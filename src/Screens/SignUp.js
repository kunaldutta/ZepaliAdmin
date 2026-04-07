import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useNavigation} from '@react-navigation/native';
import { BASE_URL } from '../network/apiClient';
import { colors } from '../styles/globalStyles';

/* ================= FLOATING INPUT ================= */

const FloatingInput = ({
  label,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  error,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const isActive = isFocused || value;

  return (
    <View style={{marginBottom: 18}}>
      <View
        style={[
          styles.inputContainer,
          error && {borderColor: 'red'},
          isFocused && {borderColor: '#007bff'},
        ]}
      >
        <Text
          style={[
            styles.floatingLabel,
            {
              top: isActive ? -8 : 18,
              fontSize: isActive ? 12 : 14,
              color: isActive ? '#007bff' : '#999',
            },
          ]}
        >
          {label}
        </Text>

        <TextInput
          value={value}
          style={styles.inputField}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChangeText={onChangeText}
          placeholderTextColor={colors.placeholderTextColor}
        />
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

/* ================= MAIN COMPONENT ================= */

export default function SignUp() {
  const navigation = useNavigation();

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('');

  const [userImage, setUserImage] = useState(null);
  const [docImage, setDocImage] = useState(null);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // ✅ CATEGORY STATES
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);

  // ✅ FETCH CATEGORIES
useEffect(() => {
  fetchCategories();
}, []);

const fetchCategories = async () => {
  try {
    const res = await fetch(`${BASE_URL}/get_categories.php`);
    const json = await res.json();

    if (json.status) {
      setCategories(json.data);
    }
  } catch (e) {
    console.log("Category fetch error", e);
  }
};

  /* -------- IMAGE PICKERS -------- */

  const pickUserImage = () => {
    Alert.alert("Select Image", "Choose Option", [
      {text: "Camera", onPress: () => openCamera(setUserImage)},
      {text: "Gallery", onPress: () => openGallery(setUserImage)},
      {text: "Cancel"},
    ]);
  };

  const pickDocImage = () => {
    openGallery(setDocImage);
  };

  const openCamera = (setter) => {
    launchCamera({mediaType: 'photo'}, response => {
      if (!response.didCancel && response.assets) {
        setter(response.assets[0]);
        setErrors(prev => ({...prev, userImage: ''}));
      }
    });
  };

  const openGallery = (setter) => {
    launchImageLibrary({mediaType: 'photo'}, response => {
      if (!response.didCancel && response.assets) {
        setter(response.assets[0]);
        setErrors(prev => ({...prev, docImage: ''}));
      }
    });
  };

  /* -------- PASSWORD VALIDATION -------- */

  const validatePasswordMatch = (pass, confirm) => {
    if (!confirm.trim()) {
      setErrors(prev => ({...prev, confirmPassword: "Confirm Password is required"}));
      return;
    }

    if (pass !== confirm) {
      setErrors(prev => ({...prev, confirmPassword: "Passwords do not match"}));
    } else {
      setErrors(prev => ({...prev, confirmPassword: ''}));
    }
  };

  /* -------- FORM VALIDATION -------- */

  const validateForm = () => {
    let newErrors = {};

    if (!name.trim()) newErrors.name = "Full Name is required";
    if (!password.trim()) newErrors.password = "Password is required";
    if (!confirmPassword.trim())
      newErrors.confirmPassword = "Confirm Password is required";
    if (password !== confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    if (!address.trim()) newErrors.address = "Address is required";
    if (!mobile.trim()) newErrors.mobile = "Mobile Number is required";
    if (!city.trim()) newErrors.city = "City is required";
    if (!stateVal.trim()) newErrors.stateVal = "State is required";
    if (!zip.trim()) newErrors.zip = "Zip Code is required";
    if (!country.trim()) newErrors.country = "Country is required";
    if (!userImage) newErrors.userImage = "User Image is required";
    if (!docImage) newErrors.docImage = "Document Image is required";
    // ✅ CATEGORY VALIDATION
    if (selectedCategories.length === 0) {
      newErrors.categories = "Please select at least one category";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* -------- SIGN UP -------- */

  const handleSignUp = async () => {
  if (!validateForm()) return;

  setLoading(true);

  let formData = new FormData();
  
  formData.append("name", name);
  formData.append("password", password);
  formData.append("address", address);
  formData.append("mobile_no", mobile);
  formData.append("city", city);
  formData.append("state", stateVal);
  formData.append("zip", zip);
  formData.append("country", country);
  // ✅ SEND CATEGORY IDS
  formData.append("categories", selectedCategories.join(","));

  if (userImage) {
    formData.append("admin_image", {
      uri: userImage.uri,
      type: userImage.type,
      name: userImage.fileName || `user_${Date.now()}.jpg`,
    });
  }

  if (docImage) {
    formData.append("id_proof", {
      uri: docImage.uri,
      type: docImage.type,
      name: docImage.fileName || `doc_${Date.now()}.jpg`,
    });
  }

  try {
    const response = await fetch(
      `${BASE_URL}/admin_signup.php`,
      {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    const result = await response.json();

    if (result.status) {
      Alert.alert("Success", result.message);

      // Optional: clear form after success
      setName('');
      setPassword('');
      setConfirmPassword('');
      setAddress('');
      setMobile('');
      setCity('');
      setStateVal('');
      setZip('');
      setCountry('');
      setUserImage(null);
      setDocImage(null);
      setErrors({});
      setSelectedCategories([]);
    } else {
      Alert.alert("Error", result.message);
    }

  } catch (error) {
    console.log("Signup Error:", error);
    Alert.alert("Error", "Server not responding");
  } finally {
    setLoading(false);
  }
};

  /* -------- UI -------- */

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Sign Up</Text>
          <View style={{width: 40}} />
        </View>

        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >

          <FloatingInput
            label="Full Name"
            value={name}
            error={errors.name}
            onChangeText={(text) => {
              setName(text);
              setErrors(prev => ({...prev, name: ''}));
            }}
          />

          <FloatingInput
            label="Password"
            value={password}
            secureTextEntry
            error={errors.password}
            onChangeText={(text) => {
              setPassword(text);
              setErrors(prev => ({...prev, password: ''}));
              if (confirmPassword) validatePasswordMatch(text, confirmPassword);
            }}
          />

          <FloatingInput
            label="Confirm Password"
            value={confirmPassword}
            secureTextEntry
            error={errors.confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              validatePasswordMatch(password, text);
            }}
          />

          <FloatingInput label="Address" value={address} error={errors.address}
            onChangeText={(text)=>{setAddress(text);setErrors(p=>({...p,address:''}))}} />

          <FloatingInput label="Mobile Number" value={mobile}
            keyboardType="phone-pad"
            error={errors.mobile}
            onChangeText={(text)=>{setMobile(text);setErrors(p=>({...p,mobile:''}))}} />

          <FloatingInput label="City" value={city}
            error={errors.city}
            onChangeText={(text)=>{setCity(text);setErrors(p=>({...p,city:''}))}} />

          <FloatingInput label="State" value={stateVal}
            error={errors.stateVal}
            onChangeText={(text)=>{setStateVal(text);setErrors(p=>({...p,stateVal:''}))}} />

          <FloatingInput label="Zip Code" value={zip}
            keyboardType="number-pad"
            error={errors.zip}
            onChangeText={(text)=>{setZip(text);setErrors(p=>({...p,zip:''}))}} />

          <FloatingInput label="Country" value={country}
            error={errors.country}
            onChangeText={(text)=>{setCountry(text);setErrors(p=>({...p,country:''}))}} />

          {/* ================= CATEGORY UI ================= */}
          <Text style={{fontWeight: 'bold', marginBottom: 10}}>
            Select Categories
          </Text>

          {categories.map(item => {
            const isSelected = selectedCategories.includes(item.id);

            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => {
                  if (isSelected) {
                    setSelectedCategories(prev =>
                      prev.filter(id => id !== item.id)
                    );
                  } else {
                    setSelectedCategories(prev => [...prev, item.id]);
                  }
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderWidth: 1,
                    borderColor: '#333',
                    marginRight: 10,
                    backgroundColor: isSelected ? 'green' : '#fff',
                  }}
                />
                <Text>{item.category_name}</Text>
              </TouchableOpacity>
            );
          })}

          {errors.categories && (
            <Text style={{color: 'red', fontSize: 12}}>
              {errors.categories}
            </Text>
          )}
          {/* USER IMAGE */}
          <TouchableOpacity style={styles.button} onPress={pickUserImage}>
            <Text style={styles.btnText}>Upload User Image</Text>
          </TouchableOpacity>
          {errors.userImage && <Text style={styles.errorText}>{errors.userImage}</Text>}
          {userImage && <Image source={{uri: userImage.uri}} style={styles.image} />}

          {/* DOC IMAGE */}
          <TouchableOpacity style={styles.button} onPress={pickDocImage}>
            <Text style={styles.btnText}>Upload Document Image</Text>
          </TouchableOpacity>
          {errors.docImage && <Text style={styles.errorText}>{errors.docImage}</Text>}
          {docImage && <Image source={{uri: docImage.uri}} style={styles.image} />}

          <TouchableOpacity
            style={[styles.submit, loading && {opacity: 0.7}]}
            onPress={handleSignUp}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> :
              <Text style={styles.btnText}>Sign Up</Text>}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: "#fff"},
  container: {padding: 20},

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
    color: "#007bff",
    fontWeight: "600",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },

  inputContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    height: 55,
    paddingHorizontal: 12,
    justifyContent: "center",
  },

  inputField: {
    fontSize: 14,
    paddingTop: 18,
  },

  floatingLabel: {
    position: "absolute",
    left: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 4,
  },

  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },

  button: {
    backgroundColor: "#666",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },

  submit: {
    backgroundColor: "green",
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },

  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },

  image: {
    width: 120,
    height: 120,
    borderRadius: 10,
    marginBottom: 15,
  },
});