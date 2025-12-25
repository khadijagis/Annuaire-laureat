import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

type Filiere = {
  id: number;
  nom: string;
};

type FiliereSelectionProps = {
  selectedFiliere: Filiere | null;
  setSelectedFiliere: React.Dispatch<React.SetStateAction<Filiere | null>>;
  onFiliereChange?: (filiere: Filiere) => void;
};




const COLOR_BLACK = "#000000";
const COLOR_WHITE = "#FFFFFF";
const COLOR_BORDER = "#DDDDDD";
const COLOR_MUTED = "#929292";

const FiliereSelection: React.FC<FiliereSelectionProps> = ({
  selectedFiliere,
  setSelectedFiliere,
  onFiliereChange,
}) => {
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  

  useEffect(() => {
    const fetchFilieres = async () => {
      try {
        // 🔹 VERSION API (comme ton code Ionic) :
        // const response = await fetch("https://ton-backend/api/filieres");
        // const data = await response.json();
        // setFilieres(data);

        // 🔹 POUR L’INSTANT : liste en dur (front only)
        setFilieres([
          { id: 1, nom: "Génie Informatique (GIRM)" },
          { id: 2, nom: "Génie Électrique (G2E)" },
          { id: 3, nom: "Génie Mécanique" },
          { id: 4, nom: "Génie Civil" },
          { id: 5, nom: "Génie Industriel" },
          { id: 6, nom: "Topographie" },
          { id: 7, nom: "Géomatique (GTR)" },
          { id: 8, nom: "Autre" },
        ]);
      } catch (error) {
        console.error("Erreur lors de la récupération des filières :", error);
      }
    };

    fetchFilieres();
  }, []);

  const handleChange = (value: number | string) => {
    // value vient du Picker → c’est l'id de la filière
    const id = Number(value);
    const filiere = filieres.find((f) => f.id === id);
    if (filiere) {
      setSelectedFiliere(filiere);
      if (onFiliereChange) {
        onFiliereChange(filiere);
      }
    }
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        Filière <Text style={styles.required}>*</Text>
      </Text>
      <View style={styles.selectContainer}>
        <Picker
          selectedValue={selectedFiliere ? selectedFiliere.id : 0}
          onValueChange={handleChange}
          style={styles.select}
        >
          <Picker.Item
            label="Sélectionnez une filière"
            value={0}
            color={COLOR_MUTED}
          />
          {filieres.map((filiere) => (
            <Picker.Item
              key={filiere.id}
              label={filiere.nom}
              value={filiere.id}
            />
          ))}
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
    color: COLOR_BLACK,
    marginBottom: 8,
  },
  required: {
    color: "#D32F2F",
  },
  selectContainer: {
    borderWidth: 1,
    borderColor: COLOR_BORDER,
    borderRadius: 10,
    backgroundColor: COLOR_WHITE,
  },
  select: {
    color: COLOR_BLACK,
  },
});

export default FiliereSelection;
