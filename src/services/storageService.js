import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';

// 1. Đổi tên các hằng số
const MY_INFO = {
  fullName: 'Nguyen Quoc Chi',
  id: '23810310390',
  mail: '23810310390@student.com',
};

const DB_KEYS = {
  session: '@local_auth_session',
  cart: '@local_cart_data',
  history: '@local_order_history',
};

const TIMEOUT_7_DAYS = 7 * 24 * 60 * 60 * 1000;
const PREFIX_V2 = 'lock_v2:';
const PREFIX_V1 = 'enc:v1:'; // Giữ lại để backup nếu cần
const SECRET_KEY = 'NectarApp-23810310390-LocalStorage';

// Setup AES
const HashKey = CryptoJS.SHA256(SECRET_KEY);
const HashIV = CryptoJS.enc.Hex.parse(CryptoJS.SHA256(`${SECRET_KEY}:iv`).toString().slice(0, 32));

// 2. Gom các hàm xử lý mã hóa vào 1 object nội bộ (Private methods)
const CryptoHelper = {
  decryptOldVersion: (text) => {
    const data = text.slice(PREFIX_V1.length);
    let result = '';
    for (let i = 0; i < data.length; i += 4) {
      const code = Number.parseInt(data.slice(i, i + 4), 16);
      const keyChar = SECRET_KEY.charCodeAt((i / 4) % SECRET_KEY.length);
      result += String.fromCharCode(code ^ keyChar);
    }
    return result;
  },

  encodeData: (rawData) => {
    const encryptor = CryptoJS.algo.AES.createEncryptor(HashKey, {
      iv: HashIV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    const encrypted = encryptor.finalize(CryptoJS.enc.Utf8.parse(rawData));
    return `${PREFIX_V2}${CryptoJS.enc.Base64.stringify(encrypted)}`;
  },

  decodeData: (encryptedString) => {
    if (encryptedString.startsWith(PREFIX_V1)) return CryptoHelper.decryptOldVersion(encryptedString);
    if (!encryptedString.startsWith(PREFIX_V2)) return encryptedString;

    const rawEncrypted = encryptedString.slice(PREFIX_V2.length);
    const decryptor = CryptoJS.algo.AES.createDecryptor(HashKey, {
      iv: HashIV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    
    const decrypted = decryptor.finalize(CryptoJS.enc.Base64.parse(rawEncrypted));
    const finalString = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!finalString) throw new Error('Decryption failed');
    return finalString;
  }
};

// 3. Gom các tính năng chính thành 1 Service duy nhất để Export
export const AppStorage = {
  // --- HÀM LÕI (CORE) ---
  _read: async (key, defaultVal) => {
    try {
      const data = await AsyncStorage.getItem(key);
      if (!data) return defaultVal;
      const decoded = CryptoHelper.decodeData(data);
      return decoded ? JSON.parse(decoded) : defaultVal;
    } catch (err) {
      console.log(`[Storage Read Error] ${key}:`, err);
      return defaultVal;
    }
  },

  _write: async (key, payload) => {
    try {
      const stringified = JSON.stringify(payload);
      await AsyncStorage.setItem(key, CryptoHelper.encodeData(stringified));
      return payload;
    } catch (err) {
      console.log(`[Storage Write Error] ${key}:`, err);
      return null;
    }
  },

  // --- AUTHENTICATION ---
  getSession: async () => {
    const currentSession = await AppStorage._read(DB_KEYS.session, null);
    try {
      if (!currentSession?.token || !currentSession?.expiresAt) return null;
      
      if (new Date(currentSession.expiresAt).getTime() <= Date.now()) {
        await AppStorage.removeSession();
        return null;
      }
      return currentSession;
    } catch (e) {
      await AppStorage.removeSession();
      return null;
    }
  },

  saveSession: async (userInfo = {}) => {
    const timestamp = new Date();
    const newSession = {
      token: `auth-${timestamp.getTime()}`,
      user: {
        name: userInfo.name?.trim() || MY_INFO.fullName,
        studentId: userInfo.studentId || MY_INFO.id,
        email: userInfo.email?.trim() || MY_INFO.mail,
      },
      createdAt: timestamp.toISOString(),
      expiresAt: new Date(timestamp.getTime() + TIMEOUT_7_DAYS).toISOString(),
    };
    return AppStorage._write(DB_KEYS.session, newSession);
  },

  removeSession: async () => {
    await AsyncStorage.removeItem(DB_KEYS.session);
  },

  // --- CART ---
  getCart: async () => {
    const cart = await AppStorage._read(DB_KEYS.cart, []);
    return Array.isArray(cart) ? cart : [];
  },

  updateCart: async (cartArray = []) => {
    return AppStorage._write(DB_KEYS.cart, Array.isArray(cartArray) ? cartArray : []);
  },

  // --- ORDERS ---
  getOrderHistory: async () => {
    const orderList = await AppStorage._read(DB_KEYS.history, []);
    return Array.isArray(orderList) ? orderList : [];
  },

  addOrder: async (newOrder) => {
    try {
      const history = await AppStorage.getOrderHistory();
      return AppStorage._write(DB_KEYS.history, [newOrder, ...history]);
    } catch (e) {
      return null;
    }
  },

  // --- UTILS ---
  wipeAllData: async () => {
    await AsyncStorage.multiRemove(Object.values(DB_KEYS));
  }
};