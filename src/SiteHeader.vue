<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import { useRoute } from "vue-router";
import { Menu, X, LockKeyhole, Globe } from "lucide-vue-next";
import { db } from "./api/client.js";
import { locale, toggleLocale, t } from "./i18n/index.js";
defineProps({ personal: Boolean, links: Object });
const route = useRoute(),
  open = ref(false),
  sticky = ref(false);
function scroll() {
  sticky.value = window.scrollY > 60;
}
onMounted(() => {
  scroll();
  window.addEventListener("scroll", scroll, { passive: true });
});
onUnmounted(() => window.removeEventListener("scroll", scroll));
watch(
  () => route.fullPath,
  () => (open.value = false),
);
</script>
<template>
  <header :class="{ sticky: sticky || open }" @keydown.esc="open = false">
    <div class="wrap bar">
      <RouterLink to="/" class="brand"
        >{{ db.site.logo.prefix }}<span>{{ db.site.logo.highlight }}</span
        >{{ db.site.logo.suffix }}</RouterLink
      >
      <div class="mobile-controls">
        <button
          type="button"
          class="lang-toggle mobile-lang"
          :aria-label="t('nav.switchLang')"
          @click="toggleLocale"
        >
          <Globe :size="14" />
          <span :class="{ current: locale === 'zh' }">中</span>
          <i aria-hidden="true">/</i>
          <span :class="{ current: locale === 'en' }">EN</span>
        </button>
        <button
          class="hamburger"
          :aria-expanded="open"
          :aria-label="t('nav.toggleMenu')"
          @click="open = !open"
        >
          <component :is="open ? X : Menu" />
        </button>
      </div>
      <nav :class="{ open }">
        <RouterLink
          v-for="(label, path) in links"
          :key="path"
          :to="path"
          :class="{
            admin: path === '/admin',
            active: personal && path === '/people',
          }"
          @click="open = false"
          ><LockKeyhole v-if="path === '/admin'" :size="14" />{{
            label
          }}</RouterLink
        >
        <button
          type="button"
          class="lang-toggle desktop-lang"
          :aria-label="t('nav.switchLang')"
          @click="toggleLocale"
        >
          <Globe :size="15" />
          <span :class="{ current: locale === 'zh' }">中</span>
          <i aria-hidden="true">/</i>
          <span :class="{ current: locale === 'en' }">EN</span>
        </button>
      </nav>
    </div>
  </header>
</template>
<style scoped>
header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  color: white;
  transition: 0.3s;
}
.bar,
nav,
.admin {
  display: flex;
  align-items: center;
}
.bar {
  justify-content: space-between;
  height: 98px;
  transition: 0.3s;
}
.brand {
  font-size: 39px;
  font-weight: 700;
  letter-spacing: -1.3px;
  line-height: 1;
  padding-top: 5px;
}
.brand span {
  position: relative;
}
.brand span:before {
  content: "";
  position: absolute;
  width: 18px;
  height: 9px;
  border-radius: 15px 15px 0 0;
  background: currentColor;
  top: -6px;
  left: 50%;
  transform: translateX(-50%);
}
nav {
  gap: 24px;
  font-size: 20px;
  font-weight: 650;
}
.admin {
  gap: 6px;
  font-size: 16px;
  font-weight: 550;
  border-left: 1px solid #aaa9;
  padding-left: 22px;
}
.sticky {
  background: #fffffff5;
  backdrop-filter: blur(14px);
  box-shadow: 0 3px 16px #10204014;
  color: var(--ink);
}
.sticky .bar {
  height: 76px;
}
.sticky .brand span:before,
nav .router-link-exact-active,
nav .active,
nav a:hover {
  color: var(--orange);
}
.hamburger,
.mobile-controls {
  display: none;
}
.lang-toggle {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid #ffffff55;
  background: #ffffff14;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  color: inherit;
  white-space: nowrap;
  transition:
    border-color 0.2s,
    background-color 0.2s,
    color 0.2s;
}
.lang-toggle span {
  opacity: 0.62;
  transition: opacity 0.2s, color 0.2s;
}
.lang-toggle span.current {
  opacity: 1;
  color: #ff9d66;
}
.lang-toggle i {
  font-style: normal;
  opacity: 0.45;
}
.lang-toggle:hover {
  border-color: var(--orange);
  background: #f35a0b24;
}
.sticky .lang-toggle {
  border-color: #d6dfe9;
  background: #f6f8fb;
}
.sticky .lang-toggle span.current {
  color: var(--orange);
}
.sticky .lang-toggle:hover {
  border-color: var(--orange);
  background: #fff4ee;
}
@media (max-width: 900px) {
  .bar,
  .sticky .bar {
    height: 72px;
  }
  .brand {
    font-size: 32px;
  }
  .mobile-controls {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .desktop-lang {
    display: none;
  }
  .hamburger {
    display: flex;
    padding: 10px 0 10px 10px;
  }
  nav {
    display: none;
  }
  nav.open {
    display: grid;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    padding: 10px 5% 20px;
    gap: 0;
    box-shadow: 0 12px 15px #0001;
  }
  nav a {
    padding: 10px 0;
  }
  .admin {
    border: none;
    padding-left: 0;
  }
}
</style>
