<script setup>
import { computed, ref } from "vue";
import { LayoutGrid, List, Search } from "lucide-vue-next";
import { db } from "./api/client.js";
import { t } from "./i18n/index.js";
import PaperList from "./PaperList.vue";

const cards = ref(true);
const year = ref("");
const type = ref("");
const search = ref("");
const years = computed(() =>
  [...new Set(db.publications.map((p) => String(p.year)))].sort(
    (a, b) => b - a,
  ),
);
const results = computed(() => {
  const words = search.value.toLowerCase().trim().split(/\s+/);
  return db.publications
    .filter((p) => {
      if (type.value && p.type !== type.value) return false;
      if (year.value && String(p.year) !== year.value) return false;
      const text = [p.title, p.authors?.join(" "), p.venue, p.abstract, p.year]
        .join(" ")
        .toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort(
      (a, b) => b.year - a.year || (b.date || "").localeCompare(a.date || ""),
    );
});
function reset() {
  year.value = type.value = search.value = "";
}
</script>

<template>
  <div class="wrap catalog">
    <h1>{{ t("pubs.heading") }}</h1>
    <div class="switcher" role="group" aria-label="Publication layout">
      <button :aria-pressed="cards" @click="cards = true">
        <LayoutGrid :size="19" />{{ t("pubs.tab") }}
      </button>
      <button :aria-pressed="!cards" @click="cards = false">
        <List :size="21" />{{ t("pubs.list") }}
      </button>
    </div>
    <div class="filters">
      <label
        ><Search :size="20" /><input
          type="search"
          v-model="search"
          :aria-label="t('pubs.searchPlaceholder')"
          :placeholder="t('pubs.searchPlaceholder')"
      /></label>
      <select v-model="year" :aria-label="t('pubs.allYears')">
        <option value="">{{ t("pubs.allYears") }}</option>
        <option v-for="y in years" :key="y">{{ y }}</option>
      </select>
      <select v-model="type" :aria-label="t('pubs.allTypes')">
        <option value="">{{ t("pubs.allTypes") }}</option>
        <option value="Conference">{{ t("pubs.Conference") }}</option>
        <option value="Journal">{{ t("pubs.Journal") }}</option>
      </select>
    </div>
    <PaperList v-if="results.length" :papers="results" :cards="cards" />
    <div v-else class="empty">
      <p>{{ t("pubs.empty") }}</p>
      <button @click="reset">{{ t("pubs.clearFilters") }}</button>
    </div>
  </div>
</template>

<style scoped>
.catalog {
  padding-top: 70px;
  padding-bottom: 110px;
  color: #0c1e35;
}
h1 {
  font-size: 48px;
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -1px;
  text-align: center;
}
.switcher {
  display: flex;
  width: max-content;
  margin: 24px auto 32px;
  border-radius: 9px;
  background: #f1f4f8;
  padding: 4px;
}
.switcher button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 112px;
  padding: 9px 18px;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #465772;
  border-radius: 7px;
  transition: 0.18s;
}
.switcher button[aria-pressed="true"] {
  background: #f35a0b;
  color: white;
  box-shadow: 0 3px 8px #d1541325;
}
.filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 151px 174px;
  gap: 14px;
  margin: 0 0 34px;
}
label,
select {
  height: 47px;
  border-radius: 7px;
  border: 1px solid #dce3ed;
  display: flex;
  align-items: center;
  padding: 0 15px;
  gap: 10px;
  min-width: 0;
  color: #253e60;
  background: #fff;
  font: inherit;
  font-size: 17px;
}
label svg {
  color: #67798e;
  flex-shrink: 0;
}
input {
  width: 100%;
  min-width: 0;
  border: none;
  background: none;
  padding: 0;
  color: inherit;
  font: inherit;
  outline: 0;
}
label:focus-within,
select:focus {
  border-color: #1664f2;
  box-shadow: 0 0 0 3px #1664f219;
  outline: 0;
}
.empty {
  text-align: center;
  font-size: 19px;
  color: #4e627c;
  padding: 55px 0;
}
.empty button {
  margin-top: 9px;
  color: #1664f2;
}
@media (max-width: 680px) {
  .catalog {
    padding-top: 42px;
    padding-bottom: 60px;
  }
  h1 {
    font-size: 38px;
  }
  .filters {
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 26px;
  }
  label {
    grid-column: 1/-1;
  }
  select {
    width: 100%;
    padding: 0 9px;
  }
  .switcher {
    margin: 18px auto 23px;
  }
}
</style>
