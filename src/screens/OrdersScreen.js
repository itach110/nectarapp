import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import PhoneStatusBar from '../components/PhoneStatusBar';
import { getImageSource, nectarTheme } from '../data/nectarData';
import { scale } from '../utils/layout';

function formatOrderTime(createdAt) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return createdAt || 'Unknown time';
  }

  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function OrderItemRow({ item }) {
  return (
    <View style={styles.itemRow}>
      <Image source={getImageSource(item.imageKey)} style={styles.itemImage} resizeMode="contain" />

      <View style={styles.itemMeta}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
        <Text style={styles.itemQuantity}>
          x{item.quantity} | ${Number(item.price).toFixed(2)}
        </Text>
      </View>

      <Text style={styles.itemTotal}>
        ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
      </Text>
    </View>
  );
}

function OrderCard({ order }) {
  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderTitleWrap}>
          <Text style={styles.orderId}>{order.id}</Text>
          <Text style={styles.orderTime}>{formatOrderTime(order.createdAt)}</Text>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalBadgeText}>${Number(order.total).toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      {items.map((item, index) => (
        <View key={`${order.id}-${item.id}-${index}`}>
          <OrderItemRow item={item} />
          {index !== items.length - 1 ? <View style={styles.itemDivider} /> : null}
        </View>
      ))}

      <View style={styles.orderFooter}>
        <Text style={styles.footerLabel}>Tong tien</Text>
        <Text style={styles.footerTotal}>${Number(order.total).toFixed(2)}</Text>
      </View>
    </View>
  );
}

export default function OrdersScreen({ orders, onBack }) {
  const safeOrders = Array.isArray(orders) ? orders : [];

  return (
    <View style={styles.screen}>
      <PhoneStatusBar />

      <View style={styles.header}>
        <Pressable hitSlop={12} onPress={onBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={scale(28)} color={nectarTheme.text} />
        </Pressable>
        <Text style={styles.title}>My Orders</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          safeOrders.length === 0 ? styles.emptyContent : null,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {safeOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={scale(64)} color={nectarTheme.green} />
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptyText}>Checkout a cart to save your first AsyncStorage order.</Text>
          </View>
        ) : (
          safeOrders.map((order) => <OrderCard key={order.id} order={order} />)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    minHeight: scale(58),
    paddingHorizontal: scale(18),
    borderBottomWidth: 1,
    borderBottomColor: '#EDEDED',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: scale(44),
    height: scale(44),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: scale(44),
  },
  title: {
    fontSize: scale(24),
    lineHeight: scale(30),
    fontWeight: '700',
    color: nectarTheme.text,
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: scale(18),
    paddingTop: scale(18),
    paddingBottom: scale(120),
  },
  emptyContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: scale(24),
  },
  emptyTitle: {
    marginTop: scale(16),
    fontSize: scale(24),
    lineHeight: scale(30),
    fontWeight: '700',
    color: nectarTheme.text,
  },
  emptyText: {
    marginTop: scale(8),
    fontSize: scale(16),
    lineHeight: scale(23),
    color: '#7C7C7C',
    textAlign: 'center',
  },
  orderCard: {
    borderRadius: scale(18),
    borderWidth: 1,
    borderColor: '#E7E7E7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: scale(16),
    paddingVertical: scale(16),
    marginBottom: scale(16),
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  orderTitleWrap: {
    flex: 1,
    paddingRight: scale(12),
  },
  orderId: {
    fontSize: scale(18),
    lineHeight: scale(23),
    fontWeight: '700',
    color: nectarTheme.text,
  },
  orderTime: {
    marginTop: scale(4),
    fontSize: scale(14),
    lineHeight: scale(20),
    color: '#7C7C7C',
  },
  totalBadge: {
    minWidth: scale(78),
    minHeight: scale(34),
    borderRadius: scale(10),
    backgroundColor: nectarTheme.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(10),
  },
  totalBadgeText: {
    fontSize: scale(15),
    lineHeight: scale(20),
    fontWeight: '700',
    color: nectarTheme.green,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EDEDED',
    marginTop: scale(14),
    marginBottom: scale(10),
  },
  itemRow: {
    minHeight: scale(72),
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(8),
  },
  itemImage: {
    width: scale(48),
    height: scale(48),
    marginRight: scale(12),
  },
  itemMeta: {
    flex: 1,
  },
  itemName: {
    fontSize: scale(16),
    lineHeight: scale(21),
    fontWeight: '700',
    color: nectarTheme.text,
  },
  itemSubtitle: {
    marginTop: scale(2),
    fontSize: scale(13),
    lineHeight: scale(18),
    color: '#7C7C7C',
  },
  itemQuantity: {
    marginTop: scale(3),
    fontSize: scale(13),
    lineHeight: scale(18),
    fontWeight: '600',
    color: nectarTheme.green,
  },
  itemTotal: {
    marginLeft: scale(8),
    fontSize: scale(15),
    lineHeight: scale(20),
    fontWeight: '700',
    color: nectarTheme.text,
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#F1F1F1',
  },
  orderFooter: {
    marginTop: scale(14),
    paddingTop: scale(14),
    borderTopWidth: 1,
    borderTopColor: '#EDEDED',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerLabel: {
    fontSize: scale(16),
    lineHeight: scale(21),
    fontWeight: '600',
    color: '#7C7C7C',
  },
  footerTotal: {
    fontSize: scale(20),
    lineHeight: scale(25),
    fontWeight: '700',
    color: nectarTheme.text,
  },
});
