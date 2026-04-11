import React from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getGraphicSource, nectarTheme } from '../data/nectarData';
import { scale } from '../utils/layout';

const ORDER_ACCEPTED_BACKGROUND = require('../../assets/derived/order-accepted-bg.png');

export default function OrderAcceptedScreen({ onTrackOrder, onBackHome }) {
  const insets = useSafeAreaInsets();
  const contentTop = Math.max(insets.top + scale(78), scale(124));
  const footerBottom = Math.max(insets.bottom + scale(8), scale(28));

  return (
    <ImageBackground
      source={ORDER_ACCEPTED_BACKGROUND}
      resizeMode="cover"
      style={styles.screen}
      imageStyle={styles.backgroundImage}
    >
      <View style={[styles.content, { paddingTop: contentTop }]}>
        <Image source={getGraphicSource('orderBadge')} style={styles.badge} resizeMode="contain" />

        <Text style={styles.title}>Your Order has been{'\n'}accepted</Text>
        <Text style={styles.subtitle}>
          Your items have been placed and are{'\n'}on the way to being processed
        </Text>
      </View>

      <View style={[styles.footer, { paddingBottom: footerBottom }]}>
        <Pressable style={styles.trackButton} onPress={onTrackOrder}>
          <Text style={styles.trackButtonText}>Track Order</Text>
        </Pressable>

        <Pressable style={styles.backButton} onPress={onBackHome}>
          <Text style={styles.backButtonText}>Back to home</Text>
        </Pressable>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: scale(28),
  },
  badge: {
    width: scale(276),
    height: scale(276),
    marginBottom: scale(36),
  },
  title: {
    fontSize: scale(28),
    lineHeight: scale(34),
    fontWeight: '700',
    color: nectarTheme.text,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: scale(14),
    fontSize: scale(16),
    lineHeight: scale(24),
    color: '#8D8E95',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: scale(24),
  },
  trackButton: {
    height: scale(60),
    borderRadius: scale(8),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: nectarTheme.green,
  },
  trackButtonText: {
    fontSize: scale(18),
    lineHeight: scale(24),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  backButton: {
    marginTop: scale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: scale(18),
    lineHeight: scale(24),
    fontWeight: '700',
    color: nectarTheme.text,
  },
});
