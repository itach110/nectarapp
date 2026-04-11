import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import BottomTabBar from './src/components/BottomTabBar';
import { defaultFavoriteIds } from './src/data/data';
import {
  buildCartItem,
  getCategoryById,
  getCategoryProducts,
  getGraphicSource,
  getProductDetail,
  nectarTheme,
} from './src/data/nectarData';
import AccountScreen from './src/screens/AccountScreen';
import BeveragesScreen from './src/screens/BeveragesScreen';
import CartScreen from './src/screens/CartScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import FavouriteScreen from './src/screens/FavouriteScreen';
import FilterScreen from './src/screens/FilterScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import OrderAcceptedScreen from './src/screens/OrderAcceptedScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import SearchScreen from './src/screens/SearchScreen';
import {
  STUDENT_PROFILE,
  clearAllStoredData,
  getAuthSession,
  getCartItems,
  getOrders,
  saveAuthSession,
  saveCartItems,
  saveOrders,
} from './src/services/storageService';
import useStorage from './src/hooks/useStorage';
import { isWebPreview, scale } from './src/utils/layout';

function createHomeRoute() {
  return { name: 'Home' };
}

function createExploreRoute() {
  return { name: 'Explore' };
}

function createEmptyFilters() {
  return {
    categories: [],
    brands: [],
  };
}

function cloneFilters(filters) {
  return {
    categories: Array.isArray(filters?.categories) ? [...filters.categories] : [],
    brands: Array.isArray(filters?.brands) ? [...filters.brands] : [],
  };
}

function validateArray(value) {
  return Array.isArray(value) ? value : [];
}

function validateSession(value) {
  return value ?? null;
}

const EMPTY_STORAGE_LIST = [];

function buildPreset(overrides = {}) {
  return {
    tab: 'shop',
    overlay: null,
    shopStack: [createHomeRoute()],
    exploreStack: [createExploreRoute()],
    searchQuery: '',
    selectedFilters: createEmptyFilters(),
    ...overrides,
  };
}

const SCREEN_PRESETS = {
  home: buildPreset(),
  'product-detail': buildPreset({
    shopStack: [createHomeRoute(), { name: 'ProductDetail', productId: 'apple' }],
  }),
  explore: buildPreset({
    tab: 'explore',
  }),
  beverages: buildPreset({
    tab: 'explore',
    exploreStack: [createExploreRoute(), { name: 'CategoryProducts', categoryId: 'beverages' }],
  }),
  search: buildPreset({
    tab: 'explore',
    exploreStack: [createExploreRoute(), { name: 'Search' }],
  }),
  filter: buildPreset({
    tab: 'explore',
    exploreStack: [createExploreRoute(), { name: 'Search' }, { name: 'Filter' }],
  }),
  cart: buildPreset({
    tab: 'cart',
  }),
  checkout: buildPreset({
    tab: 'cart',
    overlay: 'checkout',
  }),
  'order-accepted': buildPreset({
    tab: 'cart',
    overlay: 'orderAccepted',
  }),
  favourite: buildPreset({
    tab: 'favourite',
  }),
  error: buildPreset({
    tab: 'favourite',
    overlay: 'error',
  }),
  account: buildPreset({
    tab: 'account',
  }),
};

function getInitialPreset() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return buildPreset();
  }

  const params = new URLSearchParams(window.location.search);
  const screen = params.get('screen');
  const preset = SCREEN_PRESETS[screen] ?? buildPreset();

  return {
    ...preset,
    shopStack: preset.shopStack.map((route) => ({ ...route })),
    exploreStack: preset.exploreStack.map((route) => ({ ...route })),
    selectedFilters: cloneFilters(preset.selectedFilters),
  };
}

function PaymentBadge() {
  return (
    <View style={styles.paymentBadge}>
      <View style={styles.paymentCircleRed} />
      <View style={styles.paymentCircleOrange} />
    </View>
  );
}

function CheckoutSheet({ total, onClose, onPlaceOrder }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.overlayRoot}>
      <Pressable style={styles.overlayBackdrop} onPress={onClose} />

      <View
        style={[
          styles.checkoutSheet,
          {
            paddingBottom: scale(26) + Math.max(insets.bottom, scale(10)),
          },
        ]}
      >
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Checkout</Text>

          <Pressable hitSlop={10} onPress={onClose}>
            <Ionicons name="close" size={scale(30)} color={nectarTheme.text} />
          </Pressable>
        </View>

        <View style={styles.checkoutRows}>
          <View style={styles.checkoutRow}>
            <Text style={styles.checkoutLabel}>Delivery</Text>
            <View style={styles.checkoutValueWrap}>
              <Text style={styles.checkoutValue}>Select Method</Text>
              <Ionicons name="chevron-forward" size={scale(24)} color={nectarTheme.text} />
            </View>
          </View>

          <View style={styles.checkoutRow}>
            <Text style={styles.checkoutLabel}>Pament</Text>
            <View style={styles.checkoutValueWrap}>
              <PaymentBadge />
              <Ionicons name="chevron-forward" size={scale(24)} color={nectarTheme.text} />
            </View>
          </View>

          <View style={styles.checkoutRow}>
            <Text style={styles.checkoutLabel}>Promo Code</Text>
            <View style={styles.checkoutValueWrap}>
              <Text style={styles.checkoutValue}>Pick discount</Text>
              <Ionicons name="chevron-forward" size={scale(24)} color={nectarTheme.text} />
            </View>
          </View>

          <View style={styles.checkoutRow}>
            <Text style={styles.checkoutLabel}>Total Cost</Text>
            <View style={styles.checkoutValueWrap}>
              <Text style={styles.checkoutCost}>${total.toFixed(2)}</Text>
              <Ionicons name="chevron-forward" size={scale(24)} color={nectarTheme.text} />
            </View>
          </View>
        </View>

        <Text style={styles.termsText}>
          By placing an order you agree to our{'\n'}
          <Text style={styles.termsStrong}>Terms </Text>
          <Text style={styles.termsStrong}>And </Text>
          <Text style={styles.termsStrong}>Conditions</Text>
        </Text>

        <Pressable style={styles.primaryButton} onPress={onPlaceOrder}>
          <Text style={styles.primaryButtonText}>Place Order</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ErrorModal({ onClose, onRetry, onBackHome }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.overlayRoot}>
      <View style={styles.overlayBackdrop} />

      <View style={[styles.errorModalLayer, { paddingBottom: Math.max(insets.bottom, scale(10)) }]}>
        <View style={styles.errorCard}>
          <Pressable hitSlop={10} style={styles.errorClose} onPress={onClose}>
            <Ionicons name="close" size={scale(24)} color={nectarTheme.text} />
          </Pressable>

          <Image source={getGraphicSource('errorBag')} style={styles.errorArtwork} resizeMode="contain" />

          <Text style={styles.errorTitle}>Oops! Order Failed</Text>
          <Text style={styles.errorText}>Something went tembly wrong.</Text>

          <Pressable style={styles.errorRetryButton} onPress={onRetry}>
            <Text style={styles.errorRetryButtonText}>Please Try Again</Text>
          </Pressable>

          <Pressable style={styles.secondaryTextButton} onPress={onBackHome}>
            <Text style={styles.secondaryTextButtonLabel}>Back to home</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function LoadingScreen() {
  return (
    <View style={styles.shell}>
      <StatusBar style="dark" translucent={!isWebPreview} />

      <View style={[styles.phoneFrame, styles.loadingFrame]}>
        <ActivityIndicator size="large" color={nectarTheme.green} />
        <Text style={styles.loadingTitle}>Loading NectarApp</Text>
        <Text style={styles.loadingText}>Restoring login, cart, and orders from AsyncStorage...</Text>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const preset = useMemo(() => getInitialPreset(), []);
  const [activeTab, setActiveTab] = useState(preset.tab);
  const [overlay, setOverlay] = useState(preset.overlay);
  const [shopStack, setShopStack] = useState(preset.shopStack);
  const [exploreStack, setExploreStack] = useState(preset.exploreStack);
  const [searchQuery, setSearchQuery] = useState(preset.searchQuery);
  const [selectedFilters, setSelectedFilters] = useState(preset.selectedFilters);
  const {
    load: loadCartItems,
    save: saveStoredCartItems,
    setValue: setCartItems,
    value: cartItems,
  } = useStorage(EMPTY_STORAGE_LIST, {
    read: getCartItems,
    validate: validateArray,
    write: saveCartItems,
  });
  const {
    load: loadOrders,
    save: saveStoredOrders,
    setValue: setOrders,
    value: orders,
  } = useStorage(EMPTY_STORAGE_LIST, {
    read: getOrders,
    validate: validateArray,
    write: saveOrders,
  });
  const {
    load: loadAuthSession,
    save: saveStoredAuthSession,
    setValue: setAuthSession,
    value: authSession,
  } = useStorage(null, {
    read: getAuthSession,
    validate: validateSession,
    write: saveAuthSession,
  });
  const [authStartScreen, setAuthStartScreen] = useState('onboarding');
  const [authShowSplash, setAuthShowSplash] = useState(true);
  const [isBooting, setIsBooting] = useState(true);
  const [accountRoute, setAccountRoute] = useState('account');
  const [favoriteIds, setFavoriteIds] = useState(defaultFavoriteIds);

  useEffect(() => {
    let isMounted = true;

    async function bootstrapStorage() {
      try {
        await Promise.all([
          loadAuthSession(),
          loadCartItems(),
          loadOrders(),
        ]);
      } catch (error) {
        console.error('Error bootstrapping local storage', error);
      } finally {
        if (isMounted) {
          setIsBooting(false);
        }
      }
    }

    bootstrapStorage();

    return () => {
      isMounted = false;
    };
  }, [loadAuthSession, loadCartItems, loadOrders]);

  const shopRoute = shopStack[shopStack.length - 1] ?? createHomeRoute();
  const exploreRoute = exploreStack[exploreStack.length - 1] ?? createExploreRoute();
  const favoriteItems = useMemo(
    () => favoriteIds.map((productId) => getProductDetail(productId)),
    [favoriteIds]
  );
  const total = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );
  const profile = authSession?.user ?? STUDENT_PROFILE;

  const persistCart = async (nextItems) => {
    setCartItems(nextItems);
    const savedItems = await saveStoredCartItems(nextItems);

    if (!savedItems) {
      Alert.alert('Storage error', 'The cart could not be saved. Please try again.');
    }
  };

  const addProductToCart = async (productId, quantity = 1) => {
    const matchedItem = cartItems.find((item) => item.id === productId);
    const nextItems = matchedItem
      ? cartItems.map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item
        )
      : [
          ...cartItems,
          {
            ...buildCartItem(productId),
            quantity,
          },
        ];

    await persistCart(nextItems);
  };

  const changeCartItemQuantity = async (id, delta) => {
    const nextItems = cartItems
      .map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(item.quantity + delta, 0),
            }
          : item
      )
      .filter((item) => item.quantity > 0);

    await persistCart(nextItems);
  };

  const removeCartItem = async (id) => {
    await persistCart(cartItems.filter((item) => item.id !== id));
  };

  const handleLogin = async (credentials) => {
    const nextSession = await saveStoredAuthSession(credentials);

    if (!nextSession) {
      Alert.alert('Login failed', 'The login session could not be saved to AsyncStorage.');
      return;
    }

    setAuthSession(nextSession);
    setAuthStartScreen('onboarding');
    setAuthShowSplash(true);
  };

  const handleLogout = async () => {
    await clearAllStoredData();
    setAuthSession(null);
    setAuthStartScreen('login');
    setAuthShowSplash(false);
    setCartItems([]);
    setOrders([]);
    setOverlay(null);
    setActiveTab('shop');
    setShopStack([createHomeRoute()]);
    setExploreStack([createExploreRoute()]);
    setAccountRoute('account');
  };

  const toggleFavorite = (productId) => {
    setFavoriteIds((currentIds) =>
      currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId]
    );
  };

  const resetToHome = () => {
    setOverlay(null);
    setActiveTab('shop');
    setShopStack([createHomeRoute()]);
  };

  const openShopProductDetail = (productId) => {
    setOverlay(null);
    setActiveTab('shop');
    setShopStack([createHomeRoute(), { name: 'ProductDetail', productId }]);
  };

  const goBackInShop = () => {
    setShopStack((currentStack) =>
      currentStack.length > 1 ? currentStack.slice(0, -1) : [createHomeRoute()]
    );
  };

  const openExploreRoot = () => {
    setOverlay(null);
    setActiveTab('explore');
    setExploreStack([createExploreRoute()]);
  };

  const openSearch = (nextQuery = searchQuery) => {
    setOverlay(null);
    setActiveTab('explore');
    setSearchQuery(nextQuery);
    setExploreStack([createExploreRoute(), { name: 'Search' }]);
  };

  const openExploreCategory = (category) => {
    const categoryQuery = category.categoryName ?? category.name.replace(/\n/g, ' ');
    setOverlay(null);
    setActiveTab('explore');
    setSelectedFilters(createEmptyFilters());
    setSearchQuery('');
    setExploreStack([createExploreRoute(), { name: 'CategoryProducts', categoryId: category.id, title: categoryQuery }]);
  };

  const openFilter = () => {
    setExploreStack((currentStack) => {
      if (currentStack[currentStack.length - 1]?.name === 'Filter') {
        return currentStack;
      }

      return [...currentStack, { name: 'Filter' }];
    });
  };

  const goBackInExplore = () => {
    setExploreStack((currentStack) =>
      currentStack.length > 1 ? currentStack.slice(0, -1) : [createExploreRoute()]
    );
  };

  const applyFilters = (filters) => {
    setSelectedFilters(cloneFilters(filters));
    setExploreStack([createExploreRoute(), { name: 'Search' }]);
  };

  const openExploreProductDetail = (productId) => {
    setExploreStack((currentStack) => {
      const stackWithoutFilter =
        currentStack[currentStack.length - 1]?.name === 'Filter'
          ? currentStack.slice(0, -1)
          : currentStack;

      return [...stackWithoutFilter, { name: 'ProductDetail', productId }];
    });
  };

  const addAllFavoritesToCart = () => {
    setOverlay('error');
  };

  const handleTabChange = (nextTab) => {
    setOverlay(null);
    setActiveTab(nextTab);

    if (nextTab === 'shop') {
      setShopStack([createHomeRoute()]);
    }

    if (nextTab === 'explore') {
      setExploreStack([createExploreRoute()]);
    }

    if (nextTab === 'account') {
      setAccountRoute('account');
    }
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty cart', 'Please add at least one product before checkout.');
      setOverlay(null);
      return;
    }

    const createdAt = new Date().toISOString();
    const nextOrder = {
      id: `ORD-${Date.now()}`,
      items: cartItems.map(({ id, imageKey, name, price, quantity, subtitle }) => ({
        id,
        imageKey,
        name,
        price,
        quantity,
        subtitle,
      })),
      total: Number(total.toFixed(2)),
      createdAt,
    };
    const nextOrders = [nextOrder, ...orders];
    const savedOrders = await saveStoredOrders(nextOrders);

    if (!savedOrders) {
      Alert.alert('Order failed', 'The order could not be saved to AsyncStorage.');
      return;
    }

    setOrders(savedOrders);
    await persistCart([]);
    setOverlay('orderAccepted');
  };

  const renderShopScreen = () => {
    if (shopRoute.name === 'ProductDetail') {
      return (
        <ProductDetailScreen
          productId={shopRoute.productId}
          onBack={goBackInShop}
          onAddToBasket={addProductToCart}
          onToggleFavorite={toggleFavorite}
          isFavorite={favoriteIds.includes(shopRoute.productId)}
        />
      );
    }

    return (
      <HomeScreen
        onOpenExplore={openExploreRoot}
        onOpenProductDetail={openShopProductDetail}
        onAddProduct={addProductToCart}
      />
    );
  };

  const renderExploreScreen = () => {
    if (exploreRoute.name === 'Beverages' || exploreRoute.name === 'CategoryProducts') {
      const categoryId = exploreRoute.categoryId ?? 'beverages';
      const category = getCategoryById(categoryId);
      const categoryTitle = exploreRoute.title ?? category.categoryName ?? category.name.replace(/\n/g, ' ');

      return (
        <BeveragesScreen
          title={categoryTitle}
          products={getCategoryProducts(categoryId)}
          onBack={goBackInExplore}
          onOpenProductDetail={openExploreProductDetail}
          onAddProduct={addProductToCart}
          onOpenSearch={() => openSearch(categoryTitle)}
        />
      );
    }

    if (exploreRoute.name === 'Search') {
      return (
        <SearchScreen
          query={searchQuery}
          selectedFilters={selectedFilters}
          onChangeQuery={setSearchQuery}
          onOpenFilters={openFilter}
          onOpenProductDetail={openExploreProductDetail}
          onAddProduct={addProductToCart}
        />
      );
    }

    if (exploreRoute.name === 'Filter') {
      return (
        <FilterScreen
          appliedFilters={selectedFilters}
          onClose={goBackInExplore}
          onApplyFilters={applyFilters}
        />
      );
    }

    if (exploreRoute.name === 'ProductDetail') {
      return (
        <ProductDetailScreen
          productId={exploreRoute.productId}
          onBack={goBackInExplore}
          onAddToBasket={addProductToCart}
          onToggleFavorite={toggleFavorite}
          isFavorite={favoriteIds.includes(exploreRoute.productId)}
        />
      );
    }

    return (
      <ExploreScreen
        onOpenSearch={() => openSearch('')}
        onOpenCategory={openExploreCategory}
      />
    );
  };

  const renderTabScreen = () => {
    if (activeTab === 'shop') {
      return renderShopScreen();
    }

    if (activeTab === 'explore') {
      return renderExploreScreen();
    }

    if (activeTab === 'cart') {
      return (
        <CartScreen
          items={cartItems}
          total={total}
          onDecrease={(id) => changeCartItemQuantity(id, -1)}
          onIncrease={(id) => changeCartItemQuantity(id, 1)}
          onRemove={removeCartItem}
          onCheckout={() => setOverlay('checkout')}
        />
      );
    }

    if (activeTab === 'favourite') {
      return (
        <FavouriteScreen
          items={favoriteItems}
          onAddAllToCart={addAllFavoritesToCart}
          onOpenItem={openShopProductDetail}
        />
      );
    }

    if (accountRoute === 'orders') {
      return <OrdersScreen orders={orders} onBack={() => setAccountRoute('account')} />;
    }

    return (
      <AccountScreen
        profileName={profile.name || STUDENT_PROFILE.name}
        profileEmail={profile.email || STUDENT_PROFILE.email}
        onOpenOrders={() => setAccountRoute('orders')}
        onLogout={handleLogout}
      />
    );
  };

  if (isBooting) {
    return <LoadingScreen />;
  }

  if (!authSession) {
    return (
      <LoginScreen
        initialScreen={authStartScreen}
        onLogin={handleLogin}
        showSplash={authShowSplash}
      />
    );
  }

  const currentRouteName =
    activeTab === 'shop' ? shopRoute.name : activeTab === 'explore' ? exploreRoute.name : activeTab;
  const showOrderAccepted = overlay === 'orderAccepted';
  const showTabBar = !showOrderAccepted && !['ProductDetail', 'Filter'].includes(currentRouteName);

  return (
    <View style={styles.shell}>
      <StatusBar style="dark" translucent={!isWebPreview} />

      <View style={styles.phoneFrame}>
            {showOrderAccepted ? (
          <OrderAcceptedScreen
            onTrackOrder={() => {
              setOverlay(null);
              setActiveTab('account');
              setAccountRoute('orders');
            }}
            onBackHome={resetToHome}
          />
        ) : (
          <>
            {renderTabScreen()}

            {showTabBar ? <BottomTabBar activeTab={activeTab} onSelect={handleTabChange} /> : null}

            {overlay === 'checkout' ? (
              <CheckoutSheet
                total={total}
                onClose={() => setOverlay(null)}
                onPlaceOrder={handlePlaceOrder}
              />
            ) : null}

            {overlay === 'error' ? (
              <ErrorModal
                onClose={() => setOverlay(null)}
                onRetry={() => setOverlay(null)}
                onBackHome={resetToHome}
              />
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: isWebPreview ? '#EEF1ED' : '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: isWebPreview ? scale(24) : 0,
  },
  phoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderRadius: isWebPreview ? scale(34) : 0,
    shadowColor: isWebPreview ? '#000000' : 'transparent',
    shadowOffset: { width: 0, height: scale(18) },
    shadowOpacity: isWebPreview ? 0.1 : 0,
    shadowRadius: scale(28),
    elevation: isWebPreview ? 12 : 0,
  },
  loadingFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(28),
  },
  loadingTitle: {
    marginTop: scale(18),
    fontSize: scale(22),
    lineHeight: scale(28),
    fontWeight: '700',
    color: nectarTheme.text,
    textAlign: 'center',
  },
  loadingText: {
    marginTop: scale(8),
    fontSize: scale(15),
    lineHeight: scale(22),
    color: '#7C7C7C',
    textAlign: 'center',
  },
  overlayRoot: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  overlayBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 23, 37, 0.35)',
  },
  checkoutSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: scale(28),
    borderTopRightRadius: scale(28),
    paddingHorizontal: scale(24),
    paddingTop: scale(24),
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: scale(16),
  },
  sheetTitle: {
    fontSize: scale(30),
    lineHeight: scale(36),
    fontWeight: '700',
    color: nectarTheme.text,
  },
  checkoutRows: {
    borderTopWidth: 1,
    borderTopColor: '#EAEAEA',
  },
  checkoutRow: {
    paddingVertical: scale(18),
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAEA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkoutLabel: {
    fontSize: scale(20),
    lineHeight: scale(26),
    fontWeight: '500',
    color: '#8D8E95',
  },
  checkoutValueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkoutValue: {
    fontSize: scale(18),
    lineHeight: scale(24),
    fontWeight: '600',
    color: nectarTheme.text,
    marginRight: scale(8),
  },
  checkoutCost: {
    fontSize: scale(18),
    lineHeight: scale(24),
    fontWeight: '700',
    color: nectarTheme.text,
    marginRight: scale(8),
  },
  paymentBadge: {
    width: scale(38),
    height: scale(24),
    borderRadius: scale(4),
    backgroundColor: '#456AF6',
    justifyContent: 'center',
    marginRight: scale(10),
  },
  paymentCircleRed: {
    position: 'absolute',
    left: scale(9),
    width: scale(14),
    height: scale(14),
    borderRadius: scale(7),
    backgroundColor: '#ED1C2E',
  },
  paymentCircleOrange: {
    position: 'absolute',
    left: scale(20),
    width: scale(14),
    height: scale(14),
    borderRadius: scale(7),
    backgroundColor: '#F9B445',
  },
  termsText: {
    marginTop: scale(18),
    marginBottom: scale(22),
    fontSize: scale(17),
    lineHeight: scale(26),
    color: '#8D8E95',
  },
  termsStrong: {
    color: nectarTheme.text,
    fontWeight: '700',
  },
  primaryButton: {
    height: scale(62),
    borderRadius: scale(22),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: nectarTheme.green,
  },
  primaryButtonText: {
    fontSize: scale(19),
    lineHeight: scale(24),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  errorModalLayer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    paddingHorizontal: scale(20),
  },
  errorCard: {
    borderRadius: scale(12),
    backgroundColor: '#FFFFFF',
    paddingHorizontal: scale(16),
    paddingTop: scale(14),
    paddingBottom: scale(14),
    alignItems: 'center',
  },
  errorClose: {
    alignSelf: 'flex-start',
  },
  errorArtwork: {
    width: scale(176),
    height: scale(166),
    marginTop: scale(14),
    marginBottom: scale(22),
  },
  errorTitle: {
    fontSize: scale(24),
    lineHeight: scale(30),
    fontWeight: '700',
    color: nectarTheme.text,
    textAlign: 'center',
  },
  errorText: {
    marginTop: scale(10),
    marginBottom: scale(34),
    fontSize: scale(14),
    lineHeight: scale(20),
    color: '#8D8E95',
    textAlign: 'center',
  },
  errorRetryButton: {
    alignSelf: 'stretch',
    height: scale(56),
    borderRadius: scale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: nectarTheme.green,
  },
  errorRetryButtonText: {
    fontSize: scale(15),
    lineHeight: scale(20),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryTextButton: {
    marginTop: scale(16),
    paddingVertical: 4,
  },
  secondaryTextButtonLabel: {
    fontSize: scale(15),
    lineHeight: scale(20),
    fontWeight: '700',
    color: nectarTheme.text,
  },
});
