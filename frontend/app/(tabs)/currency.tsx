import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../../store/useStore';

export default function CurrencyScreen() {
  const { exchangeRates } = useStore();
  const [activeTab, setActiveTab] = useState<'rates' | 'converter'>('rates');
  const [fromAmount, setFromAmount] = useState('1');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [toAmount, setToAmount] = useState('0');
  const [rate, setRate] = useState('');

  const updateConverter = React.useCallback(() => {
    const amount = parseFloat(fromAmount) || 0;
    const fromRate = exchangeRates.find(r => r.code === fromCurrency)?.rate || 1;
    const toRate = exchangeRates.find(r => r.code === toCurrency)?.rate || 1;
    const result = (amount * fromRate) / toRate;
    setToAmount(result.toFixed(2));
    setRate(`1 ${fromCurrency} = ${(fromRate / toRate).toFixed(4)} ${toCurrency}`);
  }, [fromAmount, fromCurrency, toCurrency, exchangeRates]);

  useEffect(() => {
    updateConverter();
  }, [updateConverter]);

  const mainCurrencies = exchangeRates.filter(c => ['USD', 'RUB', 'CNY'].includes(c.code));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>💱 Валюта</Text>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabSwitcher}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'rates' && styles.tabActive]}
            onPress={() => setActiveTab('rates')}
          >
            <Text style={[styles.tabText, activeTab === 'rates' && styles.tabTextActive]}>
              Валюты
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'converter' && styles.tabActive]}
            onPress={() => setActiveTab('converter')}
          >
            <Text style={[styles.tabText, activeTab === 'converter' && styles.tabTextActive]}>
              Конвертер
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'rates' ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Актуальные курсы</Text>
            <View style={styles.ratesTable}>
              {mainCurrencies.length > 0 ? (
                mainCurrencies.map((currency, index) => (
                  <View key={index} style={styles.rateRow}>
                    <Text style={styles.rateCurrency}>
                      {currency.flag} {currency.name}
                    </Text>
                    <Text style={styles.rateValues}>
                      {(currency.rate * 0.98).toFixed(2)} - {(currency.rate * 1.02).toFixed(2)}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noData}>Загрузка...</Text>
              )}
            </View>

            <Text style={[styles.cardTitle, { marginTop: 24 }]}>Все курсы</Text>
            <View style={styles.ratesTable}>
              {exchangeRates.length > 0 ? (
                exchangeRates.map((currency, index) => (
                  <View key={index} style={styles.rateRow}>
                    <Text style={styles.rateCurrency}>
                      {currency.flag} {currency.name}
                    </Text>
                    <Text style={styles.rateValues}>
                      {(currency.rate * 0.98).toFixed(4)} - {(currency.rate * 1.02).toFixed(4)}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noData}>Загрузка...</Text>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Конвертер валют</Text>
            
            <View style={styles.converterRow}>
              <View style={styles.converterInput}>
                <Text style={styles.inputLabel}>У вас есть</Text>
                <TextInput
                  style={styles.input}
                  value={fromAmount}
                  onChangeText={setFromAmount}
                  keyboardType="numeric"
                  placeholder="0"
                />
              </View>
              <View style={styles.converterSelect}>
                <Text style={styles.inputLabel}>Валюта</Text>
                <View style={styles.currencyButtons}>
                  {exchangeRates.slice(0, 3).map((curr) => (
                    <TouchableOpacity
                      key={curr.code}
                      style={[
                        styles.currencyButton,
                        fromCurrency === curr.code && styles.currencyButtonActive
                      ]}
                      onPress={() => setFromCurrency(curr.code)}
                    >
                      <Text style={styles.currencyButtonText}>{curr.code}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.converterEqual}>
              <Text style={styles.equalSign}>≈</Text>
            </View>

            <View style={styles.converterRow}>
              <View style={styles.converterInput}>
                <Text style={styles.inputLabel}>У вас будет</Text>
                <TextInput
                  style={[styles.input, styles.inputDisabled]}
                  value={toAmount}
                  editable={false}
                />
              </View>
              <View style={styles.converterSelect}>
                <Text style={styles.inputLabel}>Валюта</Text>
                <View style={styles.currencyButtons}>
                  {exchangeRates.slice(0, 3).map((curr) => (
                    <TouchableOpacity
                      key={curr.code}
                      style={[
                        styles.currencyButton,
                        toCurrency === curr.code && styles.currencyButtonActive
                      ]}
                      onPress={() => setToCurrency(curr.code)}
                    >
                      <Text style={styles.currencyButtonText}>{curr.code}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {rate ? (
              <View style={styles.rateDisplay}>
                <Text style={styles.rateText}>{rate}</Text>
              </View>
            ) : null}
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
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
  },
  tabSwitcher: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    padding: 12,
    borderRadius: 30,
    backgroundColor: '#f4f4f5',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#40a7e3',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  tabTextActive: {
    color: '#fff',
  },
  card: {
    backgroundColor: '#f4f4f5',
    borderRadius: 20,
    padding: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  ratesTable: {
    gap: 12,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  rateCurrency: {
    fontSize: 16,
    fontWeight: '500',
  },
  rateValues: {
    fontSize: 14,
    color: '#999',
  },
  noData: {
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
  converterRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  converterInput: {
    flex: 2,
  },
  converterSelect: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  inputDisabled: {
    backgroundColor: '#f9f9f9',
    color: '#666',
  },
  currencyButtons: {
    gap: 4,
  },
  currencyButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  currencyButtonActive: {
    borderColor: '#40a7e3',
    backgroundColor: '#e6f3fa',
  },
  currencyButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  converterEqual: {
    alignItems: 'center',
    marginVertical: 8,
  },
  equalSign: {
    fontSize: 24,
    color: '#999',
  },
  rateDisplay: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
  },
  rateText: {
    fontSize: 14,
    color: '#666',
  },
});