import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { getDb } from '../services/LocalDbService';
import { COLORS, SHADOWS } from '../utils/styles';

const LOW_STOCK_THRESHOLD = 5;

const DashboardScreen = () => {
  const settings = useSelector((state) => state.settings);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [todayTransactions, setTodayTransactions] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [recentInvoices, setRecentInvoices] = useState([]);

  const fetchDashboardData = async () => {
    try {
      const db = getDb();
      if (!db) return;

      const todayStr = new Date().toISOString().split('T')[0];

      const [todayInvoices, productRows, customerRows, lowStock, recent] = await Promise.all([
        db.getAllAsync('SELECT * FROM invoices WHERE date LIKE ?', [`${todayStr}%`]),
        db.getAllAsync('SELECT COUNT(*) as count FROM products'),
        db.getAllAsync('SELECT COUNT(*) as count FROM customers'),
        db.getAllAsync('SELECT * FROM products WHERE stock <= ? ORDER BY stock ASC', [LOW_STOCK_THRESHOLD]),
        db.getAllAsync('SELECT * FROM invoices ORDER BY id DESC LIMIT 5'),
      ]);

      setTodayRevenue(todayInvoices.reduce((sum, inv) => sum + inv.total_amount, 0));
      setTodayTransactions(todayInvoices.length);
      setProductCount(productRows[0]?.count ?? 0);
      setCustomerCount(customerRows[0]?.count ?? 0);
      setLowStockProducts(lowStock);
      setRecentInvoices(recent);
    } catch (error) {
      console.log('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <Text style={styles.greeting}>Welcome to {settings.shopName || 'O3 POS'}</Text>
        <Text style={styles.subGreeting}>Here's how business is doing today</Text>

        {/* Primary Stat Tiles */}
        <View style={styles.primaryRow}>
          <View style={[styles.primaryTile, { backgroundColor: COLORS.darkBg }]}>
            <Text style={styles.primaryTileLabel}>Today's Revenue</Text>
            <Text style={styles.primaryTileValue}>
              {settings.currency}
              {todayRevenue.toFixed(2)}
            </Text>
          </View>
          <View style={[styles.primaryTile, { backgroundColor: COLORS.primary }]}>
            <Text style={styles.primaryTileLabel}>Transactions</Text>
            <Text style={styles.primaryTileValue}>{todayTransactions}</Text>
          </View>
        </View>

        {/* Secondary Stat Tiles */}
        <View style={styles.secondaryRow}>
          <View style={styles.secondaryTile}>
            <Text style={styles.secondaryTileValue}>{productCount}</Text>
            <Text style={styles.secondaryTileLabel}>Products</Text>
          </View>
          <View style={styles.secondaryTile}>
            <Text style={styles.secondaryTileValue}>{customerCount}</Text>
            <Text style={styles.secondaryTileLabel}>Customers</Text>
          </View>
          <View style={styles.secondaryTile}>
            <Text style={[styles.secondaryTileValue, lowStockProducts.length > 0 && { color: COLORS.danger }]}>
              {lowStockProducts.length}
            </Text>
            <Text style={styles.secondaryTileLabel}>Low Stock</Text>
          </View>
        </View>

        {/* Low Stock Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚠️ Low Stock Alert</Text>
          {lowStockProducts.length === 0 ? (
            <Text style={styles.emptyText}>All stocked up.</Text>
          ) : (
            lowStockProducts.map((item) => (
              <View key={item.id} style={styles.listRow}>
                <Text style={styles.listRowName}>{item.name}</Text>
                <Text style={styles.lowStockBadge}>{item.stock} left</Text>
              </View>
            ))
          )}
        </View>

        {/* Recent Invoices Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧾 Recent Invoices</Text>
          {recentInvoices.length === 0 ? (
            <Text style={styles.emptyText}>No sales yet.</Text>
          ) : (
            recentInvoices.map((inv) => (
              <View key={inv.id} style={styles.listRow}>
                <View>
                  <Text style={styles.listRowName}>{inv.customer_name || 'Walk-in Customer'}</Text>
                  <Text style={styles.listRowSub}>{inv.invoice_type || 'Cash Bill'}</Text>
                </View>
                <Text style={styles.listRowAmount}>
                  {settings.currency}
                  {inv.total_amount.toFixed(2)}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.lightBg },
  scrollContent: { padding: 16, paddingBottom: 32 },
  greeting: { fontSize: 22, fontWeight: '900', color: COLORS.textDark },
  subGreeting: { fontSize: 14, color: COLORS.textMuted, marginTop: 4, marginBottom: 20 },

  primaryRow: { flexDirection: 'row', gap: 12 },
  primaryTile: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    ...SHADOWS.medium,
  },
  primaryTileLabel: { color: COLORS.textLight, fontSize: 13, fontWeight: '600', opacity: 0.85 },
  primaryTileValue: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', marginTop: 8 },

  secondaryRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  secondaryTile: {
    flex: 1,
    backgroundColor: COLORS.lightCard,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.small,
  },
  secondaryTileValue: { fontSize: 20, fontWeight: '900', color: COLORS.textDark },
  secondaryTileLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },

  section: {
    backgroundColor: COLORS.lightCard,
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.small,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textDark, marginBottom: 12 },
  emptyText: { color: COLORS.textMuted, fontSize: 13, textAlign: 'center', paddingVertical: 10 },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  listRowName: { fontSize: 14, fontWeight: '600', color: COLORS.textDark },
  listRowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  listRowAmount: { fontSize: 14, fontWeight: '800', color: COLORS.primaryDark },
  lowStockBadge: { fontSize: 12, fontWeight: '700', color: COLORS.danger },
});

export default DashboardScreen;
