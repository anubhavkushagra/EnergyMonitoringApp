import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { fetchEnergyData } from '../services/api';
import CountryCard from '../components/CountryCard';

export default function HomeScreen({ navigation }: any) {
  const [energyData, setEnergyData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const countries = ['India', 'United States', 'China', 'Germany'];

  const loadData = async () => {
    try {
      const data = await fetchEnergyData(countries);
      setEnergyData(data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading Energy Data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4CAF50" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚡ Energy Monitor</Text>
        <Text style={styles.headerSubtitle}>Global Energy Consumption</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {energyData.map((country, index) => (
          <CountryCard key={index} country={country} />
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.compareButton}
        onPress={() => navigation.navigate('Compare', { countries: energyData })}>
        <Text style={styles.compareButtonText}>📊 Compare All Countries</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#4CAF50',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e8f5e9',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  compareButton: {
    backgroundColor: '#2196F3',
    margin: 16,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  compareButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
