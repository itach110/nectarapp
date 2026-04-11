import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';

export const STUDENT_PROFILE = {
  name: 'Nguyen Quoc Chi',
  studentId: '23810310390',
  email: '23810310390@student.nectar.app',
};

export const STORAGE_KEYS = {
  authSession: '@nectar_app/auth_session',
  cartItems: '@nectar_app/cart_items',
  orders: '@nectar_app/orders',
};

const LOGIN_EXPIRES_IN_MS = 7 * 24 * 60 * 60 * 1000;
const AES_ENCRYPTION_PREFIX = 'aes:v2:';
const LEGACY_ENCRYPTION_PREFIX = 'enc:v1:';
const STORAGE_SECRET = 'NectarApp-23810310390-LocalStorage';
const AES_KEY = CryptoJS.SHA256(STORAGE_SECRET);
const AES_IV = CryptoJS.enc.Hex.parse(CryptoJS.SHA256(`${STORAGE_SECRET}:iv`).toString().slice(0, 32));

function decryptLegacyJsonString(storedValue) {
  const encryptedValue = storedValue.slice(LEGACY_ENCRYPTION_PREFIX.length);
  let jsonValue = '';

  for (let index = 0; index < encryptedValue.length; index += 4) {
    const encryptedCode = Number.parseInt(encryptedValue.slice(index, index + 4), 16);
    const keyCode = STORAGE_SECRET.charCodeAt((index / 4) % STORAGE_SECRET.length);
    jsonValue += String.fromCharCode(encryptedCode ^ keyCode);
  }

  return jsonValue;
}

function encryptJsonString(jsonValue) {
  const encryptor = CryptoJS.algo.AES.createEncryptor(AES_KEY, {
    iv: AES_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  const encryptedValue = encryptor.finalize(CryptoJS.enc.Utf8.parse(jsonValue));

  return `${AES_ENCRYPTION_PREFIX}${CryptoJS.enc.Base64.stringify(encryptedValue)}`;
}

function decryptJsonString(storedValue) {
  if (storedValue.startsWith(LEGACY_ENCRYPTION_PREFIX)) {
    return decryptLegacyJsonString(storedValue);
  }

  if (!storedValue.startsWith(AES_ENCRYPTION_PREFIX)) {
    return storedValue;
  }

  const encryptedValue = storedValue.slice(AES_ENCRYPTION_PREFIX.length);
  const decryptor = CryptoJS.algo.AES.createDecryptor(AES_KEY, {
    iv: AES_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  const decryptedValue = decryptor.finalize(CryptoJS.enc.Base64.parse(encryptedValue));
  const jsonValue = decryptedValue.toString(CryptoJS.enc.Utf8);

  if (!jsonValue) {
    throw new Error('Unable to decrypt stored value');
  }

  return jsonValue;
}

async function readJson(key, fallbackValue) {
  try {
    const storedValue = await AsyncStorage.getItem(key);

    if (storedValue == null) {
      return fallbackValue;
    }

    const jsonValue = decryptJsonString(storedValue);
    return jsonValue != null ? JSON.parse(jsonValue) : fallbackValue;
  } catch (error) {
    console.error(`Error reading ${key}`, error);
    return fallbackValue;
  }
}

async function writeJson(key, value) {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, encryptJsonString(jsonValue));
    return value;
  } catch (error) {
    console.error(`Error saving ${key}`, error);
    return null;
  }
}

export async function getAuthSession() {
  const session = await readJson(STORAGE_KEYS.authSession, null);

  try {
    if (!session?.token || !session?.expiresAt) {
      return null;
    }

    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      await clearAuthSession();
      return null;
    }

    return session;
  } catch (error) {
    console.error('Error validating auth session', error);
    await clearAuthSession();
    return null;
  }
}

export async function saveAuthSession(credentials = {}) {
  const now = new Date();
  const session = {
    token: `nectar-${now.getTime()}`,
    user: {
      name: credentials.name?.trim() || STUDENT_PROFILE.name,
      studentId: credentials.studentId || STUDENT_PROFILE.studentId,
      email: credentials.email?.trim() || STUDENT_PROFILE.email,
    },
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + LOGIN_EXPIRES_IN_MS).toISOString(),
  };

  return writeJson(STORAGE_KEYS.authSession, session);
}

export async function clearAuthSession() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.authSession);
  } catch (error) {
    console.error('Error clearing auth session', error);
  }
}

export async function getCartItems() {
  const items = await readJson(STORAGE_KEYS.cartItems, []);
  return Array.isArray(items) ? items : [];
}

export async function saveCartItems(items = []) {
  const safeItems = Array.isArray(items) ? items : [];
  return writeJson(STORAGE_KEYS.cartItems, safeItems);
}

export async function getOrders() {
  const orders = await readJson(STORAGE_KEYS.orders, []);
  return Array.isArray(orders) ? orders : [];
}

export async function saveOrders(orders = []) {
  const safeOrders = Array.isArray(orders) ? orders : [];
  return writeJson(STORAGE_KEYS.orders, safeOrders);
}

export async function appendOrder(order) {
  try {
    const currentOrders = await getOrders();
    const nextOrders = [order, ...currentOrders];
    return saveOrders(nextOrders);
  } catch (error) {
    console.error('Error appending order', error);
    return null;
  }
}

export async function clearAllStoredData() {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.authSession,
      STORAGE_KEYS.cartItems,
      STORAGE_KEYS.orders,
    ]);
  } catch (error) {
    console.error('Error clearing app storage', error);
  }
}
