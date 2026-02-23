import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SERVICES } from '../constants/services';
import { useStore } from '../store/useStore';

interface RouteParams {
  title: string;
  icon: string;
  desc: string;
  fullDesc: string;
  hasPaymentOptions: string;
}

export default function ServiceDetailScreen() {
  const params = useLocalSearchParams<RouteParams>();
  const router = useRouter();
  const { userData, setUserData } = useStore();
  
  const service = SERVICES.find(s => s.title === params.title);

  const handleOrderService = (optionName?: string, price?: number) => {
    const finalPrice = price || 0;
    
    if (userData.balance < finalPrice) {
      Alert.alert(
        'Недостаточно средств',
        `Баланс: ${userData.balance} ₽, нужно: ${finalPrice} ₽`,
        [
          { text: 'Отмена', style: 'cancel' },
          { text: 'Пополнить', onPress: () => {
            router.back();
            router.push('/(tabs)/profile');
          }}
        ]
      );
      return;
    }
    
    Alert.alert(
      'Подтвердите заказ',
      `Заказать "${optionName || params.title}" за ${finalPrice} ₽?`,
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Заказать', onPress: () => {
          setUserData({ balance: userData.balance - finalPrice });
          Alert.alert('Успех', `Услуга "Заказана! Списано ${finalPrice} ₽`);
          router.back();
        }}
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Детали услуги</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{params.icon}</Text>
        </View>
        
        <Text style={styles.title}>{params.title}</Text>
        <Text style={styles.description}>{params.fullDesc}</Text>

        {service?.paymentOptions && (
          <View style={styles.optionsContainer}>
            <Text style={styles.optionsTitle}>Выберите услугу:</Text>
            {service.paymentOptions.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={styles.optionCard}
                onPress={() => handleOrderService(option.name, option.price)}
                activeOpacity={0.7}
              >
                <View style={styles.optionHeader}>
                  <Text style={styles.optionName}>{option.name}</Text>
                  <Text style={styles.optionPrice}>{option.price} ₽</Text>
                </View>
                <Text style={styles.optionDesc}>{option.description}</Text>
              </TouchableOpacity>
            ))}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666',
    marginBottom: 24,
  },
  optionsContainer: {
    marginTop: 8,
  },
  optionsTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  optionCard: {
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#d4af37',
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionName: {
    fontSize: 18,
    fontWeight: '700',
  },
  optionPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#d4af37',
  },
  optionDesc: {
    fontSize: 14,
    color: '#999',
  },
});