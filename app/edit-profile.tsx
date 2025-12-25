import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
  TextInput,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import LocationMapModal from "../components/LocationMapModal";

/* 🎨 Palette */
const COLOR_BG = "#DFECC6";
const COLOR_PRIMARY = "#8E9C78";
const COLOR_WHITE = "#FFFFFF";
const COLOR_BLACK = "#000000";
const COLOR_MUTED = "#929292";

/* ⚠️ Backend */
const API_BASE = "http://172.19.1.57:8080";

/* Dropdowns (tu peux compléter comme tu veux) */
const SECTEURS = ["", "Public", "Privé"];
const ORGANISMES = ["", "ONCF", "CDG", "LYDEC", "Ministère", "OCP", "ONEE", "RAM", "Autre"];
const PROVINCES = [
  "",
  "Casablanca",
  "Rabat",
  "Salé",
  "Marrakech",
  "Fès",
  "Tanger",
  "Agadir",
];

type Laureat = {
  id: number;
  nom?: string;
  prenom?: string;
  genre?: string;
  telephone?: string;
  email?: string;
  promotion?: string;
  filiere?: string;
  secteur?: string;
  organisme?: string;
  province?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
};

export default function EditProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // --- Champs (affichés)
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [genre, setGenre] = useState("");
  const [promotion, setPromotion] = useState("");
  const [filiere, setFiliere] = useState("");

  // --- Champs modifiables
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");

  const [secteur, setSecteur] = useState("");
  const [organisme, setOrganisme] = useState("");
  const [autreOrganisme, setAutreOrganisme] = useState("");
  const [province, setProvince] = useState("");

  const [description, setDescription] = useState("");

  // --- Localisation (modifiable via carte)
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [showMap, setShowMap] = useState(false);

  const initials = useMemo(() => {
    const a = (nom?.trim()?.[0] || "").toUpperCase();
    const b = (prenom?.trim()?.[0] || "").toUpperCase();
    return (a + b) || "LK";
  }, [nom, prenom]);

  /* Charger profil */
  useEffect(() => {
    const load = async () => {
      if (!id) {
        Alert.alert("Erreur", "ID manquant");
        router.back();
        return;
      }

      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/laureats/${id}`);
        if (!res.ok) throw new Error("Impossible de charger le profil");

        const data: Laureat = await res.json();

        // lecture seule (affiché)
        setNom(data.nom ?? "");
        setPrenom(data.prenom ?? "");
        setGenre(data.genre ?? "");
        setPromotion(data.promotion ?? "");
        setFiliere(data.filiere ?? "");

        // modifiable
        setTelephone(data.telephone ?? "");
        setEmail(data.email ?? "");

        setSecteur(data.secteur ?? "");
        setProvince(data.province ?? "");
        setLatitude(data.latitude ?? null);
        setLongitude(data.longitude ?? null);
        setDescription(data.description ?? "");

        // organisme: si c'est pas dans la liste => Autre
        const org = (data.organisme ?? "").trim();
        if (org && !ORGANISMES.includes(org)) {
          setOrganisme("Autre");
          setAutreOrganisme(org);
        } else {
          setOrganisme(org);
          setAutreOrganisme("");
        }
      } catch (e: any) {
        Alert.alert("Erreur", e?.message ?? "Erreur de chargement");
        router.back();
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  /* Enregistrer */
  const onSave = async () => {
    if (!id) return;

    // validations
    if (!email.trim()) {
      Alert.alert("Champs requis", "Email obligatoire.");
      return;
    }
    if (!secteur || !organisme || !province) {
      Alert.alert("Champs requis", "Veuillez choisir Secteur, Organisme et Province.");
      return;
    }
    if (organisme === "Autre" && !autreOrganisme.trim()) {
      Alert.alert("Champs requis", "Veuillez préciser le nom de l'organisme.");
      return;
    }
    if (latitude === null || longitude === null) {
      Alert.alert("Localisation requise", "Veuillez choisir la localisation sur la carte.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        // on laisse nom/prenom/genre/filiere/promotion affichés mais non modifiés ici
        telephone: telephone.trim(),
        email: email.trim(),
        secteur,
        organisme: organisme === "Autre" ? autreOrganisme.trim() : organisme,
        province,
        latitude,
        longitude,
        description: description.trim(),
      };

      const res = await fetch(`${API_BASE}/api/laureats/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text().catch(() => "");
        throw new Error(msg || "Échec de la modification");
      }

      Alert.alert("Succès ✅", "Profil modifié avec succès");
      router.replace(`/modal?id=${id}`);
    } catch (e: any) {
      Alert.alert("Erreur", e?.message ?? "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backIcon}>
          <Ionicons name="chevron-back" size={28} color={COLOR_BLACK} />
        </Pressable>
        <Text style={styles.headerTitle}>Éditer le profil</Text>
        <View style={{ width: 34 }} />
      </View>

      {loading ? (
        <View style={{ paddingTop: 40 }}>
          <ActivityIndicator />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {/* Avatar + Identité */}
          <View style={styles.topBlock}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.nameText}>{nom} {prenom}</Text>
            <Text style={styles.subText}>
              {filiere || "—"} | Promotion : {promotion || "—"}
            </Text>

            {/* Identité lecture seule */}
            <View style={styles.readOnlyRow}>
              <Ionicons name="person-outline" size={16} color={COLOR_PRIMARY} />
              <Text style={styles.readOnlyText}>Genre : {genre || "—"}</Text>
            </View>
          </View>

          {/* Formulaire */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Informations modifiables</Text>

            {/* Téléphone */}
            <Text style={styles.label}>Téléphone</Text>
            <TextInput
              style={styles.input}
              value={telephone}
              onChangeText={setTelephone}
              placeholder="Ex : 0612345678"
              placeholderTextColor={COLOR_MUTED}
              keyboardType="phone-pad"
            />

            {/* Email */}
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="exemple@domaine.com"
              placeholderTextColor={COLOR_MUTED}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            {/* Secteur */}
            <Text style={styles.label}>Secteur *</Text>
            <View style={styles.pickerBox}>
              <Picker selectedValue={secteur} onValueChange={(v) => setSecteur(String(v))}>
                {SECTEURS.map((s) => (
                  <Picker.Item key={s} label={s || "Choisir"} value={s} />
                ))}
              </Picker>
            </View>

            {/* Organisme */}
            <Text style={styles.label}>Organisme *</Text>
            <View style={styles.pickerBox}>
              <Picker selectedValue={organisme} onValueChange={(v) => setOrganisme(String(v))}>
                {ORGANISMES.map((o) => (
                  <Picker.Item key={o} label={o || "Choisir"} value={o} />
                ))}
              </Picker>
            </View>

            {organisme === "Autre" && (
              <>
                <Text style={styles.label}>Autre organisme *</Text>
                <TextInput
                  style={styles.input}
                  value={autreOrganisme}
                  onChangeText={setAutreOrganisme}
                  placeholder="Nom de l'organisme"
                  placeholderTextColor={COLOR_MUTED}
                />
              </>
            )}

            {/* Province */}
            <Text style={styles.label}>Province *</Text>
            <View style={styles.pickerBox}>
              <Picker selectedValue={province} onValueChange={(v) => setProvince(String(v))}>
                {PROVINCES.map((p) => (
                  <Picker.Item key={p} label={p || "Choisir"} value={p} />
                ))}
              </Picker>
            </View>

            {/* Localisation */}
            <Text style={styles.label}>Localisation (GPS) *</Text>

            <Pressable style={styles.mapBtn} onPress={() => setShowMap(true)}>
              <Ionicons name="map-outline" size={18} color={COLOR_WHITE} />
              <Text style={styles.mapText}>
                {latitude !== null ? "Modifier la localisation" : "Choisir la localisation"}
              </Text>
            </Pressable>

            {latitude !== null && longitude !== null && (
              <Text style={styles.coords}>
                Lat: {latitude.toFixed(6)} | Lng: {longitude.toFixed(6)}
              </Text>
            )}

            {/* Description */}
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Décrivez votre poste, activité, etc."
              placeholderTextColor={COLOR_MUTED}
              multiline
            />
          </View>

          {/* Valider */}
          <Pressable style={styles.saveBtn} onPress={onSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator color={COLOR_WHITE} />
            ) : (
              <Text style={styles.saveText}>Valider</Text>
            )}
          </Pressable>

          <Text style={styles.hint}>
            * Champs obligatoires. La localisation se choisit via la carte.
          </Text>
        </ScrollView>
      )}

      {/* Map modal */}
      <LocationMapModal
        visible={showMap}
        onClose={() => setShowMap(false)}
        onSelect={(coords: [number, number]) => {
          const [lat, lng] = coords;
          setLatitude(lat);
          setLongitude(lng);
          setShowMap(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLOR_BG },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 6,
    backgroundColor: COLOR_BG,
  },
  backIcon: { padding: 6 },
  headerTitle: { fontSize: 16, fontWeight: "900", color: COLOR_BLACK },

  container: { padding: 16, paddingBottom: 30 },

  topBlock: {
    alignItems: "center",
    marginBottom: 14,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLOR_PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: COLOR_WHITE,
  },
  avatarText: { color: COLOR_WHITE, fontWeight: "900", fontSize: 26 },
  nameText: { marginTop: 10, fontSize: 18, fontWeight: "900", color: COLOR_BLACK },
  subText: { marginTop: 4, fontSize: 12, color: COLOR_MUTED, textAlign: "center" },

  readOnlyRow: {
    marginTop: 8,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    backgroundColor: COLOR_WHITE,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(142,156,120,0.35)",
  },
  readOnlyText: { color: COLOR_BLACK, fontWeight: "700", fontSize: 12 },

  card: {
    backgroundColor: COLOR_WHITE,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(142,156,120,0.35)",
  },
  sectionTitle: {
    fontWeight: "900",
    color: COLOR_BLACK,
    marginBottom: 10,
    fontSize: 14,
  },
  label: { fontWeight: "700", marginTop: 12, marginBottom: 6, color: COLOR_BLACK },

  input: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    backgroundColor: COLOR_WHITE,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLOR_BLACK,
  },
  textArea: { height: 110, textAlignVertical: "top" },

  pickerBox: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: COLOR_WHITE,
  },

  mapBtn: {
    marginTop: 6,
    backgroundColor: COLOR_PRIMARY,
    borderRadius: 14,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  mapText: { color: COLOR_WHITE, fontWeight: "900" },

  coords: { marginTop: 8, fontSize: 12, color: COLOR_MUTED },

  saveBtn: {
    marginTop: 16,
    backgroundColor: COLOR_PRIMARY,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: "center",
  },
  saveText: { color: COLOR_WHITE, fontWeight: "900", fontSize: 14 },

  hint: { marginTop: 10, color: COLOR_MUTED, fontSize: 11, textAlign: "center" },
});
