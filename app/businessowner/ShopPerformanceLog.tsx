import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BASE_URL } from '../utils/api';

interface Product {
  product_id: number;
  name: string;
  price: number | string;
  category: string;
  media: string[];
}

interface PerformanceEntry {
  id: string;
  date: string;
  product: string;
  price: number;
  quantity: number;
  earnings: number;
  visitors: number;
  notes?: string;
  createdAt: string;
}

export default function ShopPerformanceLog() {
  const [date, setDate] = useState<string>("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [price, setPrice] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [earnings, setEarnings] = useState<number>(0);
  const [visitors, setVisitors] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [entries, setEntries] = useState<PerformanceEntry[]>([]);

  // 🔹 Initialize date with today's date and load data
  useEffect(() => {
    const today = new Date();
    const formattedToday = today.toISOString().split("T")[0];
    setDate(formattedToday);
    loadEntries();
    fetchProducts();
  }, []);

  // 🔹 Update earnings automatically
  useEffect(() => {
    const numericPrice = Number(price) || 0;
    setEarnings(numericPrice * quantity);
  }, [price, quantity]);

  // 🔹 Fetch products
  const fetchProducts = async () => {
    try {
    const response = await fetch(`${BASE_URL}/get_products.php`);
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      console.error("Failed to load products:", err);
      Alert.alert("Error", "Cannot connect to server.");
    }
  };

  // 🔹 Load existing entries
  const loadEntries = async () => {
    try {
      const data = await AsyncStorage.getItem("shopPerformanceEntries");
      if (data) setEntries(JSON.parse(data));
    } catch (err) {
      console.error("Failed to load entries", err);
    }
  };

  // 🔹 Save updated entries
  const saveEntries = async (newEntries: PerformanceEntry[]) => {
    try {
      await AsyncStorage.setItem("shopPerformanceEntries", JSON.stringify(newEntries));
    } catch (err) {
      console.error("Failed to save entries", err);
    }
  };

  // 🔹 Add new entry
  const handleAddEntry = () => {
    if (!date || !selectedProduct) {
      Alert.alert("Missing fields", "Please select a date and product.");
      return;
    }

    const numericPrice = Number(price) || 0;

    const newEntry: PerformanceEntry = {
      id: Date.now().toString(),
      date,
      product: selectedProduct,
      price: numericPrice,
      quantity,
      earnings: numericPrice * quantity,
      visitors,
      notes,
      createdAt: new Date().toISOString(),
    };

    const updatedEntries = [newEntry, ...entries];
    setEntries(updatedEntries);
    saveEntries(updatedEntries);

    // Reset some fields but keep today's date
    setSelectedProduct("");
    setPrice(0);
    setQuantity(1);
    setVisitors(0);
    setNotes("");
  };

  // 🔹 Clear all entries
  const handleClearAll = () => {
    Alert.alert("Confirm", "Are you sure you want to clear all entries?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem("shopPerformanceEntries");
          setEntries([]);
        },
      },
    ]);
  };

  // 🔹 Render list item
  const renderItem = ({ item }: { item: PerformanceEntry }) => (
    <View style={styles.entry}>
      <Text style={styles.entryDate}>{item.date}</Text>
      <Text style={styles.entryText}>
        {item.product} × {item.quantity} = ₱{Number(item.earnings || 0).toFixed(2)}
      </Text>
      <Text style={styles.entryText}>Visitors: {item.visitors}</Text>
      {item.notes ? <Text style={styles.entryNotes}>Note: {item.notes}</Text> : null}
    </View>
  );

  // 🔹 Date picker handler
  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formatted = selectedDate.toISOString().split("T")[0];
      setDate(formatted);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>🧾 Shop Performance Log</Text>

      {/* Date Picker */}
      <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
        <Text style={{ color: "#333" }}>{date || "Select Date"}</Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={new Date(date || new Date())}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={onChangeDate}
        />
      )}

      {/* Product Picker */}
      <View style={styles.input}>
        <Picker
          selectedValue={selectedProduct}
          onValueChange={(value) => {
            setSelectedProduct(value);
            const prod = products.find((p) => p.name === value);
            if (prod) setPrice(Number(prod.price) || 0);
          }}
        >
          <Picker.Item label="Select Product" value="" />
          {products.map((p) => (
            <Picker.Item key={p.product_id} label={p.name} value={p.name} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Price: ₱{Number(price || 0).toFixed(2)}</Text>

      {/* Quantity Counter */}
      <View style={styles.row}>
        <Text style={styles.label}>Quantity:</Text>
        <TouchableOpacity
          style={[styles.counterButton, { backgroundColor: "#f44336" }]}
          onPress={() => setQuantity((prev) => Math.max(1, prev - 1))}
        >
          <Text style={styles.counterText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.count}>{quantity}</Text>
        <TouchableOpacity
          style={[styles.counterButton, { backgroundColor: "#4CAF50" }]}
          onPress={() => setQuantity((prev) => prev + 1)}
        >
          <Text style={styles.counterText}>+</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Total Earnings: ₱{Number(earnings || 0).toFixed(2)}</Text>

      {/* Visitors Counter */}
      <View style={styles.row}>
        <Text style={styles.label}>Visitors:</Text>
        <TouchableOpacity
          style={[styles.counterButton, { backgroundColor: "#f44336" }]}
          onPress={() => setVisitors((prev) => Math.max(0, prev - 1))}
        >
          <Text style={styles.counterText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.count}>{visitors}</Text>
        <TouchableOpacity
          style={[styles.counterButton, { backgroundColor: "#4CAF50" }]}
          onPress={() => setVisitors((prev) => prev + 1)}
        >
          <Text style={styles.counterText}>+</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
      />

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.addButton} onPress={handleAddEntry}>
          <Text style={styles.buttonText}>Add Entry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.clearButton} onPress={handleClearAll}>
          <Text style={styles.buttonText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: "#666" }}>No entries yet</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fafafa", padding: 16 },
  header: { fontSize: 22, fontWeight: "700", textAlign: "center", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  label: { fontSize: 16, fontWeight: "600", marginBottom: 6 },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  counterButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginHorizontal: 4,
  },
  counterText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  count: { fontSize: 18, fontWeight: "bold", color: "#333" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  addButton: {
    flex: 1,
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 10,
    marginRight: 5,
  },
  clearButton: {
    flex: 1,
    backgroundColor: "#f44336",
    padding: 10,
    borderRadius: 10,
    marginLeft: 5,
  },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "600" },
  entry: {
    backgroundColor: "#fff",
    padding: 12,
    marginVertical: 6,
    borderRadius: 10,
    borderColor: "#ddd",
    borderWidth: 1,
  },
  entryDate: { fontWeight: "700", fontSize: 16, color: "#333" },
  entryText: { fontSize: 15, color: "#555" },
  entryNotes: { fontSize: 14, fontStyle: "italic", color: "#777" },
});
