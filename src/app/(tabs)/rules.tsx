import { router } from "expo-router";
import { FlatList, View } from "react-native";
import { AppRow, C, Empty, Pill, s } from "../../components/ui";
import { accessState, groupPermissions } from "../../lib/categories";
import { useStore } from "../../lib/store";

export default function Rules() {
  const { apps, rules } = useStore();
  const ruled = apps.filter((a) => rules[a.packageName]);

  return (
    <View style={s.screen}>
      <FlatList
        data={ruled}
        keyExtractor={(a) => a.packageName}
        contentContainerStyle={s.content}
        ListEmptyComponent={
          <Empty icon="lock-open" title="No rules yet" text="Open an app and switch on Block next to a permission." />
        }
        renderItem={({ item }) => {
          const groups = groupPermissions(item).filter((g) => rules[item.packageName]?.includes(g.category.id));
          const pending = groups.some((g) => accessState(g.permissions, true) === "pending");
          const enforced = groups.every((g) => accessState(g.permissions, true) === "enforced");
          return (
            <AppRow
              app={item}
              subtitle={groups.map((g) => g.category.label).join(", ")}
              onPress={() => router.push(`/app/${item.packageName}`)}
              right={
                pending ? <Pill label="Still on" color={C.amber} bg={C.amberSoft} />
                  : <Pill label={enforced ? "Locked" : "Off"} color={C.green} bg={C.greenSoft} />
              }
            />
          );
        }}
      />
    </View>
  );
}
