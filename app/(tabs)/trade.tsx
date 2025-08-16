import { useBitfinexTrade } from "@/hooks/useBitfinexTradeWebSocket";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { format } from "date-fns";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TradeScreen() {
  const { tradeData, isConnected } = useBitfinexTrade("tBTCUSD");
  // Process data
  const data = tradeData.map((item) => ({
    id: item[0],
    time: item[1],
    price: item[3],
    amount: item[2],
  }));

  const renderOrderListItem = (item: {
    id: number;
    time: number;
    price: number;
    amount: number;
  }) => {
    const { id, time, price, amount } = item;
    return (
      <View style={styles.orderListItem}>
        <View style={styles.orderIcon}>
          <MaterialIcons
            color={`${amount > 0 ? "#01a781" : "#e44b44"}`}
            size={24}
            name={`${amount > 0 ? "keyboard-arrow-up" : "keyboard-arrow-down"}`}
          />
        </View>
        <Text style={styles.orderListText}>{format(time, "HH:mm:ss")}</Text>
        <Text style={styles.orderListText}>{amount}</Text>
        <Text style={styles.orderListText}>{price}</Text>
        <View
          style={[
            styles.backgroundGraph,
            {
              width: "100%",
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.orderListTitle}>
        <View style={styles.orderIcon} />
        <Text style={styles.orderListTitleText}>TIME</Text>
        <Text style={styles.orderListTitleText}>AMOUNT</Text>
        <Text style={styles.orderListTitleText}>PRICE</Text>
      </View>
      <FlatList
        data={data}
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
    width: "35%",
    textAlign: "center",
    color: "#fff",
  },
  orderListTitleText: {
    width: "35%",
    textAlign: "center",
    color: "#9fa7ad",
  },
  backgroundGraph: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
  },
  orderIcon: {
    width: "5%",
    textAlign: "center",
  },
});
