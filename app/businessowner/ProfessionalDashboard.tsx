import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { BarChart, LineChart, PieChart } from "react-native-chart-kit";
import Svg, { Rect } from "react-native-svg";


const screenWidth = Dimensions.get("window").width;


export default function ProfessionalDashboard() {
  const [activeTab, setActiveTab] = useState("Views");
  const navigation = useNavigation();


  const genderData = [
    {
      name: "Male",
      population: 55,
      color: "#2e7d32",
      legendFontColor: "#333",
      legendFontSize: 12,
    },
    {
      name: "Female",
      population: 45,
      color: "#66bb6a",
      legendFontColor: "#333",
      legendFontSize: 12,
    },
  ];


  const locationData = [
    { country: "Nasugbu", value: 65 },
    { country: "Calatagan", value: 20 },
    { country: "Tuy", value: 10 },
    { country: "Others", value: 5 },
  ];


  const reviewSummary = {
    totalReviews: 120,
    avgRating: 4.2,
    distribution: [60, 30, 15, 10, 5], // 5★ to 1★
  };


  const productReviews = [
    {
      name: "Unli Wings",
      positive: 45,
      negative: 5,
      image: require("../../assets/images/unli.jpg"),
    },
    {
      name: "Bulalo",
      positive: 30,
      negative: 15,
      image: require("../../assets/images/bulalo.jpg"),
    },
  ];


  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <TouchableOpacity
          onPress={() => navigation.navigate("BusinessProfile" as never)}
        >
          <Ionicons name="arrow-back" size={24} color="#1b5e20" />
        </TouchableOpacity>
        <Text style={styles.header}>Insights</Text>
      </View>


      {/* Tabs */}
      <View style={styles.tabContainer}>
        {["Views", "Engagement", "Audience"].map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
          >
            <Text
              style={[styles.tabText, activeTab === tab && styles.activeTabText]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>


      {/* VIEWS */}
      {activeTab === "Views" && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>1,191 Views</Text>
          <Text style={styles.redText}>↓ 86% from previous 7 days</Text>


          <View style={styles.chartWrapper}>
            <LineChart
              data={{
                labels: [
                  "Sep 10",
                  "Sep 11",
                  "Sep 12",
                  "Sep 13",
                  "Sep 14",
                  "Sep 15",
                  "Sep 16",
                ],
                datasets: [{ data: [300, 280, 200, 120, 20, 60, 40] }],
              }}
              width={screenWidth - 32}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          </View>


          <Text style={styles.sectionHeader}>How People Engage</Text>
          <ProgressBar label="Multi Photo" value={70} color="#2e7d32" />
          <ProgressBar label="Other" value={30} color="#81c784" />
        </View>
      )}


      {/* ENGAGEMENT */}
      {activeTab === "Engagement" && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {reviewSummary.totalReviews} Reviews
          </Text>
          <Text style={styles.greenText}>
            Avg. Rating: ⭐ {reviewSummary.avgRating.toFixed(1)}
          </Text>


          <Text style={styles.sectionHeader}>Rating Breakdown</Text>
          {reviewSummary.distribution.map((count, i) => (
            <ProgressBar
              key={i}
              label={`${5 - i} ★`}
              value={(count / reviewSummary.totalReviews) * 100}
              color={i === 0 ? "#2e7d32" : "#81c784"}
            />
          ))}


          <Text style={styles.sectionHeader}>Feedbacks</Text>
          {productReviews.map((prod) => (
            <View key={prod.name} style={styles.productContainer}>
              <Image source={prod.image} style={styles.productImage} />
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{prod.name}</Text>
                <Text style={{ color: "green" }}>
                  👍 {prod.positive} Positive
                </Text>
                <Text style={{ color: "red" }}>
                  👎 {prod.negative} Negative
                </Text>
              </View>
            </View>
          ))}


          <Text style={styles.sectionHeader}>Audience Demographics</Text>
          <View style={styles.chartWrapper}>
            <BarChart
  data={{
    labels: ["18-24", "25-34", "35-44", "45-54", "55+"],
    datasets: [{ data: [40, 60, 30, 20, 10] }],
  }}
  width={screenWidth - 32}
  height={220}
  chartConfig={{
    backgroundColor: "#fff",
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(34, 139, 34, ${opacity})`,
    labelColor: () => "#333",
    barPercentage: 0.6,
  }}
  yAxisLabel=""   // ✅ add this
  yAxisSuffix="%" // ✅ keep your suffix
  style={styles.chart}
/>


          </View>
        </View>
      )}


      {/* AUDIENCE */}
      {activeTab === "Audience" && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>340 Total Followers</Text>
          <Text style={styles.greenText}>↑ 1% from previous 7 days</Text>


          <View style={styles.chartWrapper}>
            <LineChart
              data={{
                labels: [
                  "Sep 10",
                  "Sep 11",
                  "Sep 12",
                  "Sep 13",
                  "Sep 14",
                  "Sep 15",
                  "Sep 16",
                ],
                datasets: [{ data: [300, 305, 310, 320, 330, 335, 340] }],
              }}
              width={screenWidth - 32}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          </View>


          <Text style={styles.sectionHeader}>Age & Gender</Text>
          <ProgressBar label="18-24" value={52.9} color="#43a047" />
          <ProgressBar label="25-34" value={36.5} color="#66bb6a" />
          <ProgressBar label="35-44" value={7.1} color="#a5d6a7" />
          <ProgressBar label="Other" value={3.5} color="#c8e6c9" />


          <View style={styles.chartWrapper}>
            <PieChart
              data={genderData}
              width={screenWidth - 32}
              height={180}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
            />
          </View>


          <Text style={styles.sectionHeader}>Top Locations</Text>
          {locationData.map((loc) => (
            <ProgressBar
              key={loc.country}
              label={loc.country}
              value={loc.value}
              color="#388e3c"
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}


const chartConfig = {
  backgroundColor: "#e5f5e0",
  backgroundGradientFrom: "#e5f5e0",
  backgroundGradientTo: "#c7e9c0",
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(34, 139, 34, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(34, 34, 34, ${opacity})`,
};


function ProgressBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <View style={{ marginVertical: 6 }}>
      <Text style={{ fontSize: 14, fontWeight: "500", marginBottom: 4 }}>
        {label} – {value.toFixed(1)}%
      </Text>
      <View style={{ height: 10, backgroundColor: "#eee", borderRadius: 5 }}>
        <Svg height="10" width="100%">
          <Rect
            x="0"
            y="0"
            height="10"
            width={`${value}%`}
            fill={color}
            rx={5}
            ry={5}
          />
        </Svg>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5fdf5", padding: 16 },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1b5e20",
    marginLeft: 10,
  },
  tabContainer: { flexDirection: "row", marginBottom: 12 },
  tab: {
    flex: 1,
    padding: 10,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#ccc",
  },
  activeTab: { borderBottomColor: "#2e7d32" },
  tabText: { fontSize: 14, color: "#666" },
  activeTabText: { fontWeight: "bold", color: "#2e7d32" },
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#1b5e20",
  },
  redText: { color: "red", fontSize: 14 },
  greenText: { color: "green", fontSize: 14 },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
    color: "#1b5e20",
  },
  productContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 8,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 6,
    marginRight: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  chartWrapper: {
    alignItems: "center",
    marginVertical: 8,
  },
  chart: {
    borderRadius: 12,
  },
});
