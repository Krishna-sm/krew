import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function StorybookUI() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Krew Mobile Storybook</Text>
      <Text style={styles.subtitle}>No stories yet. Ready for feature packaging.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F6F8F7",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: "#111827",
  },
  subtitle: {
    fontSize: 14,
    color: "#4B5563",
    marginTop: 8,
  },
});
