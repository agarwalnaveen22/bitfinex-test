import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  Precision,
  useBitfinexOrderBook,
} from "@/hooks/useBitfinexOrderBookWebSocket";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const [precision, setPrecision] = useState<number>(0);
  const { bookData, isConnected } = useBitfinexOrderBook(
    "tBTCUSD",
    `P${precision}` as Precision
  );

  // Process data
  const data = bookData.map((item) => ({
    price: item[0],
    amount: item[2],
  }));

  // Calculate cumulative amounts
  let cumulative = 0;
  const processedData = data.map((item) => {
    cumulative += item.amount;
    return { ...item, cumulative };
  });

  // Find maximum cumulative value
  const maxCumulative = Math.max(cumulative);

  const renderOrderListItem = (item: {
    price: number;
    amount: number;
    cumulative: number;
  }) => {
    const { price, amount, cumulative } = item;
    const percentageWidth = (cumulative / maxCumulative) * 100;
    return (
      <View style={styles.orderListItem}>
        <Text style={styles.orderListText}>{Math.abs(amount)}</Text>
        <Text style={styles.orderListText}>{price}</Text>
        <View
          style={[
            styles.backgroundGraph,
            {
              width: `${percentageWidth}%`,
              backgroundColor: `${
                amount < 0
                  ? "rgba(248, 113, 113, 0.3)"
                  : "rgba(74, 222, 128, 0.3)"
              }`,
            },
          ]}
        />
      </View>
    );
  };

  const updatePrecision = (action: "increase" | "decrease") => {
    setPrecision((prev) => {
      if (action === "increase") {
        return Math.min(prev + 1, 4); // Max precision is P4
      } else {
        return Math.max(prev - 1, 0); // Min precision is P0
      }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Order Book</Text>
        <TouchableOpacity onPress={() => updatePrecision("decrease")}>
          <Text style={styles.precision}>-</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => updatePrecision("increase")}>
          <Text style={styles.precision}>+</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.orderListTitle}>
        <Text style={styles.orderListTitleText}>AMOUNT</Text>
        <Text style={styles.orderListTitleText}>PRICE</Text>
      </View>
      <FlatList
        data={processedData}
        renderItem={({ item }) => renderOrderListItem(item)}
        keyExtractor={(_, index) => index.toString()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#13454c",
  },
  header: {
    flexDirection: "row",
    padding: 10,
  },
  headerText: {
    fontSize: 20,
    color: "#fff",
  },
  precision: {
    fontSize: 28,
    color: "#fff",
    marginLeft: 20,
  },
  orderListTitle: {
    flexDirection: "row",
    padding: 10,
  },
  orderListItem: {
    flexDirection: "row",
    padding: 4,
    backgroundColor: "#13454c",
  },
  orderListText: {
    width: "50%",
    textAlign: "center",
    color: "#fff",
  },
  orderListTitleText: {
    width: "50%",
    textAlign: "center",
    color: "#9fa7ad",
  },
  backgroundGraph: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
  },
});
