import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function CompareScreen({ route, navigation }: any) {
  const { countries } = route.params;

  const getMaxConsumption = () => {
    return Math.max(...countries.map((c: any) => c.consumption));
  };

  const maxConsumption = getMaxConsumption();

  const getBarWidth = (consumption: number) => {
    return (consumption / maxConsumption) * (width - 120);
  };

  const getRankColor = (index: number) => {
    const colors = ['#FFD700', '#C0C0C0', '#CD7F32', '#4CAF50'];
    return colors[index] || '#4CAF50';
  };

  const sortedCountries = [...countries].sort(
    (a: any, b: any) => b.consumption - a.consumption
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2196F3" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Country Comparison</Text>
        <Text style={styles.headerSubtitle}>Energy Consumption Rankings</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {countries
                .reduce((sum: number, c: any) => sum + c.consumption, 0)
                .toFixed(0)}
            </Text>
            <Text style={styles.statLabel}>Total TWh</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {(
                countries.reduce((sum: number, c: any) => sum + c.consumption, 0) /
                countries.length
              ).toFixed(0)}
            </Text>
            <Text style={styles.statLabel}>Average TWh</Text>
          </View>
        </View>

        <View style={styles.rankingsContainer}>
          <Text style={styles.sectionTitle}>🏆 Rankings</Text>
          {sortedCountries.map((country: any, index: number) => (
            <View key={index} style={styles.rankCard}>
              <View style={styles.rankHeader}>
                <View
                  style={[
                    styles.rankBadge,
                    { backgroundColor: getRankColor(index) },
                  ]}>
                  <Text style={styles.rankNumber}>#{index + 1}</Text>
                </View>
                <View style={styles.countryInfo}>
                  <Text style={styles.countryName}>{country.name}</Text>
                  <Text style={styles.consumptionText}>
                    {country.consumption.toFixed(2)} TWh
                  </Text>
                </View>
              </View>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      width: getBarWidth(country.consumption),
                      backgroundColor: getRankColor(index),
                    },
                  ]}
                />
              </View>
              <View style={styles.detailsRow}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>♻️ Renewable</Text>
                  <Text style={styles.detailValue}>{country.renewable}%</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>👤 Per Capita</Text>
                  <Text style={styles.detailValue}>
                    {country.perCapita.toFixed(1)} kWh
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.insightsContainer}>
          <Text style={styles.sectionTitle}>💡 Insights</Text>
          <View style={styles.insightCard}>
            <Text style={styles.insightTitle}>Highest Consumer</Text>
            <Text style={styles.insightText}>
              {sortedCountries[0].name} leads with{' '}
              {sortedCountries[0].consumption.toFixed(0)} TWh
            </Text>
          </View>
          <View style={styles.insightCard}>
            <Text style={styles.insightTitle}>Most Renewable</Text>
            <Text style={styles.insightText}>
              {[...countries].sort((a: any, b: any) => b.renewable - a.renewable)[0].name}{' '}
              has{' '}
              {[...countries].sort((a: any, b: any) => b.renewable - a.renewable)[0].renewable}%
              renewable energy
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  backButton: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e3f2fd',
  },
  scrollView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  rankingsContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  rankCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  rankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rankBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankNumber: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  consumptionText: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  barContainer: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginBottom: 12,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 4,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  insightsContainer: {
    padding: 16,
  },
  insightCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 14,
    color: '#666',
  },
});
