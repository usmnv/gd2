import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserData {
  telegram_id?: number;
  firstName: string;
  customerCode: string;
  balance: number;
  ordersCount: number;
  deliveredCount: number;
  avatar: string;
  phone: string;
  country: string;
}

interface Order {
  track_code: string;
  status: string;
  price: number;
  date: string;
}

interface ExchangeRate {
  code: string;
  flag: string;
  name: string;
  rate: number;
}

interface StoreState {
  isAuthenticated: boolean;
  userData: UserData;
  orders: Order[];
  exchangeRates: ExchangeRate[];
  setAuthenticated: (value: boolean) => void;
  setUserData: (data: Partial<UserData>) => void;
  setOrders: (orders: Order[]) => void;
  setExchangeRates: (rates: ExchangeRate[]) => void;
  logout: () => void;
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
}

export const useStore = create<StoreState>((set, get) => ({
  isAuthenticated: false,
  userData: {
    firstName: 'Клиент',
    customerCode: 'GD-0000',
    balance: 0,
    ordersCount: 0,
    deliveredCount: 0,
    avatar: '👤',
    phone: '',
    country: 'ru'
  },
  orders: [],
  exchangeRates: [],
  
  setAuthenticated: (value) => set({ isAuthenticated: value }),
  
  setUserData: (data) => {
    set((state) => ({ userData: { ...state.userData, ...data } }));
    get().saveToStorage();
  },
  
  setOrders: (orders) => set({ orders }),
  
  setExchangeRates: (rates) => set({ exchangeRates: rates }),
  
  logout: async () => {
    await AsyncStorage.clear();
    set({
      isAuthenticated: false,
      userData: {
        firstName: 'Клиент',
        customerCode: 'GD-0000',
        balance: 0,
        ordersCount: 0,
        deliveredCount: 0,
        avatar: '👤',
        phone: '',
        country: 'ru'
      },
      orders: [],
    });
  },
  
  loadFromStorage: async () => {
    try {
      const authData = await AsyncStorage.getItem('isAuthenticated');
      const userData = await AsyncStorage.getItem('userData');
      
      if (authData) {
        set({ isAuthenticated: JSON.parse(authData) });
      }
      if (userData) {
        set({ userData: JSON.parse(userData) });
      }
    } catch (error) {
      console.error('Error loading from storage:', error);
    }
  },
  
  saveToStorage: async () => {
    try {
      const { isAuthenticated, userData } = get();
      await AsyncStorage.setItem('isAuthenticated', JSON.stringify(isAuthenticated));
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  },
}));