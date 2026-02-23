import axios from 'axios';

const API_BASE = 'https://common-adara-goldendragon-845bca68.koyeb.app';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getUserData = async (userId: number) => {
  try {
    const response = await api.get(`/api/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user data:', error);
    throw error;
  }
};

export const getOrders = async (userId: number) => {
  try {
    const response = await api.get(`/api/orders/${userId}`);
    return response.data.orders || [];
  } catch (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
};

export const getExchangeRates = async () => {
  try {
    const response = await api.get('/api/exchange_rates');
    return response.data.rates || [];
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    // Fallback rates
    return [
      { code: 'USD', flag: '🇺🇸', name: 'USD', rate: 95 },
      { code: 'RUB', flag: '🇷🇺', name: 'RUB', rate: 1 },
      { code: 'CNY', flag: '🇨🇳', name: 'CNY', rate: 13.5 },
      { code: 'EUR', flag: '🇪🇺', name: 'EUR', rate: 105 },
      { code: 'KZT', flag: '🇰🇿', name: 'KZT', rate: 0.21 },
      { code: 'UZS', flag: '🇺🇿', name: 'UZS', rate: 0.0075 },
      { code: 'TJS', flag: '🇹🇯', name: 'TJS', rate: 8.5 }
    ];
  }
};

export const updateBalance = async (telegramId: number, amount: number) => {
  try {
    const response = await api.post('/api/balance/update', {
      telegram_id: telegramId,
      amount
    });
    return response.data;
  } catch (error) {
    console.error('Error updating balance:', error);
    throw error;
  }
};