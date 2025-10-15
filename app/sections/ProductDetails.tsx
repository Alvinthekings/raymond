import { RouteProp, useRoute } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { RootStackParamList } from "../navigation/StackNavigator";
import { getProductDetails } from '../utils/api';

type ProductDetailsRouteProp = RouteProp<RootStackParamList, "ProductDetails">;

export default function ProductDetails() {
  const route = useRoute<ProductDetailsRouteProp>();
  const { product_id } = route.params;
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const result = await getProductDetails(product_id);
        if (result.success) {
          setProduct(result.product);
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [product_id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text>Product not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Product Images */}
      {product.media && product.media.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {product.media.map((img: string, index: number) => (
            <Image
              key={index}
              source={{ uri: img }}
              style={styles.image}
              resizeMode="cover"
            />
          ))}
        </ScrollView>
      ) : (
        <Image source={{ uri: product.image }} style={styles.image} />
      )}

      {/* Product Info */}
      <Text style={styles.title}>{product.name}</Text>
      <Text style={styles.price}>₱{product.price}</Text>
      <Text style={styles.category}>Category: {product.category}</Text>
      <Text style={styles.date}>Posted on: {product.created_at}</Text>

      {/* Reviews */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reviews</Text>
        <Text style={styles.reviews}>
          {product.reviews ? product.reviews : "No reviews yet."}
        </Text>
      </View>

      {/* Seller Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Seller Information</Text>
        <Text style={styles.seller}>{product.business_name}</Text>
        <Text style={styles.address}>{product.address}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  image: {
    width: 300,
    height: 250,
    borderRadius: 10,
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginVertical: 10,
  },
  price: {
    fontSize: 20,
    color: "#27ae60",
    fontWeight: "bold",
    marginBottom: 8,
  },
  category: {
    fontSize: 15,
    color: "#555",
    marginBottom: 4,
  },
  date: {
    fontSize: 13,
    color: "#888",
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },
  reviews: {
    fontSize: 15,
    color: "#333",
  },
  seller: {
    fontSize: 16,
    fontWeight: "600",
  },
  address: {
    fontSize: 15,
    color: "#555",
  },
});
