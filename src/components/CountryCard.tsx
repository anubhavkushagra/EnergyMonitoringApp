import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CountryCardProps {
  country: {
    name: string;
    consumption: number;
    renewable: number;
    perCapita: number;
    trend: string;
  };
}

export default function CountryCard({ country }: CountryCardProps) {
  const getTrendColor = (trend: string) => {
    return trend === 'up' ? '#f44336' : '#4CAF50';
  };

  const getTrendIcon = (trend: string) => {
    return trend === 'up' ? '📈' : '📉';
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.countryName}>{country.name}</Text>
        <View
          style={[
            styles.trendBadge,
            { backgroundColor: getTrendColor(country.trend) },
          ]}>
          <Text style={styles.trendText}>
            {getTrendIcon(country.trend)} {country.trend}
          </Text>
        </View>
      </View>

      <View style={styles.mainStat}>
        <Text style={styles.consumptionValue}>
          {country.consumption.toFixed(2)}
        </Text>
        <Text style={styles.consumptionUnit}>TWh</Text>
      </View>
      <Text style={styles.consumptionLabel}>Total Energy Consumption</Text>

      <View style={styles.divider} />

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{country.renewable}%</Text>
          <Text style={styles.statLabel}>♻️ Renewable</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{country.perCapita.toFixed(1)}</Text>
          <Text style={styles.statLabel}>👤 Per Capita (kWh)</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  countryName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  trendBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  trendText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  mainStat: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  consumptionValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  consumptionUnit: {
    fontSize: 20,
    color: '#666',
    marginLeft: 8,
  },
  consumptionLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
});
