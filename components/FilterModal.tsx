import React, { useMemo, useState } from "react";
import { Modal, View, Text, Pressable } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";

// Palette
const COLOR_BG = "#DFECC6";
const COLOR_PRIMARY = "#8E9C78";
const COLOR_MUTED = "#929292";
const COLOR_WHITE = "#FFFFFF";
const COLOR_BLACK = "#000000";

type Props = {
  visible: boolean;
  onClose: () => void;
  initial: any;
  onApply: (filters: any) => void;
  onReset: () => void;
};

export default function FilterModal({ visible, onClose, initial, onApply, onReset }: Props) {
  // ✅ Listes (tu peux les adapter à ton rapport si tu veux)
  const FILIERES = useMemo(
    () => ["Toutes les filières", "Génie Civil", "Topographie", "Génie Informatique (GIRM)", "Génie Industriel"],
    []
  );
  const PROMOTIONS = useMemo(() => ["Toutes les promotions", "2015", "2018", "2019", "2021", "2022", "2024"], []);
  const PROVINCES = useMemo(
    () => ["Toutes les provinces", "Casablanca", "Rabat", "Safi", "Marrakech", "Tanger", "Agadir"],
    []
  );
  const ORGANISMES = useMemo(
    () => ["Tous les organismes", "OCP", "ONEE", "ONCF", "Ministère de l'Intérieur", "LYDEC", "CDG", "RAM", "Autre"],
    []
  );
  const SECTEURS = useMemo(() => ["Tous les secteurs", "Public", "Privé"], []);

  const [filiere, setFiliere] = useState<string>(initial?.filiere ?? "");
  const [promotion, setPromotion] = useState<string>(initial?.promotion ?? "");
  const [province, setProvince] = useState<string>(initial?.province ?? "");
  const [organisme, setOrganisme] = useState<string>(initial?.organisme ?? "");
  const [secteur, setSecteur] = useState<string>(initial?.secteur ?? "");

  const cleanValue = (v: string, allLabel: string) => {
    if (!v) return "";
    if (v === allLabel) return "";
    return v;
  };

  const handleApply = () => {
    const f: any = {};
    const fv = cleanValue(filiere, "Toutes les filières");
    const pv = cleanValue(promotion, "Toutes les promotions");
    const prv = cleanValue(province, "Toutes les provinces");
    const ov = cleanValue(organisme, "Tous les organismes");
    const sv = cleanValue(secteur, "Tous les secteurs");

    if (fv) f.filiere = fv;
    if (pv) f.promotion = pv;
    if (prv) f.province = prv;
    if (ov) f.organisme = ov;
    if (sv) f.secteur = sv;

    onApply(f);
    onClose();
  };

  const handleReset = () => {
    setFiliere("");
    setPromotion("");
    setProvince("");
    setOrganisme("");
    setSecteur("");
    onReset();   // ✅ retour liste initiale
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.35)" }}>
        <View
          style={{
            backgroundColor: COLOR_BG,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: "#E2E2E2",
          }}
        >
          {/* Header */}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 16, fontWeight: "900", color: COLOR_BLACK }}>Filtrer les lauréats</Text>

            <Pressable
              onPress={onClose}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: COLOR_WHITE,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#E1E1E1",
              }}
            >
              <Ionicons name="close" size={18} color={COLOR_BLACK} />
            </Pressable>
          </View>

          {/* Champs */}
          <View style={{ marginTop: 14, gap: 12 }}>
            <Field label="Filière">
              <Picker selectedValue={filiere || "Toutes les filières"} onValueChange={setFiliere}>
                {FILIERES.map((x) => (
                  <Picker.Item key={x} label={x} value={x} />
                ))}
              </Picker>
            </Field>

            <Field label="Promotion">
              <Picker selectedValue={promotion || "Toutes les promotions"} onValueChange={setPromotion}>
                {PROMOTIONS.map((x) => (
                  <Picker.Item key={x} label={x} value={x} />
                ))}
              </Picker>
            </Field>

            <Field label="Province">
              <Picker selectedValue={province || "Toutes les provinces"} onValueChange={setProvince}>
                {PROVINCES.map((x) => (
                  <Picker.Item key={x} label={x} value={x} />
                ))}
              </Picker>
            </Field>

            <Field label="Organisme">
              <Picker selectedValue={organisme || "Tous les organismes"} onValueChange={setOrganisme}>
                {ORGANISMES.map((x) => (
                  <Picker.Item key={x} label={x} value={x} />
                ))}
              </Picker>
            </Field>

            <Field label="Secteur">
              <Picker selectedValue={secteur || "Tous les secteurs"} onValueChange={setSecteur}>
                {SECTEURS.map((x) => (
                  <Picker.Item key={x} label={x} value={x} />
                ))}
              </Picker>
            </Field>
          </View>

          {/* Actions */}
          <View style={{ flexDirection: "row", gap: 12, marginTop: 14 }}>
            <Pressable
              onPress={handleReset}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 14,
                backgroundColor: COLOR_WHITE,
                borderWidth: 1,
                borderColor: COLOR_PRIMARY,
                alignItems: "center",
              }}
            >
              <Text style={{ color: COLOR_PRIMARY, fontWeight: "900" }}>Réinitialiser</Text>
            </Pressable>

            <Pressable
              onPress={handleApply}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 14,
                backgroundColor: COLOR_PRIMARY,
                alignItems: "center",
              }}
            >
              <Text style={{ color: COLOR_WHITE, fontWeight: "900" }}>Appliquer</Text>
            </Pressable>
          </View>

          <Text style={{ marginTop: 8, color: COLOR_MUTED, fontSize: 11 }}>
            Astuce : “Réinitialiser” ramène la liste complète.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={{ fontSize: 12, fontWeight: "800", color: COLOR_BLACK, marginBottom: 6 }}>{label}</Text>
      <View
        style={{
          backgroundColor: COLOR_WHITE,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: "#E0E0E0",
          overflow: "hidden",
        }}
      >
        {children}
      </View>
    </View>
  );
}
