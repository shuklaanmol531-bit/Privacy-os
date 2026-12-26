import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import { AppRow, C, Empty, s } from "../../components/ui";
import { CATEGORIES, categoryOf } from "../../lib/categories";
import { useStore } from "../../lib/store";

export default function Apps() {
  const { apps, loading, refresh } = useStore();
  const { category } = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState("");
  const [showSystem, setShowSystem] = useState(false);
  const filter = CATEGORIES.find((c) => c.id === category);
  const q = query.trim().toLowerCase();

  const visible = apps.filter(
    (a) =>
      (showSystem || !a.isSystem) &&
      (!q || a.label.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q)) &&
      (!filter || a.permissions.some((p) => p.granted && categoryOf(p.name).id === filter.id))
  );

  return (
    <View style={s.screen}>
      <View style={st.bar}>
        <TextInput style={st.search} placeholder="Search apps" placeholderTextColor={C.muted} value={query} onChangeText={setQuery} />
        <View style={st.chips}>
          <Chip label={showSystem ? "Hide system apps" : "Show system apps"} onPress={() => setShowSystem(!showSystem)} />
          {filter && <Chip label={`${filter.label}  ✕`} active onPress={() => router.setParams({ category: "" })} />}
        </View>
      </View>
      <FlatList
        data={visible}
        keyExtractor={(a) => a.packageName}
        contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        renderItem={({ item }) => <AppRow app={item} onPress={() => router.push(`/app/${item.packageName}`)} />}
        ListEmptyComponent={
          loading ? undefined : <Empty icon="search" title="No apps found" text="Change the search or filter." />
        }
      />
    </View>
  );
}

function Chip({ label, onPress, active }: { label: string; onPress: () => void; active?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[st.chip, active && { backgroundColor: C.brand, borderColor: C.brand }]}>
      <Text style={{ fontSize: 13, fontWeight: "600", color: active ? "#FFF" : C.ink }}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  bar: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  search: { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, paddingVertical: 10, color: C.ink },
  chips: { flexDirection: "row", gap: 8 },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: C.card, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
});
