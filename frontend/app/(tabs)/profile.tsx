import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../store/useStore';
import { PICKUP_POINTS, PROHIBITED_ITEMS } from '../../constants/services';
import { updateBalance } from '../../services/api';
import * as WebBrowser from 'expo-web-browser';

type Page = 'menu' | 'orders' | 'history' | 'balance' | 'recharge' | 'pickup' | 'settings' | 'contact' | 'prohibited';

export default function ProfileScreen() {
  const { userData, orders, isAuthenticated, setUserData, setAuthenticated, logout } = useStore();
  const [currentPage, setCurrentPage] = useState<Page>('menu');
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [name, setName] = useState(userData.firstName);
  const [phone, setPhone] = useState(userData.phone);
  const [country, setCountry] = useState(userData.country);
  const [selectedAvatar, setSelectedAvatar] = useState(userData.avatar);

  const avatars = ['👤', '🐱', '🦊', '🐼'];

  const handleTelegramLogin = async () => {
    try {
      // Для Telegram Web App используем OAuth
      const botUsername = 'YourBotUsername'; // Замените на вашего бота
      const telegramAuthUrl = `https://oauth.telegram.org/auth?bot_id=YOUR_BOT_ID&origin=${encodeURIComponent(window.location.origin)}&request_access=write`;
      
      if (Platform.OS === 'web') {
        // Для web используем Telegram Widget
        Alert.alert(
          'Авторизация',
          'В тестовом режиме вы будете автоматически авторизованы',
          [
            { text: 'Отмена', style: 'cancel' },
            { text: 'Продолжить', onPress: () => {
              // Тестовые данные
              setUserData({
                telegram_id: 123456789,
                firstName: 'Тестовый Пользователь',
                customerCode: 'GD-' + Math.floor(Math.random() * 10000),
                balance: 5000,
              });
              setAuthenticated(true);
              Alert.alert('Успех', 'Вы успешно вошли через Telegram!');
            }}
          ]
        );
      } else {
        // Для мобильных платформ
        const result = await WebBrowser.openAuthSessionAsync(
          `https://t.me/${botUsername}?start=auth`,
          'your-app://callback'
        );
        
        if (result.type === 'success') {
          // Обработка успешной авторизации
          Alert.alert('Успех', 'Авторизация успешна!');
        }
      }
    } catch (error) {
      console.error('Telegram login error:', error);
      Alert.alert('Ошибка', 'Не удалось войти через Telegram');
    }
  };

  const handleRecharge = async () => {
    const amount = parseFloat(rechargeAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Ошибка', 'Введите корректную сумму');
      return;
    }

    try {
      if (userData.telegram_id) {
        const result = await updateBalance(userData.telegram_id, amount);
        setUserData({ balance: result.new_balance });
      } else {
        // Тестовое пополнение
        setUserData({ balance: userData.balance + amount });
      }
      Alert.alert('Успех', `Баланс пополнен на ${amount} ₽`);
      setRechargeAmount('');
      setCurrentPage('balance');
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось пополнить баланс');
    }
  };

  const handleSaveSettings = () => {
    setUserData({
      firstName: name,
      phone,
      country,
      avatar: selectedAvatar,
    });
    Alert.alert('Успех', 'Настройки сохранены!');
    setCurrentPage('menu');
  };

  const handleLogout = () => {
    Alert.alert(
      'Выход',
      'Вы уверены, что хотите выйти?',
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Выйти', style: 'destructive', onPress: () => {
          logout();
          setCurrentPage('menu');
        }}
      ]
    );
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'orders':
        return (
          <View>
            <TouchableOpacity style={styles.backButton} onPress={() => setCurrentPage('menu')}>
              <Ionicons name="arrow-back" size={20} color="#40a7e3" />
              <Text style={styles.backButtonText}>Назад</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>📦 Мои заказы</Text>
            {orders.length > 0 ? (
              orders.map((order, index) => (
                <View key={index} style={styles.orderCard}>
                  <View style={styles.orderHeader}>
                    <Text style={styles.orderCode}>{order.track_code}</Text>
                    <Text style={[styles.orderStatus, { color: order.status === 'Доставлен' ? '#4CAF50' : '#FFC107' }]}>
                      {order.status}
                    </Text>
                  </View>
                  <View style={styles.orderFooter}>
                    <Text>💰 Сумма: ${order.price || 0}</Text>
                    <Text style={styles.orderDate}>
                      {order.date ? new Date(order.date).toLocaleDateString() : ''}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="cube-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>Нет заказов</Text>
              </View>
            )}
          </View>
        );

      case 'history':
        return (
          <View>
            <TouchableOpacity style={styles.backButton} onPress={() => setCurrentPage('menu')}>
              <Ionicons name="arrow-back" size={20} color="#40a7e3" />
              <Text style={styles.backButtonText}>Назад</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>📊 История операций</Text>
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>История появится после подключения API</Text>
            </View>
          </View>
        );

      case 'balance':
        return (
          <View>
            <TouchableOpacity style={styles.backButton} onPress={() => setCurrentPage('menu')}>
              <Ionicons name="arrow-back" size={20} color="#40a7e3" />
              <Text style={styles.backButtonText}>Назад</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>💰 Баланс</Text>
            <View style={styles.balanceCard}>
              <Text style={styles.balanceAmount}>{userData.balance} ₽</Text>
              <TouchableOpacity style={styles.primaryButton} onPress={() => setCurrentPage('recharge')}>
                <Text style={styles.primaryButtonText}>➕ Пополнить баланс</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'recharge':
        return (
          <View>
            <TouchableOpacity style={styles.backButton} onPress={() => setCurrentPage('balance')}>
              <Ionicons name="arrow-back" size={20} color="#40a7e3" />
              <Text style={styles.backButtonText}>Назад</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>💰 Пополнение баланса</Text>
            <View style={styles.card}>
              <Text style={styles.inputLabel}>Сумма пополнения (₽)</Text>
              <TextInput
                style={styles.input}
                value={rechargeAmount}
                onChangeText={setRechargeAmount}
                keyboardType="numeric"
                placeholder="0"
              />
              <Text style={styles.hint}>
                В тестовом режиме баланс пополняется мгновенно после нажатия кнопки.
              </Text>
              <TouchableOpacity style={styles.primaryButton} onPress={handleRecharge}>
                <Text style={styles.primaryButtonText}>✅ Пополнить</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'pickup':
        const points = PICKUP_POINTS[userData.country] || PICKUP_POINTS.ru;
        return (
          <View>
            <TouchableOpacity style={styles.backButton} onPress={() => setCurrentPage('menu')}>
              <Ionicons name="arrow-back" size={20} color="#40a7e3" />
              <Text style={styles.backButtonText}>Назад</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>📍 Пункты выдачи</Text>
            {points.map((point, index) => (
              <View key={index} style={styles.listItem}>
                <Text>📍 {point}</Text>
              </View>
            ))}
          </View>
        );

      case 'settings':
        return (
          <View>
            <TouchableOpacity style={styles.backButton} onPress={() => setCurrentPage('menu')}>
              <Ionicons name="arrow-back" size={20} color="#40a7e3" />
              <Text style={styles.backButtonText}>Назад</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>⚙️ Настройки</Text>
            <View style={styles.card}>
              <Text style={styles.inputLabel}>Аватар</Text>
              <View style={styles.avatarSelector}>
                {avatars.map((avatar) => (
                  <TouchableOpacity
                    key={avatar}
                    style={[
                      styles.avatarOption,
                      selectedAvatar === avatar && styles.avatarOptionSelected
                    ]}
                    onPress={() => setSelectedAvatar(avatar)}
                  >
                    <Text style={styles.avatarEmoji}>{avatar}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Имя</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ваше имя"
              />

              <Text style={styles.inputLabel}>Номер телефона</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="+7 999 123 45 67"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Регион (страна)</Text>
              <View style={styles.countryButtons}>
                {[{c: 'ru', l: 'Россия'}, {c: 'tj', l: 'Таджикистан'}, {c: 'kz', l: 'Казахстан'}, {c: 'uz', l: 'Узбекистан'}].map((item) => (
                  <TouchableOpacity
                    key={item.c}
                    style={[
                      styles.countryButton,
                      country === item.c && styles.countryButtonActive
                    ]}
                    onPress={() => setCountry(item.c)}
                  >
                    <Text style={styles.countryButtonText}>{item.l}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity style={styles.primaryButton} onPress={handleSaveSettings}>
                <Text style={styles.primaryButtonText}>Сохранить</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'contact':
        return (
          <View>
            <TouchableOpacity style={styles.backButton} onPress={() => setCurrentPage('menu')}>
              <Ionicons name="arrow-back" size={20} color="#40a7e3" />
              <Text style={styles.backButtonText}>Назад</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>📞 Связаться с нами</Text>
            <View style={styles.card}>
              <Text style={styles.contactInfo}>
                📞 Телефон: +7 (800) 123-45-67{"\n"}
                📧 Email: support@golden-dragon.com{"\n"}
                ⏰ Время работы: Пн-Пт 9:00-21:00 МСК{"\n"}
                💬 Чат: @goldendragon_support
              </Text>
            </View>
          </View>
        );

      case 'prohibited':
        return (
          <View>
            <TouchableOpacity style={styles.backButton} onPress={() => setCurrentPage('menu')}>
              <Ionicons name="arrow-back" size={20} color="#40a7e3" />
              <Text style={styles.backButtonText}>Назад</Text>
            </TouchableOpacity>
            <Text style={styles.pageTitle}>🚫 Запрещенные предметы</Text>
            {PROHIBITED_ITEMS.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Text>🚫 {item}</Text>
              </View>
            ))}
          </View>
        );

      default:
        return (
          <View>
            {/* Profile Header */}
            <View style={styles.profileHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{userData.avatar}</Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{userData.firstName}</Text>
                <Text style={styles.profileCode}>{userData.customerCode}</Text>
              </View>
            </View>

            {/* Quick Stats Grid */}
            <View style={styles.statsGrid}>
              <TouchableOpacity style={styles.statCard} onPress={() => setCurrentPage('orders')}>
                <Ionicons name="cube" size={24} color="#d4af37" />
                <Text style={styles.statLabel}>Заказы</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.statCard} onPress={() => setCurrentPage('history')}>
                <Ionicons name="time" size={24} color="#d4af37" />
                <Text style={styles.statLabel}>История</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.statCard} onPress={() => setCurrentPage('balance')}>
                <Ionicons name="wallet" size={24} color="#d4af37" />
                <Text style={styles.statLabel}>Баланс</Text>
              </TouchableOpacity>
            </View>

            {/* Menu Items */}
            <View style={styles.menuSection}>
              <TouchableOpacity style={styles.menuItem} onPress={() => setCurrentPage('pickup')}>
                <Ionicons name="location" size={20} color="#d4af37" />
                <Text style={styles.menuItemText}>Пункты выдачи</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => setCurrentPage('settings')}>
                <Ionicons name="settings" size={20} color="#d4af37" />
                <Text style={styles.menuItemText}>Настройки</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => setCurrentPage('contact')}>
                <Ionicons name="call" size={20} color="#d4af37" />
                <Text style={styles.menuItemText}>Связаться с нами</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => setCurrentPage('prohibited')}>
                <Ionicons name="ban" size={20} color="#d4af37" />
                <Text style={styles.menuItemText}>Запрещенные предметы</Text>
              </TouchableOpacity>
            </View>

            {/* Auth Section */}
            {!isAuthenticated ? (
              <View style={styles.authSection}>
                <TouchableOpacity style={styles.telegramButton} onPress={handleTelegramLogin}>
                  <Ionicons name="logo-telegram" size={24} color="#fff" style={{marginRight: 8}} />
                  <Text style={styles.telegramButtonText}>Зарегистрироваться через Telegram</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={20} color="#f44336" />
                <Text style={styles.logoutButtonText}>Выйти</Text>
              </TouchableOpacity>
            )}
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {currentPage === 'menu' && (
          <View style={styles.header}>
            <Text style={styles.title}>👤 Профиль</Text>
          </View>
        )}
        {renderPage()}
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
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#d4af37',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 30,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '600',
  },
  profileCode: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  menuSection: {
    gap: 8,
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  menuItemText: {
    fontSize: 16,
    flex: 1,
  },
  authSection: {
    marginTop: 12,
  },
  telegramButton: {
    backgroundColor: '#0088cc',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  telegramButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    gap: 8,
  },
  logoutButtonText: {
    fontSize: 16,
    color: '#f44336',
    fontWeight: '600',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: '#40a7e3',
    fontWeight: '600',
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#f4f4f5',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#40a7e3',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  balanceCard: {
    backgroundColor: '#f4f4f5',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: '700',
    color: '#000',
    marginBottom: 24,
  },
  orderCard: {
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderCode: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  orderStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderDate: {
    fontSize: 12,
    color: '#999',
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  listItem: {
    backgroundColor: '#f4f4f5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  contactInfo: {
    fontSize: 16,
    lineHeight: 28,
  },
  avatarSelector: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarOption: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  avatarOptionSelected: {
    borderColor: '#40a7e3',
    backgroundColor: '#e6f3fa',
  },
  avatarEmoji: {
    fontSize: 36,
  },
  countryButtons: {
    gap: 8,
  },
  countryButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  countryButtonActive: {
    borderColor: '#40a7e3',
    backgroundColor: '#e6f3fa',
  },
  countryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});