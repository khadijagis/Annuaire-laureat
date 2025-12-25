import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

type PromotionSelectionProps = {
  selectedPromotion: string;
  setSelectedPromotion: (value: string) => void;
  onPromotionChange?: (value: string) => void;
};

const PromotionSelection: React.FC<PromotionSelectionProps> = ({
  selectedPromotion,
  setSelectedPromotion,
  onPromotionChange,
}) => {
  const [promotions, setPromotions] = useState<string[]>([]);

  useEffect(() => {
    // 🔹 Pour l'instant : liste en dur (front only)
    setPromotions([
      "2024",
      "2023",
      "2022",
      "2021",
      "2020",
      "2019",
      "2018",
      "2017",
      "2016",
      "2015",
      "2014",
      "2013",
      "2012",
      "2011",
      "2010",
    ]);

    // 🔹 Plus tard tu pourras remplacer par un fetch vers l’API
    // const fetchPromotions = async () => {
    //   const response = await fetch("https://ton-backend/api/promotions");
    //   const data = await response.json();
    //   const extracted = data.map((item: { annee: string }) => item.annee);
    //   setPromotions(extracted);
    // };
    // fetchPromotions();
  }, []);

  const handleChange = (value: string) => {
    setSelectedPromotion(value);
    if (onPromotionChange) {
      onPromotionChange(value);
    }
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        Promotion <Text style={styles.required}>*</Text>
      </Text>
      <View style={styles.selectContainer}>
        <Picker
          selectedValue={selectedPromotion || ""}
          onValueChange={handleChange}
          style={styles.select}
        >
          <Picker.Item
            label="Sélectionnez une promotion"
            value=""
            color="#929292"
          />

          {promotions.length > 0 ? (
            promotions.map((p) => (
              <Picker.Item key={p} label={p} value={p} />
            ))
          ) : (
            <Picker.Item
              label="Aucune promotion disponible"
              value=""
              color="#929292"
            />
          )}
        </Picker>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 8,
  },
  required: {
    color: "#D32F2F",
  },
  selectContainer: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  select: {
    color: "#000000",
  },
});

export default PromotionSelection;
