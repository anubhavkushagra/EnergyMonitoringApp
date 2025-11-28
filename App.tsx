import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
  RefreshControl, StatusBar, Dimensions, SafeAreaView, TextInput, FlatList, Modal,
} from 'react-native';

const { width } = Dimensions.get('window');
const API_KEY = 'NSfvRQcJo6LZ3BygDbFp';
const API_BASE = 'https://api.electricitymaps.com/v3';

// Available zones for search
const ALL_ZONES = [
  { code: 'IN-NO', name: 'India - North', flag: '🇮🇳' },
  { code: 'IN-SO', name: 'India - South', flag: '🇮🇳' },
  { code: 'IN-WE', name: 'India - West', flag: '🇮🇳' },
  { code: 'IN-EA', name: 'India - East', flag: '🇮🇳' },
  { code: 'US-CAL-CISO', name: 'USA - California', flag: '🇺🇸' },
  { code: 'US-NY-NYIS', name: 'USA - New York', flag: '🇺🇸' },
  { code: 'US-TEX-ERCO', name: 'USA - Texas', flag: '🇺🇸' },
  { code: 'US-FLA-FPC', name: 'USA - Florida', flag: '🇺🇸' },
  { code: 'US-MIDA-PJM', name: 'USA - Mid-Atlantic', flag: '🇺🇸' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'IT-NO', name: 'Italy - North', flag: '🇮🇹' },
  { code: 'JP-TK', name: 'Japan - Tokyo', flag: '🇯🇵' },
  { code: 'AU-NSW', name: 'Australia - NSW', flag: '🇦🇺' },
  { code: 'AU-VIC', name: 'Australia - Victoria', flag: '🇦🇺' },
  { code: 'CA-ON', name: 'Canada - Ontario', flag: '🇨🇦' },
  { code: 'CA-QC', name: 'Canada - Quebec', flag: '🇨🇦' },
  { code: 'BR-CS', name: 'Brazil - Central', flag: '🇧🇷' },
  { code: 'CN-SH', name: 'China - Shanghai', flag: '🇨🇳' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'NO-NO1', name: 'Norway', flag: '🇳🇴' },
  { code: 'DK-DK1', name: 'Denmark', flag: '🇩🇰' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭' },
];

const DEFAULT_ZONES = ['IN-NO', 'US-CAL-CISO', 'DE', 'GB'];


// API Functions
const fetchZoneData = async (zone: string) => {
  try {
    const [intensityRes, breakdownRes] = await Promise.all([
      fetch(`${API_BASE}/carbon-intensity/latest?zone=${zone}`, { headers: { 'auth-token': API_KEY } }),
      fetch(`${API_BASE}/power-breakdown/latest?zone=${zone}`, { headers: { 'auth-token': API_KEY } }),
    ]);
    
    const intensity = await intensityRes.json();
    const breakdown = await breakdownRes.json();
    
    const renewableSources = ['wind', 'solar', 'hydro', 'biomass', 'geothermal'];
    const fossilSources = ['coal', 'gas', 'oil'];
    
    let renewable = 0, fossil = 0, nuclear = 0;
    const powerMix: any = {};
    
    if (breakdown?.powerConsumptionBreakdown) {
      const pb = breakdown.powerConsumptionBreakdown;
      const total = breakdown.powerConsumptionTotal || 1;
      
      renewableSources.forEach(src => { if (pb[src]) { renewable += pb[src]; powerMix[src] = Math.round((pb[src] / total) * 100); } });
      fossilSources.forEach(src => { if (pb[src]) { fossil += pb[src]; powerMix[src] = Math.round((pb[src] / total) * 100); } });
      if (pb.nuclear) { nuclear = pb.nuclear; powerMix.nuclear = Math.round((pb.nuclear / total) * 100); }
      
      renewable = Math.round((renewable / total) * 100);
      fossil = Math.round((fossil / total) * 100);
      nuclear = Math.round((nuclear / total) * 100);
    }
    
    return {
      carbonIntensity: Math.round(intensity?.carbonIntensity || 0),
      renewable, fossil, nuclear, powerMix,
      updatedAt: intensity?.datetime || breakdown?.datetime,
      fossilFreePercentage: breakdown?.fossilFreePercentage || 0,
      renewablePercentage: breakdown?.renewablePercentage || 0,
    };
  } catch (error) {
    console.error(`Error fetching ${zone}:`, error);
    return null;
  }
};

const getIntensityInfo = (intensity: number) => {
  if (intensity < 100) return { level: 'Very Low', color: '#4CAF50' };
  if (intensity < 200) return { level: 'Low', color: '#8BC34A' };
  if (intensity < 400) return { level: 'Moderate', color: '#FFC107' };
  if (intensity < 600) return { level: 'High', color: '#FF9800' };
  return { level: 'Very High', color: '#f44336' };
};


// Country Detail Screen
function CountryDetailScreen({ zone, onBack }: { zone: any; onBack: () => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    const result = await fetchZoneData(zone.code);
    setData(result);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { loadData(); }, []);

  const onRefresh = () => { setRefreshing(true); loadData(); };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading {zone.name}...</Text>
      </SafeAreaView>
    );
  }

  const intensityInfo = data ? getIntensityInfo(data.carbonIntensity) : { level: 'N/A', color: '#666' };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#673AB7" />
      <View style={[styles.header, { backgroundColor: '#673AB7' }]}>
        <TouchableOpacity onPress={onBack}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <Text style={styles.headerTitle}>{zone.flag} {zone.name}</Text>
        <Text style={styles.headerSub}>Detailed Energy Data</Text>
      </View>
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#673AB7']} />}>
        
        {data ? (
          <>
            <View style={[styles.card, { borderColor: intensityInfo.color, borderWidth: 2 }]}>
              <Text style={styles.detailLabel}>Carbon Intensity</Text>
              <View style={styles.mainStat}>
                <Text style={[styles.bigValue, { color: intensityInfo.color }]}>{data.carbonIntensity}</Text>
                <Text style={styles.bigUnit}>gCO₂/kWh</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: intensityInfo.color, alignSelf: 'flex-start' }]}>
                <Text style={styles.badgeText}>{intensityInfo.level}</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>⚡ Power Mix</Text>
              <View style={styles.mixRow}>
                <View style={[styles.mixItem, { backgroundColor: '#e8f5e9' }]}>
                  <Text style={styles.mixValue}>{data.renewable}%</Text>
                  <Text style={styles.mixLabel}>♻️ Renewable</Text>
                </View>
                <View style={[styles.mixItem, { backgroundColor: '#ffebee' }]}>
                  <Text style={styles.mixValue}>{data.fossil}%</Text>
                  <Text style={styles.mixLabel}>🔥 Fossil</Text>
                </View>
                <View style={[styles.mixItem, { backgroundColor: '#f3e5f5' }]}>
                  <Text style={styles.mixValue}>{data.nuclear}%</Text>
                  <Text style={styles.mixLabel}>⚛️ Nuclear</Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>📊 Detailed Breakdown</Text>
              {Object.entries(data.powerMix || {}).map(([source, pct]: [string, any]) => (
                <View key={source} style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>{source.charAt(0).toUpperCase() + source.slice(1)}</Text>
                  <View style={styles.breakdownBarBg}>
                    <View style={[styles.breakdownBar, { width: `${pct}%`, backgroundColor: source === 'nuclear' ? '#9C27B0' : ['wind', 'solar', 'hydro', 'biomass'].includes(source) ? '#4CAF50' : '#FF5722' }]} />
                  </View>
                  <Text style={styles.breakdownPct}>{pct}%</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>📈 Statistics</Text>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Fossil Free:</Text>
                <Text style={styles.statVal}>{Math.round(data.fossilFreePercentage)}%</Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Renewable:</Text>
                <Text style={styles.statVal}>{Math.round(data.renewablePercentage)}%</Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Last Updated:</Text>
                <Text style={styles.statVal}>{data.updatedAt ? new Date(data.updatedAt).toLocaleString() : 'N/A'}</Text>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>❌ Failed to load data for this zone</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={loadData}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}


// Search Modal Component
function SearchModal({ visible, onClose, onSelect }: { visible: boolean; onClose: () => void; onSelect: (zone: any) => void }) {
  const [search, setSearch] = useState('');
  
  const filtered = ALL_ZONES.filter(z => 
    z.name.toLowerCase().includes(search.toLowerCase()) || 
    z.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>🔍 Search Country/Zone</Text>
          <TouchableOpacity onPress={onClose}><Text style={styles.closeBtn}>✕</Text></TouchableOpacity>
        </View>
        
        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search country or zone..."
            value={search}
            onChangeText={setSearch}
            autoFocus
          />
        </View>
        
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.zoneItem} onPress={() => { onSelect(item); onClose(); setSearch(''); }}>
              <Text style={styles.zoneFlag}>{item.flag}</Text>
              <View style={styles.zoneInfo}>
                <Text style={styles.zoneName}>{item.name}</Text>
                <Text style={styles.zoneCode}>{item.code}</Text>
              </View>
              <Text style={styles.zoneArrow}>→</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No zones found</Text>}
        />
      </SafeAreaView>
    </Modal>
  );
}

// Country Card for Home Screen
function CountryCard({ data, onPress }: { data: any; onPress: () => void }) {
  const intensityInfo = getIntensityInfo(data.carbonIntensity);
  
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardHeader}>
        <Text style={styles.countryName}>{data.flag} {data.name}</Text>
        <View style={[styles.badge, { backgroundColor: intensityInfo.color }]}>
          <Text style={styles.badgeText}>{intensityInfo.level}</Text>
        </View>
      </View>
      <View style={styles.mainStat}>
        <Text style={[styles.intensityValue, { color: intensityInfo.color }]}>{data.carbonIntensity}</Text>
        <Text style={styles.intensityUnit}>gCO₂/kWh</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.statsRow}>
        <View style={styles.statItem}><Text style={[styles.statValue, { color: '#4CAF50' }]}>{data.renewable}%</Text><Text style={styles.statLabel}>♻️ Renewable</Text></View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}><Text style={[styles.statValue, { color: '#FF5722' }]}>{data.fossil}%</Text><Text style={styles.statLabel}>🔥 Fossil</Text></View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}><Text style={[styles.statValue, { color: '#9C27B0' }]}>{data.nuclear}%</Text><Text style={styles.statLabel}>⚛️ Nuclear</Text></View>
      </View>
      <Text style={styles.tapHint}>Tap for details →</Text>
    </TouchableOpacity>
  );
}


// Compare Screen
function CompareScreen({ countries, onBack }: { countries: any[]; onBack: () => void }) {
  const sorted = [...countries].sort((a, b) => a.carbonIntensity - b.carbonIntensity);
  const maxIntensity = Math.max(...countries.map(c => c.carbonIntensity));
  const getRankColor = (i: number) => ['#4CAF50', '#8BC34A', '#FFC107', '#f44336'][i] || '#666';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2196F3" />
      <View style={[styles.header, { backgroundColor: '#2196F3' }]}>
        <TouchableOpacity onPress={onBack}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <Text style={styles.headerTitle}>Country Comparison</Text>
        <Text style={styles.headerSub}>Rankings (Cleanest First)</Text>
      </View>
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryValue}>{Math.round(countries.reduce((s, c) => s + c.carbonIntensity, 0) / countries.length)}</Text>
            <Text style={styles.summaryLabel}>Avg gCO₂/kWh</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={[styles.summaryValue, { color: '#4CAF50', fontSize: 14 }]}>{sorted[0]?.name}</Text>
            <Text style={styles.summaryLabel}>🏆 Cleanest</Text>
          </View>
        </View>
        
        {sorted.map((country, i) => (
          <View key={i} style={styles.rankCard}>
            <View style={styles.rankRow}>
              <View style={[styles.rankBadge, { backgroundColor: getRankColor(i) }]}><Text style={styles.rankNum}>#{i + 1}</Text></View>
              <View style={styles.rankInfo}>
                <Text style={styles.rankName}>{country.flag} {country.name}</Text>
                <Text style={styles.rankValue}>{country.carbonIntensity} gCO₂/kWh</Text>
              </View>
            </View>
            <View style={styles.barBg}>
              <View style={[styles.bar, { width: (country.carbonIntensity / maxIntensity) * (width - 80), backgroundColor: getRankColor(i) }]} />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// Main App
export default function App() {
  const [countries, setCountries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedZone, setSelectedZone] = useState<any>(null);
  const [lastUpdated, setLastUpdated] = useState('');

  const loadData = async () => {
    const results = await Promise.all(
      DEFAULT_ZONES.map(async (code) => {
        const zone = ALL_ZONES.find(z => z.code === code) || { code, name: code, flag: '🌍' };
        const data = await fetchZoneData(code);
        return { ...zone, ...data };
      })
    );
    setCountries(results.filter(r => r.carbonIntensity > 0));
    setLastUpdated(new Date().toLocaleTimeString());
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { loadData(); }, []);
  const onRefresh = () => { setRefreshing(true); loadData(); };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading Energy Data...</Text>
      </SafeAreaView>
    );
  }

  if (selectedZone) {
    return <CountryDetailScreen zone={selectedZone} onBack={() => setSelectedZone(null)} />;
  }

  if (showCompare) {
    return <CompareScreen countries={countries} onBack={() => setShowCompare(false)} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4CAF50" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚡ Energy Monitor</Text>
        <Text style={styles.headerSub}>Live Carbon Intensity</Text>
        <View style={styles.updateRow}>
          <Text style={styles.updateText}>Updated: {lastUpdated}</Text>
          <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
            <Text style={styles.refreshBtnText}>{refreshing ? '⏳...' : '🔄'}</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <TouchableOpacity style={styles.searchBar} onPress={() => setShowSearch(true)}>
        <Text style={styles.searchPlaceholder}>🔍 Search any country or zone...</Text>
      </TouchableOpacity>
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} />}>
        {countries.map((country, i) => (
          <CountryCard key={i} data={country} onPress={() => setSelectedZone(country)} />
        ))}
      </ScrollView>
      
      <TouchableOpacity style={styles.compareBtn} onPress={() => setShowCompare(true)}>
        <Text style={styles.compareBtnText}>📊 Compare All</Text>
      </TouchableOpacity>
      
      <SearchModal visible={showSearch} onClose={() => setShowSearch(false)} onSelect={setSelectedZone} />
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  loadingText: { marginTop: 16, fontSize: 16, fontWeight: 'bold', color: '#333' },
  header: { backgroundColor: '#4CAF50', paddingTop: 50, paddingBottom: 15, paddingHorizontal: 20 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  headerSub: { fontSize: 13, color: '#c8e6c9', marginTop: 2 },
  updateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  updateText: { fontSize: 11, color: '#c8e6c9' },
  refreshBtn: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  refreshBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  backBtn: { color: '#fff', fontSize: 16, marginBottom: 8 },
  searchBar: { backgroundColor: '#fff', margin: 16, marginBottom: 8, padding: 14, borderRadius: 12, elevation: 2 },
  searchPlaceholder: { color: '#999', fontSize: 15 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingTop: 8 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 14, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  countryName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  mainStat: { flexDirection: 'row', alignItems: 'baseline' },
  intensityValue: { fontSize: 38, fontWeight: 'bold' },
  intensityUnit: { fontSize: 16, color: '#666', marginLeft: 8 },
  bigValue: { fontSize: 52, fontWeight: 'bold' },
  bigUnit: { fontSize: 20, color: '#666', marginLeft: 10 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 14 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: '#eee' },
  statValue: { fontSize: 18, fontWeight: 'bold' },
  statLabel: { fontSize: 10, color: '#666', marginTop: 4 },
  tapHint: { fontSize: 11, color: '#2196F3', textAlign: 'right', marginTop: 10 },
  compareBtn: { backgroundColor: '#2196F3', margin: 16, padding: 14, borderRadius: 12, alignItems: 'center' },
  compareBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  summaryBox: { flex: 1, backgroundColor: '#fff', padding: 14, borderRadius: 12, alignItems: 'center' },
  summaryValue: { fontSize: 20, fontWeight: 'bold', color: '#2196F3' },
  summaryLabel: { fontSize: 11, color: '#666', marginTop: 4 },
  rankCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10 },
  rankRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  rankBadge: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  rankNum: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  rankInfo: { flex: 1 },
  rankName: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  rankValue: { fontSize: 12, color: '#666' },
  barBg: { height: 6, backgroundColor: '#e0e0e0', borderRadius: 3, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 3 },

  // Modal styles
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#4CAF50' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  closeBtn: { fontSize: 24, color: '#fff', fontWeight: 'bold' },
  searchBox: { padding: 16, backgroundColor: '#f5f5f5' },
  searchInput: { backgroundColor: '#fff', padding: 14, borderRadius: 12, fontSize: 16, elevation: 2 },
  zoneItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  zoneFlag: { fontSize: 28, marginRight: 14 },
  zoneInfo: { flex: 1 },
  zoneName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  zoneCode: { fontSize: 12, color: '#666', marginTop: 2 },
  zoneArrow: { fontSize: 18, color: '#999' },
  emptyText: { textAlign: 'center', padding: 40, color: '#999', fontSize: 16 },
  // Detail screen styles
  detailLabel: { fontSize: 14, color: '#666', marginBottom: 4 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 14 },
  mixRow: { flexDirection: 'row', gap: 10 },
  mixItem: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  mixValue: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  mixLabel: { fontSize: 11, color: '#666', marginTop: 4 },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  breakdownLabel: { width: 70, fontSize: 12, color: '#333' },
  breakdownBarBg: { flex: 1, height: 12, backgroundColor: '#e0e0e0', borderRadius: 6, marginHorizontal: 10, overflow: 'hidden' },
  breakdownBar: { height: '100%', borderRadius: 6 },
  breakdownPct: { width: 40, fontSize: 12, color: '#666', textAlign: 'right' },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  statLabel: { fontSize: 14, color: '#666' },
  statVal: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  errorCard: { backgroundColor: '#ffebee', padding: 30, borderRadius: 16, alignItems: 'center' },
  errorText: { fontSize: 16, color: '#c62828', marginBottom: 16 },
  retryBtn: { backgroundColor: '#c62828', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: 'bold' },
});
