import React from "react";
import { View, Text, StyleSheet, ScrollView, Image } from "react-native";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      {/* NAVBAR HAUT (sans menu) */}
      <View style={styles.navbar}>
        <Text style={styles.navbarTitle}>Career Tracker EHTP</Text>

        {/* ✅ on garde juste un espace à droite pour l'alignement */}
        <View style={{ width: 32 }} />
      </View>

      {/* CONTENU */}
      <ScrollView contentContainerStyle={styles.container}>
        {/* SLOGAN */}
        <View style={styles.titleBlock}>
          <Text style={styles.mainTitle}>
            Connecter les lauréats d’hier,{"\n"}d’aujourd’hui et de demain.
          </Text>
        </View>

        {/* IMAGE / ILLUSTRATION */}
        <View style={styles.imageCard}>
          <Image
            source={require("../../assets/images/logo-ehtp01.png")}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </View>

        {/* PHRASE */}
        <Text style={styles.caption}>
          L’annuaire officiel des lauréats de l’École Hassania.
        </Text>

        {/* COORDONNÉES */}
        <View style={styles.footerInfo}>
          <Text style={styles.footerTitle}>
            École Hassania des Travaux Publics
          </Text>
          <Text style={styles.footerText}>
            KM 7 Route d’El Jadida{"\n"}
            Casablanca BP 8108 Maroc{"\n"}
            +212 520 42 05 12{"\n"}
            contact@ehtp.ac.ma
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* NAVBAR */
  navbar: {
    height: 70,
    backgroundColor: "#111111",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2F3E1F",
    zIndex: 30,
  },
  navbarTitle: {
    color: "#DFECC6",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  /* CONTENU */
  container: {
    paddingHorizontal: 20,
    paddingTop: 26,

    // ✅ laisse de l'espace pour la barre Tabs (blanche)
    paddingBottom: 110,
  },

  titleBlock: {
    marginBottom: 24,
    alignItems: "center",
  },
  mainTitle: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
  },

  imageCard: {
    backgroundColor: "#DFECC6",
    borderRadius: 24,
    padding: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 2,
  },
  heroImage: {
    width: "100%",
    height: 190,
    borderRadius: 18,
  },

  caption: {
    fontSize: 12,
    color: "#555555",
    textAlign: "center",
    marginBottom: 24,
  },

  footerInfo: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 0.7,
    borderTopColor: "#A4B894",
  },
  footerTitle: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    color: "#2F3E1F",
    marginBottom: 4,
  },
  footerText: {
    fontSize: 11,
    color: "#55624A",
    textAlign: "center",
    lineHeight: 16,
  },
});
