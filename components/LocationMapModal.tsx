import React, { useMemo } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
} from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";

interface LocationMapModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (coords: [number, number]) => void;
  initialCoordinates?: [number, number];
  zoomLevel?: number;
}

const LocationMapModal: React.FC<LocationMapModalProps> = ({
  visible,
  onClose,
  onSelect,
  initialCoordinates = [31.7917, -7.9926], // Maroc
  zoomLevel = 6,
}) => {
  const [initialLat, initialLng] = initialCoordinates;

  const html = useMemo(
    () => `
    <!DOCTYPE html>
    <html lang="fr">
      <head>
        <meta charset="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />
        <style>
          html, body {
            margin: 0;
            padding: 0;
            height: 100%;
            width: 100%;
          }
          #map {
            height: 100%;
            width: 100%;
          }
          .leaflet-control {
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          }
        </style>
      </head>
      <body>
        <div id="map"></div>

        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <script>
          (function() {
            // === MapContainer ===
            // Désactivation du zoom par défaut (zoomControl: false)
            const map = L.map('map', {
              zoomControl: false
            }).setView([${initialLat}, ${initialLng}], ${zoomLevel});

            // === FONDS DE CARTE ESRI ===

            // Imagerie (World Imagery = satellite)
            const imagery = L.tileLayer(
              'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
              {
                maxZoom: 19,
                attribution:
                  'Tiles © Esri — Sources: Esri, Earthstar Geographics, GeoEye, i-cubed, USDA, USGS, AEX, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              }
            );

            // Streets (World Street Map)
            const streets = L.tileLayer(
              'https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
              {
                maxZoom: 19,
                attribution:
                  'Tiles © Esri — Sources: Esri, DeLorme, NAVTEQ, TomTom, Intermap, USGS, and others'
              }
            );

            // Par défaut : imagerie (satellite)
            imagery.addTo(map);

            // Contrôle de choix du fond
            const baseMaps = {
              "Imagerie": imagery,
              "Streets": streets
            };

            L.control.layers(baseMaps, null, {
              position: 'topright',
              collapsed: false
            }).addTo(map);

            // === Marker initial ===
            let marker = L.marker([${initialLat}, ${initialLng}]).addTo(map);

            // Envoi des coords vers React Native
            function sendPositionToRN(lat, lng) {
              if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                window.ReactNativeWebView.postMessage(
                  JSON.stringify({
                    type: 'locationSelected',
                    lat: lat,
                    lng: lng
                  })
                );
              }
            }

            // === MapClickHandler ===
            map.on('click', function(e) {
              const latlng = e.latlng;
              marker.setLatLng(latlng);
              sendPositionToRN(latlng.lat, latlng.lng);
            });

            // === Contrôle géolocalisation (📍) ===
            const LocationControl = L.Control.extend({
              options: {
                
              },
              onAdd: function() {
                const div = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
                const button = L.DomUtil.create('a', '', div);
                button.innerHTML = '📍';
                button.title = 'Ma position';
                button.href = '#';
                button.style.display = 'flex';
                button.style.alignItems = 'center';
                button.style.justifyContent = 'center';
                button.style.width = '30px';
                button.style.height = '30px';
                button.style.fontSize = '16px';

                button.addEventListener('click', function(e) {
                  e.preventDefault();
                  map.locate({
                    setView: true,
                    maxZoom: 16,
                    enableHighAccuracy: true,
                  });
                });

                map.on('locationfound', function(ev) {
                  const latlng = ev.latlng;
                  marker.setLatLng(latlng);
                  sendPositionToRN(latlng.lat, latlng.lng);
                });

                map.on('locationerror', function() {
                  alert('Impossible de récupérer votre position');
                });

                return div;
              }
            });

            // === Contrôle Zoom (un seul maintenant, en haut à gauche) ===
            const zoomControl = L.control.zoom({
              position: 'topleft',
            });

            // === Contrôle Recherche OpenCage ===
            const SearchControl = L.Control.extend({
              options: {
                position: 'topright',
              },
              onAdd: function() {
                const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
                container.style.display = 'flex';
                container.style.gap = '5px';
                container.style.padding = '5px';
                container.style.background = 'white';
                container.style.borderRadius = '4px';

                const input = L.DomUtil.create('input', '', container);
                input.type = 'text';
                input.placeholder = 'Rechercher une adresse...';
                input.style.padding = '6px';
                input.style.width = '200px';
                input.style.border = '1px solid #ccc';
                input.style.borderRadius = '4px';

                const searchButton = L.DomUtil.create('button', '', container);
                searchButton.innerHTML = '🔍';
                searchButton.style.width = '30px';
                searchButton.style.height = '30px';
                searchButton.style.border = '1px solid #ccc';
                searchButton.style.borderRadius = '4px';
                searchButton.style.cursor = 'pointer';
                searchButton.style.display = 'flex';
                searchButton.style.alignItems = 'center';
                searchButton.style.justifyContent = 'center';

                async function performSearch() {
                  const query = input.value.trim();
                  if (!query) {
                    alert("Veuillez saisir une adresse.");
                    return;
                  }

                  try {
                    const url =
                      "https://api.opencagedata.com/geocode/v1/json" +
                      "?q=" + encodeURIComponent(query) +
                      "&key=9569d1e087ce4fc2bf53da9cf4a3b1d4" +
                      "&language=fr" +
                      "&countrycode=ma"+
                      "&limit=5";

                    const response = await fetch(url);
                    const data = await response.json();

                    if (!data.status || data.status.code !== 200) {
                      const code = data.status && data.status.code ? data.status.code : "?";
                      const msg =
                        data.status && data.status.message
                          ? data.status.message
                          : "Erreur inconnue";
                      alert("Erreur OpenCage (" + code + ") : " + msg);
                      return;
                    }

                    if (!data.results || data.results.length === 0) {
                      alert("Aucun résultat trouvé pour : " + query);
                      return;
                    }

                    const { lat, lng } = data.results[0].geometry;
                    const latlng = L.latLng(lat, lng);
                    map.setView(latlng, 16);
                    marker.setLatLng(latlng);
                    sendPositionToRN(lat, lng);
                  } catch (error) {
                    console.error("Erreur lors de la recherche:", error);
                    alert("Erreur réseau pendant la recherche.");
                  }
                }

                searchButton.addEventListener('click', function(e) {
                  e.preventDefault();
                  performSearch();
                });

                input.addEventListener('keypress', function(e) {
                  if (e.key === 'Enter') {
                    performSearch();
                  }
                });

                L.DomEvent.disableClickPropagation(container);
                L.DomEvent.disableScrollPropagation(container);

                return container;
              },
            });

            
            map.addControl(zoomControl);
            map.addControl(new SearchControl());
          })();
        </script>
      </body>
    </html>
  `,
    [initialLat, initialLng, zoomLevel]
  );

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "locationSelected") {
        const { lat, lng } = data;
        onSelect([lat, lng]);
      }
    } catch (e) {
      console.warn("Message WebView invalide", e);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      transparent
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Choisir une position</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeText}>Fermer</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mapContainer}>
            <WebView
              originWhitelist={["*"]}
              source={{ html }}
              style={{ flex: 1 }}
              onMessage={handleMessage}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default LocationMapModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "95%",
    height: "80%",
    backgroundColor: "white",
    borderRadius: 12,
    overflow: "hidden",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  closeText: {
    color: "#007BFF",
    fontWeight: "500",
  },
  mapContainer: {
    flex: 1,
  },
});
