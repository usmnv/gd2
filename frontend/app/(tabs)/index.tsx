import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../store/useStore';
import { getExchangeRates, getOrders, getUserData } from '../../services/api';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();
  const { userData, orders, isAuthenticated, setUserData, setOrders, setExchangeRates } = useStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const loadData = async () => {
    try {
      // Load exchange rates
      const rates = await getExchangeRates();
      setExchangeRates(rates);

      // Load user data if authenticated
      if (isAuthenticated && userData.telegram_id) {
        const user = await getUserData(userData.telegram_id);
        setUserData(user);

        const userOrders = await getOrders(userData.telegram_id);
        setOrders(userOrders);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, [isAuthenticated]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [isAuthenticated, userData.telegram_id]);

  const calculateTotalToPay = () => {
    return orders
      .filter(order => order.status === 'В обработке')
      .reduce((sum, order) => sum + (order.price || 0), 0);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#d4af37" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>👋 Привет, {userData.firstName}!</Text>
            <Text style={styles.customerCode}>{userData.customerCode}</Text>
          </View>
          <View style={styles.logo}>
            <Text style={styles.logoText}>GD</Text>
          </View>
        </View>

        {/* Balance Card */}
        <View style={styles.card}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Баланс:</Text>
            <Text style={styles.balance}>{userData.balance} ₽</Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <View style={styles.statIcon}>
              <Ionicons name="cube" size={24} color="#d4af37" />
            </View>
            <Text style={styles.statValue}>{userData.ordersCount}</Text>
            <Text style={styles.statLabel}>Заказы</Text>
          </View>

          <View style={styles.statItem}>
            <View style={styles.statIcon}>
              <Ionicons name="checkmark-circle" size={24} color="#d4af37" />
            </View>
            <Text style={styles.statValue}>{userData.deliveredCount}</Text>
            <Text style={styles.statLabel}>Доставлено</Text>
          </View>

          <View style={styles.statItem}>
            <View style={styles.statIcon}>
              <Ionicons name="cash" size={24} color="#d4af37" />
            </View>
            <Text style={styles.statValue}>{calculateTotalToPay()} $</Text>
            <Text style={styles.statLabel}>К оплате</Text>
          </View>
        </View>

        {/* My Orders Button */}
        <TouchableOpacity 
          style={styles.button}
          onPress={() => router.push('/(tabs)/profile')}
        >
          <Text style={styles.buttonText}>📋 Мои заказы</Text>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </TouchableOpacity>

        {/* Exchange Rates Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💱 Курс валют</Text>
          <View style={styles.currencyTable}>
            <View style={styles.currencyRow}>
              <Text style={styles.currencyName}>🇨🇳 CNY</Text>
              <Text style={styles.currencyRate}>14.70 - 15.30</Text>
            </View>
            <View style={styles.currencyRow}>
              <Text style={styles.currencyName}>🇷🇺 RUB</Text>
              <Text style={styles.currencyRate}>0.98 - 1.02</Text>
            </View>
            <View style={styles.currencyRow}>
              <Text style={styles.currencyName}>🇺🇸 USD</Text>
              <Text style={styles.currencyRate}>93.10 - 96.90</Text>
            </View>
          </View>
        </View>

        {!isAuthenticated && (
          <View style={styles.authPrompt}>
            <Ionicons name="information-circle" size={48} color="#d4af37" />
            <Text style={styles.authPromptText}>
              Войдите через Telegram для доступа ко всем функциям
            </Text>
            <TouchableOpacity 
              style={styles.authButton}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <Text style={styles.authButtonText}>Перейти в профиль</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  customerCode: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  logo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#d4af37',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  card: {
    backgroundColor: '#f4f4f5',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 16,
    color: '#999',
  },
  balance: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  button: {
    backgroundColor: '#40a7e3',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  currencyTable: {
    gap: 12,
  },
  currencyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  currencyName: {
    fontSize: 16,
    fontWeight: '500',
  },
  currencyRate: {
    fontSize: 14,
    color: '#999',
  },
  authPrompt: {
    alignItems: 'center',
    padding: 32,
    marginTop: 20,
  },
  authPromptText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  authButton: {
    backgroundColor: '#d4af37',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
