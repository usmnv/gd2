import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SERVICES } from '../../constants/services';

export default function ServicesScreen() {
  const router = useRouter();
  const featuredService = SERVICES[0]; // Фулфилмент
  const otherServices = SERVICES.slice(1);

  const handleServicePress = (service: typeof SERVICES[0]) => {
    router.push({
      pathname: '/service-detail',
      params: { 
        title: service.title,
        icon: service.icon,
        desc: service.desc,
        fullDesc: service.fullDesc,
        hasPaymentOptions: service.paymentOptions ? 'true' : 'false'
      }
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🚚 Наши услуги</Text>
        </View>

        {/* Featured Service */}
        <TouchableOpacity
          style={styles.featuredService}
          onPress={() => handleServicePress(featuredService)}
          activeOpacity={0.7}
        >
          <Text style={styles.featuredIcon}>{featuredService.icon}</Text>
          <Text style={styles.featuredTitle}>{featuredService.title}</Text>
          <Text style={styles.featuredDesc}>{featuredService.desc}</Text>
        </TouchableOpacity>

        {/* Services Grid */}
        <View style={styles.servicesGrid}>
          {otherServices.map((service, index) => (
            <TouchableOpacity
              key={index}
              style={styles.serviceCard}
              onPress={() => handleServicePress(service)}
              activeOpacity={0.7}
            >
              <Text style={styles.serviceIcon}>{service.icon}</Text>
              <Text style={styles.serviceTitle}>{service.title}</Text>
              <Text style={styles.serviceDesc}>{service.desc}</Text>
            </TouchableOpacity>
          ))}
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
  featuredService: {
    backgroundColor: '#f4f4f5',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#d4af37',
    alignItems: 'center',
  },
  featuredIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  featuredTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  featuredDesc: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  serviceCard: {
    width: '48%',
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  serviceIcon: {
    fontSize: 28,
    marginBottom: 10,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  serviceDesc: {
    fontSize: 13,
    color: '#999',
  },
});
