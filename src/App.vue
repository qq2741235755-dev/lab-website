<script setup>
import { computed, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { ChevronRight } from "lucide-vue-next";
import { db, asset } from "./api/client.js";
import { t, pick, isZh } from "./i18n/index.js";
import SiteHeader from "./SiteHeader.vue";
const links = computed(() => ({
  "/": t("nav.Home"),
  "/people": t("nav.People"),
  "/publications": t("nav.Publication"),
  "/plog": t("nav.Plog"),
  "/contact-us": t("nav.Contact"),
  "/admin": t("nav.Admin"),
}));
const route = useRoute();
const personal = computed(() =>
  ["PersonalPage", "Profile"].includes(route.name),
);
const currentPageLabel = computed(() => {
  const key = personal.value ? "PersonalPage" : String(route.name || "Home");
  return t("nav." + key);
});
const primaryLabName = computed(() => pick(db.site, "name", "cnName"));
const secondaryLabName = computed(() =>
  isZh.value ? db.site.name : db.site.cnName,
);
watchEffect(() => {
  const siteTitle = isZh.value
    ? db.site.cnName || db.site.shortName
    : db.site.shortName;
  document.title = currentPageLabel.value + " | " + siteTitle;
});
</script>
<template>
  <SiteHeader :links="links" :personal="personal" />
  <div class="banner" v-if="!['Admin', 'Home'].includes(route.name)">
    <img :src="asset(db.site.banner || db.site.slides[0])" alt="" />
    <div class="wrap crumb">
      <RouterLink :to="personal ? '/people' : '/'">{{
        personal ? t("nav.People") : t("nav.Home")
      }}</RouterLink
      ><ChevronRight :size="18" :stroke-width="3" />{{ currentPageLabel }}
    </div>
  </div>
  <main><RouterView /></main>
  <footer v-if="route.name !== 'Admin'">
    <div class="wrap footer-columns">
      <section>
        <h2><RouterLink to="/contact-us">{{ t("footer.contactUs") }}</RouterLink></h2>
        <p><a :href="'mailto:' + db.site.email">{{ db.site.email }}</a></p>
        <p v-if="db.site.phone"><a :href="'tel:' + db.site.phone">{{ db.site.phone }}</a></p>
      </section>
      <section>
        <h2>{{ t("footer.ourAddress") }}</h2>
        <strong>{{ primaryLabName }}</strong>
        <p v-if="secondaryLabName && secondaryLabName !== primaryLabName">{{ secondaryLabName }}</p>
        <p v-if="pick(db.site, 'institution', 'cnInstitution')">
          {{ pick(db.site, "institution", "cnInstitution") }}
        </p>
        <address v-if="pick(db.site, 'address', 'cnAddress')">
          {{ pick(db.site, "address", "cnAddress") }}
        </address>
      </section>
      <section>
        <h2>{{ t("footer.explore") }}</h2>
        <nav aria-label="Footer">
          <RouterLink v-for="(label, path) in links" :key="path" :to="path">{{ label }}</RouterLink>
        </nav>
        <a v-if="/^https?:\/\//i.test(db.site.github)" :href="db.site.github"
          target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </section>
    </div>
    <div class="wrap legal">{{ pick(db.site, "copyright", "cnCopyright") }}</div>
  </footer>
</template>
