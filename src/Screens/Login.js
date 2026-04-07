import React, {useState, useEffect} from 'react';
import {CommonActions} from '@react-navigation/native';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../localization/i18n';
import { BASE_URL } from '../network/apiClient';
import { colors } from '../styles/globalStyles';
import messaging from '@react-native-firebase/messaging';
import DeviceInfo from 'react-native-device-info';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export default function Login({navigation}) {

  const [mobile, setMobile] = useState('8989898980');
  const [password, setPassword] = useState('12345');//Kun@123
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [fcmToken, setFcmToken] = useState('');
  const [uuid, setUuid] = useState('');


useEffect(() => {
  async function init() {
    // ✅ Request permission (iOS)
    const authStatus = await messaging().requestPermission();
    const uuid = await DeviceInfo.getUniqueId();
    //const uuid = uuidv4();
    console.log('Permission granted==', uuid);
      setUuid(uuid);
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled && Platform.OS !== 'ios') {
      console.log('Permission granted');

      // ✅ IMPORTANT (fix your error)
      await messaging().registerDeviceForRemoteMessages();

      const token = await messaging().getToken();
      setFcmToken(token);
      console.log('FCM Token:', token);
    }
  }

  init();
}, []);
  const validateMobile = mobile => {
    const regex = /^[0-9]{10}$/;
    return regex.test(mobile);
  };

  const onPressLogin = async () => {

    setError('');

    if (!mobile || !password) {
      setError(i18n.t('errorMobilePassword'));
      return;
    }

    if (!validateMobile(mobile)) {
      setError(i18n.t('errorMobile'));
      return;
    }

    setLoading(true);

    try {

      const formData = new FormData();
      formData.append('mobile_no', mobile);
      formData.append('password', password);
      formData.append('fcm_token', fcmToken);
      formData.append('uuid', uuid);

      const response = await fetch(
        `${BASE_URL}/admin_login.php`,
        {
          method: 'POST',
          body: formData,
        },
      );

      const json = await response.json();
      if (json?.status) {
        console.log('Login Success', JSON.stringify(json));
        await AsyncStorage.setItem('USER_DATA', JSON.stringify(json.user));
        await AsyncStorage.setItem('USER_ACCESS_DATA', JSON.stringify(json.access));
        setShowLanguageModal(true);
      } else if (json.message?.toLowerCase().includes('not registered')) {
        setShowRegisterModal(true);
      } else {
        setError(json.message);
      }
      setLoading(false);

      if (json.status) {

        // show language popup
        setShowLanguageModal(true);

      } else {
        setError(json.message);
      }

    } catch (error) {

      setLoading(false);
      Alert.alert('Error', 'Unable to connect server');

    }
  };

  const selectLanguage = async lang => {

    i18n.locale = lang;

    await AsyncStorage.setItem('appLanguage', lang);

    setShowLanguageModal(false);

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: 'MainTabs'}],
      }),
    );

  };

  const onPressSignUp = () => {
    navigation.navigate('SignUp');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      <Image
        source={require('../Assets/LoginLogo/login-logo.png')}
        style={styles.logo}
      />

      <Text style={styles.title}>{i18n.t('login')}</Text>

      <View style={styles.card}>

        <TextInput
          style={styles.input}
          placeholder={i18n.t('mobileNumber')}
          placeholderTextColor={colors.placeholderTextColor}
          value={mobile}
          onChangeText={setMobile}
          keyboardType="phone-pad"
          maxLength={10}

        />

        <TextInput
          style={styles.input}
          placeholder={i18n.t('password')}
          placeholderTextColor={colors.placeholderTextColor}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.loginButton, loading && styles.buttonDisabled]}
          onPress={onPressLogin}
          disabled={loading}
          activeOpacity={0.8}>

          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>
              {i18n.t('signIn')}
            </Text>
          )}

        </TouchableOpacity>

        <TouchableOpacity
          style={styles.signupButton}
          onPress={onPressSignUp}>

          <Text style={styles.signupButtonText}>
            {i18n.t('signUp')}
          </Text>

        </TouchableOpacity>

      </View>

      {/* LANGUAGE POPUP */}

      <Modal visible={showLanguageModal} transparent animationType="fade">

        <View style={styles.modalContainer}>

          <View style={styles.modalBox}>

            <Text style={styles.modalTitle}>
              {i18n.t('selectLanguage')}
            </Text>

            <TouchableOpacity
              style={styles.langButton}
              onPress={() => selectLanguage('en')}>

              <Text style={styles.langText}>
                {i18n.t('english')}
              </Text>

            </TouchableOpacity>

            <TouchableOpacity
              style={styles.langButton}
              onPress={() => selectLanguage('hi')}>

              <Text style={styles.langText}>
                {i18n.t('hindi')}
              </Text>

            </TouchableOpacity>

            <TouchableOpacity
              style={styles.langButton}
              onPress={() => selectLanguage('np')}>

              <Text style={styles.langText}>
                {i18n.t('nepali')}
              </Text>

            </TouchableOpacity>

          </View>

        </View>

      </Modal>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#ffffff',
  },

  logo: {
    width: 200,
    height: 200,
    alignSelf: 'center',
    marginBottom: 10,
    resizeMode: 'contain',
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    color: '#333',
  },

  card: {
    borderRadius: 12,
    padding: 20,
    backgroundColor: '#c8c4d0',
    width: '100%',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 6,
  },

  input: {
    height: 48,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 14,
    backgroundColor: '#fff',
    fontSize: 15,
  },

  loginButton: {
    height: 50,
    backgroundColor: '#007BFF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    marginTop: 5,
  },

  buttonDisabled: {
    backgroundColor: '#7aa7e6',
  },

  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  signupButton: {
    marginTop: 18,
    alignItems: 'center',
  },

  signupButtonText: {
    color: '#007BFF',
    fontSize: 14,
    fontWeight: '500',
  },

  errorText: {
    color: 'red',
    marginBottom: 10,
    fontSize: 13,
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },

  modalBox: {
    width: 280,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },

  langButton: {
    width: '100%',
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },

  langText: {
    fontSize: 16,
  },

});