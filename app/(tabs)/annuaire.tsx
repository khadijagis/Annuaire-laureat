import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { getValidatedLaureats } from "../../services/laureats.api";
import FilterModal from "../../components/FilterModal";

// --- Palette (la même que Inscription)
const COLOR_BG = "#DFECC6";
const COLOR_PRIMARY = "#8E9C78";
const COLOR_MUTED = "#929292";
const COLOR_WHITE = "#FFFFFF";
const COLOR_BLACK = "#000000";

export default function AnnuaireScreen() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<any>({});
  const [filterVisible, setFilterVisible] = useState(false);

  const [typingTimer, setTypingTimer] = useState<any>(null);

  const [page, setPage] = useState(0);
  const size = 10;

  const [items, setItems] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // ✅ évite doubles appels dev
  const [didInit, setDidInit] = useState(false);

  const parseNomPrenom = (s: string) => {
    const parts = s.trim() ? s.trim().split(/\s+/) : [];
    return {
      nom: parts.length > 0 ? parts[0] : undefined,
      prenom: parts.length > 1 ? parts.slice(1).join(" ") : undefined,
    };
  };

  const load = async (p: number, f: any, s: string) => {
    try {
      setLoading(true);

      const { nom, prenom } = parseNomPrenom(s);

      // Payload propre
      const payload: any = { ...f, page: p, size };
      if (nom) payload.nom = nom;
      if (prenom) payload.prenom = prenom;

      const data: any = await getValidatedLaureats(payload);

      // Support 2 formats
      const content = Array.isArray(data) ? data : (data?.content ?? []);
      const tp = Array.isArray(data) ? 1 : (data?.totalPages ?? 1);

      setItems(content);
      setTotalPages(tp);
    } finally {
      setLoading(false);
    }
  };

  // 1er load
  useEffect(() => {
    if (didInit) return;
    setDidInit(true);
    load(0, filters, search);
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [didInit]);

  // ✅ filtres => reload
  useEffect(() => {
    if (!didInit) return;
    load(0, filters, search);
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // ✅ pagination
  useEffect(() => {
    if (!didInit) return;
    load(page, filters, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // ✅ recherche auto (taper → résultat)
  useEffect(() => {
    if (!didInit) return;

    if (typingTimer) clearTimeout(typingTimer);

    const t = setTimeout(() => {
      load(0, filters, search);
      setPage(0);
    }, 450);

    setTypingTimer(t);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const goDetails = (id: any) => router.push({ pathname: "/modal", params: { id: String(id) } });

  const goMap = (item: any) => {
    if (!item?.latitude || !item?.longitude) return;
    router.push({
  pathname: "/(tabs)/map",
  params: {
    lat: String(item.latitude),
    lon: String(item.longitude),
    label: `${item.nom} ${item.prenom}`,
    back: "/(tabs)/annuaire", // ✅ retour vers la liste
  },
});

  };

  const Header = () => (
    <View style={{ gap: 10, paddingBottom: 10 }}>
      <Text style={{ fontSize: 20, fontWeight: "800", color: COLOR_BLACK }}>
        Annuaire des lauréats
      </Text>

      {/* Recherche */}
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: COLOR_WHITE,
            borderWidth: 1,
            borderColor: "#D8D8D8",
            borderRadius: 14,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        >
          <Ionicons name="search" size={18} color={COLOR_MUTED} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Recherche : nom prénom"
            placeholderTextColor={COLOR_MUTED}
            style={{ flex: 1, marginLeft: 8, color: COLOR_BLACK }}
          />
          {search?.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={10}>
              <Ionicons name="close-circle" size={18} color={COLOR_MUTED} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Bouton Filtrer */}
      <Pressable
        onPress={() => setFilterVisible(true)}
        style={{
          backgroundColor: COLOR_WHITE,
          borderWidth: 1,
          borderColor: COLOR_PRIMARY,
          borderRadius: 14,
          paddingVertical: 12,
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <Ionicons name="funnel" size={16} color={COLOR_PRIMARY} />
        <Text style={{ color: COLOR_PRIMARY, fontWeight: "800" }}>Filtrer</Text>
      </Pressable>

      <FilterModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        initial={filters}
        onApply={(f: any) => setFilters(f)} // ✅ déclenche reload
        onReset={() => setFilters({})}      // ✅ retour liste initiale
      />

      {loading && (
        <View style={{ paddingVertical: 6 }}>
          <ActivityIndicator />
        </View>
      )}
    </View>
  );

  const Footer = () => (
    <View style={{ paddingVertical: 14 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
          backgroundColor: COLOR_WHITE,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: "#E3E3E3",
          paddingVertical: 10,
        }}
      >
        <Pressable
          disabled={page === 0}
          onPress={() => setPage((p) => Math.max(0, p - 1))}
          style={{
            paddingVertical: 8,
            paddingHorizontal: 14,
            borderRadius: 12,
            backgroundColor: page === 0 ? "#F1F1F1" : COLOR_WHITE,
            borderWidth: 1,
            borderColor: page === 0 ? "#E0E0E0" : COLOR_PRIMARY,
          }}
        >
          <Text style={{ color: page === 0 ? "#B5B5B5" : COLOR_PRIMARY, fontWeight: "800" }}>
            ◀ Prev
          </Text>
        </Pressable>

        <Text style={{ color: COLOR_BLACK, fontWeight: "800" }}>
          {page + 1} / {totalPages}
        </Text>

        <Pressable
          disabled={page + 1 >= totalPages}
          onPress={() => setPage((p) => p + 1)}
          style={{
            paddingVertical: 8,
            paddingHorizontal: 14,
            borderRadius: 12,
            backgroundColor: page + 1 >= totalPages ? "#F1F1F1" : COLOR_PRIMARY,
            borderWidth: 1,
            borderColor: page + 1 >= totalPages ? "#E0E0E0" : COLOR_PRIMARY,
          }}
        >
          <Text style={{ color: page + 1 >= totalPages ? "#B5B5B5" : COLOR_WHITE, fontWeight: "800" }}>
            Next ▶
          </Text>
        </Pressable>
      </View>
    </View>
  );

  const renderItem = ({ item }: any) => {
    const hasCoords = !!(item?.latitude && item?.longitude);

    return (
      <View
        style={{
          backgroundColor: COLOR_WHITE,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: COLOR_PRIMARY,
          padding: 14,
          marginBottom: 12,
          shadowColor: "#000",
          shadowOpacity: 0.06,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        }}
      >
        <Text style={{ fontWeight: "900", color: COLOR_BLACK, fontSize: 14 }}>
          {item.nom} {item.prenom}
        </Text>

        <Text style={{ color: COLOR_BLACK, marginTop: 4 }}>
          {item.promotion} • {item.filiere}
        </Text>

        <Text style={{ color: COLOR_MUTED, marginTop: 2 }}>
          {item.province} • {item.organisme}
        </Text>

        {/* Actions */}
        <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 12 }}>
          {/* Détails */}
          <Pressable
            onPress={() => goDetails(item.id)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingVertical: 9,
              paddingHorizontal: 12,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: COLOR_PRIMARY,
              backgroundColor: COLOR_WHITE,
            }}
          >
            <Ionicons name="information-circle-outline" size={16} color={COLOR_PRIMARY} />
            <Text style={{ color: COLOR_PRIMARY, fontWeight: "800" }}>Voir détails</Text>
          </Pressable>

          {/* Carte */}
          <Pressable
            onPress={() => goMap(item)}
            disabled={!hasCoords}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingVertical: 9,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: hasCoords ? COLOR_PRIMARY : "#CFCFCF",
            }}
          >
            <Ionicons name="location" size={16} color={COLOR_WHITE} />
            <Text style={{ color: COLOR_WHITE, fontWeight: "900" }}>Voir sur carte</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLOR_BG, paddingHorizontal: 14, paddingTop: 14 }}>
      <FlatList
        data={items}
        keyExtractor={(x) => String(x.id)}
        renderItem={renderItem}
        ListHeaderComponent={Header}
        ListFooterComponent={Footer}
        showsVerticalScrollIndicator={true} // ✅ barre de scroll à droite
        contentContainerStyle={{ paddingBottom: 16 }}
      />
    </View>
  );
}
