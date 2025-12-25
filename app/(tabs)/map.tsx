import React, { useMemo, useRef } from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { WebView } from "react-native-webview";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

// Palette
const COLOR_BG = "#DFECC6";
const COLOR_PRIMARY = "#8E9C78";
const COLOR_WHITE = "#FFFFFF";
const COLOR_BLACK = "#000000";

export default function MapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const webRef = useRef<WebView>(null);

  const lat = params?.lat ? Number(params.lat) : 31.7917;
  const lon = params?.lon ? Number(params.lon) : -7.0926;
  const label = params?.label ? String(params.label) : "Position";
  const back = params?.back ? String(params.back) : null;

  const html = useMemo(() => {
    const safeLabel = label.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
html, body, #map { margin:0; padding:0; height:100%; width:100%; }
</style>
</head>
<body>
<div id="map"></div>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  // ✅ Zoom Maroc (vue globale)
  var map = L.map('map').setView([${lat}, ${lon}], 5);

  var imagery = L.tileLayer(
    'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 19 }
  );

  var streets = L.tileLayer(
    'https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 19 }
  );

  imagery.addTo(map);

  L.control.layers(
    { "Imagerie": imagery, "Streets": streets },
    null,
    { position:'topright', collapsed:true }
  ).addTo(map);

  var marker = L.marker([${lat}, ${lon}]).addTo(map);
  // ✅ Supprimer le popup
  // marker.bindPopup("${safeLabel}").openPopup();
</script>
</body>
</html>`;
  }, [lat, lon, label]);

  const onBack = () => {
    if (back) router.replace(back as any);
    else router.back();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {/* ✅ FLÈCHE SEULE */}
        <Pressable onPress={onBack} style={styles.arrow}>
          <Ionicons name="chevron-back" size={28} color={COLOR_BLACK} />
        </Pressable>

        <Text style={styles.title}>Carte</Text>
        <View style={{ width: 28 }} />
      </View>

      <WebView
        ref={webRef}
        originWhitelist={["*"]}
        source={{ html }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLOR_BG },

  header: {
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLOR_BG,
  },

  arrow: {
    padding: 4, // zone cliquable confortable
  },

  title: {
    fontWeight: "900",
    color: COLOR_BLACK,
    fontSize: 16,
  },

  webview: { flex: 1 },
});
