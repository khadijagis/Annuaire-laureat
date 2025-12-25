import React, { useState, useEffect } from "react";
import { Picker } from "@react-native-picker/picker";
import PromotionSelection from "./PromotionSelection";

import ProfileUploadNative from "./ProfileUpload";
import FiliereSelection from "./FiliereSelection";
import LocationMapModal from "../../components/LocationMapModal";




import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  Platform,
  KeyboardAvoidingView,
} from "react-native";

import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import * as Device from "expo-device"; // Pour récupérer l'IMEI/Device ID
import { Ionicons } from "@expo/vector-icons";

type Genre = "Homme" | "Femme" | "";
type Secteur = "Public" | "Privé" | "";

type Organisme =
  | ""
  | "OCP"
  | "ONEE"
  | "ONCF"
  | "Maroc Telecom"
  | "Bank of Africa"
  | "Attijariwafa Bank"
  | "BMCE Bank"
  | "Ministère de l'Equipement"
  | "Ministère de l'Intérieur"
  | "LYDEC"
  | "REDAL"
  | "AMENDIS"
  | "CDG"
  | "RAM"
  | "Autre";
type FiliereObj = {
  id: number;
  nom: string;
};


type Step = "PERSONNEL" | "PRO" | "CONTACT";

export default function InscriptionScreen() {
  const [step, setStep] = useState<Step>("PERSONNEL");

  // Champs
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [genre, setGenre] = useState<Genre>("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [promotion, setPromotion] = useState("");
  const [filiere, setFiliere] = useState<FiliereObj | null>(null);

  const [secteur, setSecteur] = useState<Secteur>("");
  const [organisme, setOrganisme] = useState<Organisme>("");
  const [autreOrganisme, setAutreOrganisme] = useState("");
  const [latitude, setLatitude] = useState<string>("");
  const [longitude, setLongitude] = useState<string>("");
  //const [province, setProvince] = useState<string>("");  // ➕

  const [description, setDescription] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const [deviceId, setDeviceId] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [locationValue, setLocationValue] = useState(""); // "lat,lng"






  const organismes: Organisme[] = [
    "Autre",
    "AMENDIS",
    "Attijariwafa Bank",
    "Bank of Africa",
    "BMCE Bank",
    "CDG",
    "LYDEC",
    "Maroc Telecom",
    "Ministère de l'Equipement",
    "Ministère de l'Intérieur",
    "OCP",
    "ONEE",
    "ONCF",
    "RAM",
    "REDAL",
  ];


  // Récupérer l'identifiant de l'appareil au chargement
  useEffect(() => {
    const getDeviceInfo = async () => {
      // Note: Sur iOS et Android récent, impossible d'obtenir l'IMEI pour des raisons de confidentialité
      // On utilise plutôt un identifiant unique de l'appareil
      const id = Device.osBuildId || Device.modelId || "unknown";
      setDeviceId(id);
    };
    getDeviceInfo();
  }, []);

  // --------- FONCTIONS ---------

  const handleGetLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission refusée",
          "Impossible de récupérer votre position sans autorisation."
        );
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLatitude(loc.coords.latitude.toFixed(6));
      setLongitude(loc.coords.longitude.toFixed(6));
      Alert.alert("Localisation récupérée ✅");

      // ❌ NE PAS remplir province ici : 
      // elle sera calculée par le backend avec PostGIS
      // setProvince("");
    } catch (error) {
      console.error(error);
      Alert.alert(
        "Erreur",
        "Une erreur est survenue lors de la récupération de la localisation."
      );
    }
  };


  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission refusée",
        "L'accès à la galerie est nécessaire pour ajouter une photo."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const validateForm = () => {
    if (!nom.trim()) return "Le nom est obligatoire.";
    if (!prenom.trim()) return "Le prénom est obligatoire.";
    if (!genre) return "Le genre est obligatoire.";
    if (!email.trim()) return "L'email est obligatoire.";
    if (!promotion) return "La promotion est obligatoire.";
    if (!filiere) return "La filière est obligatoire.";
    if (!organisme) return "L'organisme est obligatoire.";
    if (organisme === "Autre" && !autreOrganisme.trim())
      return "Veuillez préciser le nom de l'organisme.";
    if (!latitude.trim() || !longitude.trim())
      return "La localisation (Lat/Lon) est obligatoire.";
    // ❌ plus de test sur province ici
    return null;
  };

  const handleSubmit = async () => {
    const errorMessage = validateForm();
    if (errorMessage) {
      Alert.alert("Formulaire incomplet", errorMessage);
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        nom,
        prenom,
        genre,
        telephone,
        email,
        promotion,
        filiere: filiere ? filiere.nom : "",
        filiereId: filiere ? filiere.id : null,
        secteur,
        organisme: organisme === "Autre" ? autreOrganisme : organisme,
        autreOrganisme: organisme === "Autre" ? autreOrganisme : null,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        // ❌ on n'envoie plus province, elle sera calculée côté backend
        description,
        photoUri: null,

        deviceId,
        dateInscription: new Date().toISOString(),
      };


      console.log("Payload envoyé:", payload);

      const response = await fetch("http://172.36.2.118:8082/api/laureats", {

        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const motif = data?.motifRejet || "Erreur lors de l'inscription.";
        Alert.alert("Inscription refusée", motif);
      } else {
        const data = await response.json(); // 👈 on lit la réponse JSON
        // ✅ ÉTAPE 5 — Upload de la photo APRÈS inscription
        if (photoUri) {
          const form = new FormData();

          form.append("file", {
            uri: photoUri,
            name: "photo.jpg",
            type: "image/jpeg",
          } as any);

          await fetch(`http://172.19.1.57:8081/api/laureats/${data.id}/photo`, {
            method: "POST",
            body: form,
            headers: {
              "Content-Type": "multipart/form-data",
            },
          });
        }
        Alert.alert(
          "Succès ✅",
          "Votre inscription a été envoyée avec succès."
        );

        resetForm();


        // 🔁 Ici, le backend renvoie le lauréat avec province calculée par PostGIS
        //if (data.province) {
        //setProvince(data.province); // on met la vraie province dans le champ visible
        //}

        Alert.alert(
          "Succès ✅",
          `Votre inscription a été envoyée avec succès.\nProvince détectée : ${data.province || "non déterminée"}`
        );

        // Si tu veux effacer le formulaire ensuite :
        resetForm();
      }

    } catch (error) {
      console.error(error);
      Alert.alert(
        "Erreur réseau",
        "Impossible de se connecter au serveur. Veuillez réessayer."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setNom("");
    setPrenom("");
    setGenre("");
    setTelephone("");
    setEmail("");
    setPromotion("");
    setFiliere(null);

    setSecteur("");
    setOrganisme("");
    setAutreOrganisme("");
    setLatitude("");
    setLongitude("");
    //setProvince("");
    setDescription("");
    setPhotoUri(null);
    setStep("PERSONNEL");
  };

  const goNext = () => {
    if (step === "PERSONNEL") {
      // Validation minimale avant de passer à l'étape suivante
      if (!nom.trim() || !prenom.trim() || !genre) {
        Alert.alert("Attention", "Veuillez remplir les informations personnelles obligatoires.");
        return;
      }
      setStep("PRO");
    } else if (step === "PRO") {
      if (!promotion || !filiere || !organisme) {
        Alert.alert("Attention", "Veuillez remplir les informations professionnelles obligatoires.");
        return;
      }
      setStep("CONTACT");
    }
  };

  const goBack = () => {
    if (step === "CONTACT") setStep("PRO");
    else if (step === "PRO") setStep("PERSONNEL");
  };

  // --------- RENDU ---------

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* AVATAR EN HAUT */}
        <ProfileUploadNative
          currentImage={photoUri || undefined}
          onImageUpdate={(uri) => setPhotoUri(uri)}
          onError={(err) => console.log("Erreur image :", err)}
        />


        <Text style={styles.title}>Inscription Lauréat</Text>
        <Text style={styles.subtitle}>
          Remplissez votre fiche pour rejoindre l'annuaire des lauréats.
        </Text>

        {/* INDICATEUR DE SECTIONS */}
        <View style={styles.stepHeader}>
          <StepButton
            label="Personnel"
            active={step === "PERSONNEL"}
            onPress={() => setStep("PERSONNEL")}
          />
          <StepButton
            label="Professionnel"
            active={step === "PRO"}
            onPress={() => setStep("PRO")}
          />
          <StepButton
            label="Contact"
            active={step === "CONTACT"}
            onPress={() => setStep("CONTACT")}
          />
        </View>

        {/* ----------- INFOS PERSONNELLES ----------- */}
        {step === "PERSONNEL" && (
          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>
                Nom <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={nom}
                onChangeText={setNom}
                placeholder="Votre nom"
                placeholderTextColor={COLOR_MUTED}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Prénom <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={prenom}
                onChangeText={setPrenom}
                placeholder="Votre prénom"
                placeholderTextColor={COLOR_MUTED}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Genre <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.chipGroup}>
                <TouchableOpacity
                  style={[styles.chip, genre === "Homme" && styles.chipSelected]}
                  onPress={() => setGenre("Homme")}
                >
                  <Text
                    style={[
                      styles.chipText,
                      genre === "Homme" && styles.chipTextSelected,
                    ]}
                  >
                    Homme
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.chip, genre === "Femme" && styles.chipSelected]}
                  onPress={() => setGenre("Femme")}
                >
                  <Text
                    style={[
                      styles.chipText,
                      genre === "Femme" && styles.chipTextSelected,
                    ]}
                  >
                    Femme
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* ----------- INFOS PROFESSIONNELLES ----------- */}

        {step === "PRO" && (
          <View style={styles.card}>
            {/* PROMOTION */}
            <PromotionSelection
              selectedPromotion={promotion}
              setSelectedPromotion={setPromotion}
            />


            {/* FILIERE */}
            <FiliereSelection
              selectedFiliere={filiere}
              setSelectedFiliere={setFiliere}
            />


            {/* SECTEUR */}
            <View style={styles.field}>
              <Text style={styles.label}>Secteur d'activité</Text>
              <View style={styles.selectContainer}>
                <Picker
                  selectedValue={secteur}
                  onValueChange={(value) => setSecteur(value as Secteur)}
                  style={styles.select}
                >
                  <Picker.Item
                    label="Sélectionnez un secteur"
                    value=""
                  />
                  <Picker.Item label="Public" value="Public" />
                  <Picker.Item label="Privé" value="Privé" />
                </Picker>
              </View>
            </View>

            {/* ORGANISME */}
            <View style={styles.field}>
              <Text style={styles.label}>
                Organisme / Entreprise <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.selectContainer}>
                <Picker
                  selectedValue={organisme}
                  onValueChange={(value) => setOrganisme(value as Organisme)}
                  style={styles.select}
                >
                  <Picker.Item
                    label="Sélectionnez un organisme"
                    value=""
                  />
                  {organismes.map((o) => (
                    <Picker.Item key={o} label={o} value={o} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* AUTRE ORGANISME */}
            {organisme === "Autre" && (
              <View style={styles.field}>
                <Text style={styles.label}>
                  Précisez l'organisme <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  value={autreOrganisme}
                  onChangeText={setAutreOrganisme}
                  placeholder="Nom de l'organisme"
                  placeholderTextColor={COLOR_MUTED}
                />
              </View>
            )}

            {/* DESCRIPTION */}
            <View style={styles.field}>
              <Text style={styles.label}>Description (optionnel)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Parlez brièvement de votre activité, poste, projets..."
                placeholderTextColor={COLOR_MUTED}
                multiline
                numberOfLines={4}
              />
            </View>
          </View>
        )}


        {/* ----------- CONTACT & LOCALISATION ----------- */}
        {step === "CONTACT" && (
          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>Téléphone (optionnel)</Text>
              <TextInput
                style={styles.input}
                value={telephone}
                onChangeText={setTelephone}
                placeholder="Ex : 0612345678"
                placeholderTextColor={COLOR_MUTED}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Email <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="exemple@domaine.com"
                placeholderTextColor={COLOR_MUTED}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Localisation du lieu de travail{" "}
                <Text style={styles.required}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.locationButton}
                onPress={handleGetLocation}
              >
                <Ionicons name="location" size={20} color={COLOR_WHITE} />
                <Text style={styles.locationButtonText}>
                  {latitude && longitude
                    ? "Position capturée ✓"
                    : "Capturer ma position actuelle"}
                </Text>
              </TouchableOpacity>

              {/* 2️⃣ Bouton : choisir sur la carte */}
              <TouchableOpacity
                style={[styles.locationButton, { backgroundColor: "#ffffff", borderWidth: 1, borderColor: COLOR_PRIMARY }]}
                onPress={() => setShowMapModal(true)}
              >
                <Ionicons name="map" size={20} color={COLOR_PRIMARY} />
                <Text style={[styles.locationButtonText, { color: COLOR_PRIMARY }]}>
                  Choisir sur la carte
                </Text>
              </TouchableOpacity>
              <LocationMapModal
                visible={showMapModal}
                onClose={() => setShowMapModal(false)}
                onSelect={([lat, lng]) => {
                  setLatitude(lat.toFixed(6));
                  setLongitude(lng.toFixed(6));
                  Alert.alert(
                    "Position choisie",
                    `Lat: ${lat.toFixed(6)}\nLon: ${lng.toFixed(6)}`
                  );
                  setShowMapModal(false);
                  // ❌ ne pas mettre setProvince ici
                }}
              />




              {latitude && longitude && (
                <View style={styles.coordsDisplay}>
                  <View style={styles.coordRow}>
                    <Text style={styles.coordLabel}>Latitude:</Text>
                    <Text style={styles.coordValue}>{latitude}</Text>
                  </View>
                  <View style={styles.coordRow}>
                    <Text style={styles.coordLabel}>Longitude:</Text>
                    <Text style={styles.coordValue}>{longitude}</Text>
                  </View>
                </View>
              )}

              <Text style={styles.helperText}>
                📍 La province sera calculée automatiquement à partir de vos
                coordonnées GPS.
              </Text>
            </View>

            <Text style={styles.helperText}>
              📍 La province sera calculée automatiquement à partir de vos coordonnées GPS.
            </Text>

          </View>
        )}

        <Text style={styles.note}>
          * Les champs marqués d'un astérisque sont obligatoires.
        </Text>


        {/* Boutons navigation */}
        <View style={styles.footerButtons}>
          {step !== "PERSONNEL" && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={goBack}
              disabled={isSubmitting}
            >
              <Ionicons name="arrow-back" size={16} color={COLOR_PRIMARY} />
              <Text style={styles.cancelButtonText}>Retour</Text>
            </TouchableOpacity>
          )}

          {step !== "CONTACT" && (
            <TouchableOpacity
              style={styles.nextButton}
              onPress={goNext}
              disabled={isSubmitting}
            >
              <Text style={styles.nextButtonText}>Suivant</Text>
              <Ionicons name="arrow-forward" size={16} color={COLOR_WHITE} />
            </TouchableOpacity>
          )}

          {step === "CONTACT" && (
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              <Ionicons
                name={isSubmitting ? "hourglass" : "checkmark-circle"}
                size={18}
                color={COLOR_WHITE}
              />
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Envoi en cours..." : "Envoyer ma fiche"}
              </Text>
            </TouchableOpacity>


          )}

        </View>
      </ScrollView>


    </KeyboardAvoidingView>
  );
}

// --- Bouton des sections
type StepButtonProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

const StepButton: React.FC<StepButtonProps> = ({ label, active, onPress }) => (
  <TouchableOpacity
    style={[styles.stepButton, active && styles.stepButtonActive]}
    onPress={onPress}
  >
    <Text style={[styles.stepButtonText, active && styles.stepButtonTextActive]}>
      {label}
    </Text>
  </TouchableOpacity>
);

// --- Palette
const COLOR_BG = "#DFECC6";
const COLOR_PRIMARY = "#8E9C78";
const COLOR_MUTED = "#929292";
const COLOR_WHITE = "#FFFFFF";
const COLOR_BLACK = "#000000";

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLOR_BG,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },

  /* Avatar */
  avatarContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 16,
  },
  avatarWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    position: "relative",
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    backgroundColor: COLOR_WHITE,
    borderWidth: 2,
    borderColor: COLOR_PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    borderWidth: 2,
    borderColor: COLOR_PRIMARY,
  },
  avatarEditBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLOR_PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: COLOR_BG,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: COLOR_BLACK,
    marginBottom: 4,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    color: COLOR_MUTED,
    marginBottom: 20,
    textAlign: "center",
    paddingHorizontal: 20,
  },

  stepHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 6,
  },
  stepButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLOR_PRIMARY,
    backgroundColor: COLOR_WHITE,
  },
  stepButtonActive: {
    backgroundColor: COLOR_PRIMARY,
  },
  stepButtonText: {
    fontSize: 11,
    textAlign: "center",
    color: COLOR_PRIMARY,
    fontWeight: "600",
  },
  stepButtonTextActive: {
    color: COLOR_WHITE,
  },

  card: {
    backgroundColor: COLOR_WHITE,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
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
  input: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: COLOR_WHITE,
    color: COLOR_BLACK,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
    paddingTop: 10,
  },
  chipGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: COLOR_PRIMARY,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: COLOR_WHITE,
  },
  chipSelected: {
    backgroundColor: COLOR_PRIMARY,
  },
  chipText: {
    fontSize: 13,
    color: COLOR_PRIMARY,
    fontWeight: "500",
  },
  chipTextSelected: {
    color: COLOR_WHITE,
  },

  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLOR_PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
  },
  locationButtonText: {
    color: COLOR_WHITE,
    fontSize: 14,
    fontWeight: "600",
  },
  coordsDisplay: {
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  coordRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  coordLabel: {
    fontSize: 13,
    color: COLOR_MUTED,
    fontWeight: "500",
  },
  coordValue: {
    fontSize: 13,
    color: COLOR_BLACK,
    fontWeight: "600",
  },
  helperText: {
    fontSize: 11,
    color: COLOR_MUTED,
    fontStyle: "italic",
  },
  note: {
    fontSize: 11,
    color: COLOR_MUTED,
    marginTop: 8,
    marginBottom: 16,
    textAlign: "center",
  },

  footerButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLOR_PRIMARY,
    backgroundColor: COLOR_WHITE,
    gap: 6,
  },
  cancelButtonText: {
    color: COLOR_PRIMARY,
    fontSize: 14,
    fontWeight: "600",
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    backgroundColor: COLOR_PRIMARY,
    gap: 6,
  },
  nextButtonText: {
    color: COLOR_WHITE,
    fontSize: 14,
    fontWeight: "600",
  },
  submitButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    backgroundColor: COLOR_PRIMARY,
    gap: 8,
  },
  submitButtonText: {
    color: COLOR_WHITE,
    fontSize: 14,
    fontWeight: "600",
  },
  selectContainer: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 10,
    backgroundColor: COLOR_WHITE,
  },
  select: {
    color: COLOR_BLACK,
  },

});