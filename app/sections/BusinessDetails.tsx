import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import type { RootStackParamList } from '../navigation/StackNavigator';
import { getBusinessDetails } from '../utils/api';

type BusinessDetailsRouteProp = RouteProp<RootStackParamList, 'BusinessDetails'>;

type Business = {
  id: number;
  name: string;
  image_url?: string;
  address?: string;
  category?: string;
  rating?: number;
  phone?: string;
  hours?: string;
  latitude?: number;
  longitude?: number;
};

export default function BusinessDetails() {
  const route = useRoute<BusinessDetailsRouteProp>();
  const { id, name, username } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [modalVisible, setModalVisible] = useState(false);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const result = await getBusinessDetails(name);
        if (result.success) {
          setBusiness(result.business);
        } else {
          setBusiness(null);
        }
      } catch {
        setBusiness(null);
      } finally {
        setLoading(false);
      }
    };

    if (name) {
      fetchBusiness();
    } else {
      setLoading(false);
      setBusiness(null);
    }
  }, [name]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2ecc71" />
      </View>
    );
  }

  if (!business) {
    return <Text style={styles.notFound}>Business not found.</Text>;
  }

  const openInGoogleMaps = () => {
    const lat = business.latitude ?? 0;
    const lng = business.longitude ?? 0;
    const label = encodeURIComponent(business.name);
    const url = `https://www.google.com/maps?q=${lat},${lng}(${label})`;
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.heroWrapper}>
        <Image
          source={{ uri: business.image_url || 'https://via.placeholder.com/300' }}
          style={styles.heroImage}
        />
        <View style={styles.overlay} />
        <View style={styles.overlayContent}>
          <Text style={styles.heroName}>{business.name}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>{business.rating ?? 0} Rating</Text>
            <Text style={styles.reviewCount}> • 2.5k Reviews</Text>
          </View>
          <Text style={styles.heroAddress}>{business.address ?? 'No address provided'}</Text>
        </View>
      </View>

      <View style={styles.tabRow}>
        <Text style={styles.activeTab}>Info</Text>
        <TouchableOpacity
  onPress={() =>
    navigation.navigate('Review', {
      id: business.id,
      name: business.name,
      image: business.image_url ?? '',
      address: business.address ?? '',
      username: username ?? '',
      category: business.category, // pass category here
    })
  }
>
  <Text style={styles.tab}>Reviews</Text>
</TouchableOpacity>

        <Text style={styles.tab}>More like this</Text>
      </View>
      <View style={styles.separator} />

      <View style={styles.infoSection}>
        <View style={styles.infoHeaderRow}>
          <Text style={styles.infoHeader}>Info</Text>
          <TouchableOpacity onPress={() => setModalVisible(true)}>
            <Text style={styles.badgeLink}>View All Badges</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.infoLabel}>Hours</Text>
        <Text style={styles.infoText}>{business.hours ?? 'Not available'}</Text>

        <Text style={[styles.infoLabel, { marginTop: 12 }]}>Call</Text>
        <View style={styles.callRow}>
          <Text style={styles.infoText}>{business.phone ?? 'N/A'}</Text>
          <Ionicons name="call-outline" size={20} color="#2ecc71" style={{ marginLeft: 10 }} />
        </View>
      </View>

      <View style={styles.mapWrapper}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: business.latitude ?? 0,
            longitude: business.longitude ?? 0,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          {business.latitude && business.longitude && (
            <Marker
              coordinate={{
                latitude: business.latitude,
                longitude: business.longitude,
              }}
              title={business.name}
              description={business.address ?? ''}
            />
          )}
        </MapView>

        <TouchableOpacity style={styles.mapButton} onPress={openInGoogleMaps}>
          <Text style={styles.mapButtonText}>Open in Google Maps</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View style={{ backgroundColor: '#fff', padding: 20, borderRadius: 10, width: '80%' }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>Badges Earned</Text>
            <Text>🌟 Top Seller</Text>
            <Text>✅ Verified Business</Text>
            <Text>💬 Excellent Reviews</Text>
            <Pressable onPress={() => setModalVisible(false)} style={{ marginTop: 20, alignSelf: 'flex-end' }}>
              <Text style={{ color: '#2ecc71', fontWeight: 'bold' }}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
// --- Stylesheet ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  notFound: { padding: 20, fontSize: 16, color: 'gray', textAlign: 'center' },
  heroWrapper: { position: 'relative', height: 200 },
  heroImage: { width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
  overlayContent: { position: 'absolute', bottom: 15, left: 15 },
  heroName: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  heroAddress: { color: '#eee', fontSize: 14, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ratingText: { color: '#fff', marginLeft: 6, fontSize: 14 },
  reviewCount: { color: '#ccc', marginLeft: 6, fontSize: 14 },
  tabRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 15 },
  tab: { fontSize: 14, color: '#555' },
  activeTab: { fontSize: 14, fontWeight: 'bold', color: '#007a33', borderBottomWidth: 3, borderColor: '#007a33', paddingBottom: 4 },
  separator: { borderBottomWidth: 1, borderColor: '#ccc', marginTop: 8 },
  infoSection: { padding: 15 },
  infoHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  infoHeader: { fontSize: 18, fontWeight: 'bold' },
  badgeLink: { fontSize: 13, color: '#008000' },
  infoLabel: { fontSize: 14, fontWeight: '600', marginBottom: 3 },
  infoText: { fontSize: 14, color: '#444' },
  callRow: { flexDirection: 'row', alignItems: 'center' },
  mapWrapper: { marginHorizontal: 15, marginTop: 10, borderRadius: 10, overflow: 'hidden', height: 180 },
  map: { flex: 1 },
  mapButton: { backgroundColor: '#2ecc71', paddingVertical: 10, alignItems: 'center' },
  mapButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});
