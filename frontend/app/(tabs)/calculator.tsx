import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';

export default function CalculatorScreen() {
  const [country, setCountry] = useState('ru');
  const [goodsType, setGoodsType] = useState('1.0');
  const [weight, setWeight] = useState('');
  const [volume, setVolume] = useState('');
  const [cargoValue, setCargoValue] = useState('');
  const [method, setMethod] = useState('auto');
  const [insurance, setInsurance] = useState(false);
  const [result, setResult] = useState('');

  const calculateDelivery = () => {
    const w = parseFloat(weight) || 0;
    const v = parseFloat(volume) || 0;
    const val = parseFloat(cargoValue) || 0;
    const gt = parseFloat(goodsType);

    if (w === 0) {
      Alert.alert('Ошибка', 'Введите вес груза');
      return;
    }

    let basePrice = 5;
    if (country === 'tj') basePrice = 6;
    else if (country === 'kz') basePrice = 4.5;
    else if (country === 'uz') basePrice = 5.5;

    let methodCoeff = 1;
    if (method === 'avia') methodCoeff = 2;
    else if (method === 'rail') methodCoeff = 1.2;

    let total = w * basePrice * gt * methodCoeff + v * 20;
    if (insurance) {
      total += val * 0.01;
    }

    setResult(`💰 Стоимость: ${total.toFixed(2)} $`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>🧮 Калькулятор доставки</Text>
        </View>

        <View style={styles.card}>
          {/* Country */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Страна доставки</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={country}
                onValueChange={setCountry}
                style={styles.picker}
              >
                <Picker.Item label="Россия" value="ru" />
                <Picker.Item label="Таджикистан" value="tj" />
                <Picker.Item label="Казахстан" value="kz" />
                <Picker.Item label="Узбекистан" value="uz" />
              </Picker>
            </View>
          </View>

          {/* Goods Type */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Тип товара</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={goodsType}
                onValueChange={setGoodsType}
                style={styles.picker}
              >
                <Picker.Item label="Обычный (1.0x)" value="1.0" />
                <Picker.Item label="Хрупкий (1.2x)" value="1.2" />
                <Picker.Item label="Одежда (0.9x)" value="0.9" />
                <Picker.Item label="Электроника (1.5x)" value="1.5" />
              </Picker>
            </View>
          </View>

          {/* Weight */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Вес (кг)</Text>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>

          {/* Volume */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Объём (м³) - необязательно</Text>
            <TextInput
              style={styles.input}
              value={volume}
              onChangeText={setVolume}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>

          {/* Cargo Value */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Стоимость груза ($)</Text>
            <TextInput
              style={styles.input}
              value={cargoValue}
              onChangeText={setCargoValue}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>

          {/* Delivery Method */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Способ доставки</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={method}
                onValueChange={setMethod}
                style={styles.picker}
              >
                <Picker.Item label="Авто" value="auto" />
                <Picker.Item label="Авиа" value="avia" />
                <Picker.Item label="Ж/Д" value="rail" />
              </Picker>
            </View>
          </View>

          {/* Insurance */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setInsurance(!insurance)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, insurance && styles.checkboxChecked]}>
              {insurance && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.checkboxLabel}>Страховка (1% от стоимости груза)</Text>
          </TouchableOpacity>

          {/* Calculate Button */}
          <TouchableOpacity style={styles.button} onPress={calculateDelivery}>
            <Text style={styles.buttonText}>Рассчитать</Text>
          </TouchableOpacity>

          {/* Result */}
          {result ? (
            <View style={styles.result}>
              <Text style={styles.resultText}>{result}</Text>
            </View>
          ) : null}
        </View>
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
  card: {
    backgroundColor: '#f4f4f5',
    borderRadius: 20,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 16,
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
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#d4af37',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#d4af37',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: 14,
    flex: 1,
  },
  button: {
    backgroundColor: '#40a7e3',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  result: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    alignItems: 'center',
  },
  resultText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#d4af37',
  },
});