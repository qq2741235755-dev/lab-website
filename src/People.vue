<script setup>
import { ref, computed } from "vue";
import {
  Github,
  GraduationCap,
  UserRound,
  Mail,
  Search,
} from "lucide-vue-next";
import { db, asset } from "./api/client.js";
import { t, pick, localizeRole, memberShortName } from "./i18n/index.js";
const query = ref("");
const tiers = ["Ph.D. Student", "Master Student", "Undergraduate"];
const groups = computed(() =>
  [t("people.faculty"), t("people.currentStudents"), t("people.graduatedStudents")].map(
    (title, i) => ({
      title,
      rows: db.people
        .filter(
          (p) =>
            (p.status.includes("Professor")
              ? 0
              : p.status === "Graduated Student"
                ? 2
                : 1) === i &&
            [
              p.name,
              p.cnName,
              p.grade,
              p.workplace,
              p.cnWorkplace,
              p.researchArea,
              p.cnResearchArea,
              ...(Array.isArray(p.achievements) ? p.achievements : []),
              ...(Array.isArray(p.cnAchievements) ? p.cnAchievements : []),
              p.status,
              localizeRole(p.status),
            ]
              .join(" ")
              .toLowerCase()
              .includes(query.value.trim().toLowerCase()),
        )
        .sort(
          (a, b) =>
            (i === 1 ? tiers.indexOf(a.status) - tiers.indexOf(b.status) : 0) ||
            (Number(a.sortOrder) || 999) - (Number(b.sortOrder) || 999),
        ),
    }),
  ),
);
const profile = (p) => ({ path: "/personal-page", query: { id: p.id } });
const workplaceOf = (p) => pick(p, "workplace", "cnWorkplace");
function jump(i) {
  document.getElementById("group" + i)?.scrollIntoView({ behavior: "smooth" });
}
</script>
<template>
  <div class="wrap directory">
    <div class="tools">
      <div>
        <button
          v-for="(group, i) in groups"
          :key="i"
          :disabled="!group.rows.length"
          @click="jump(i)"
        >
          {{ group.title }}
        </button>
      </div>
      <label
        ><Search :size="18" /><input
          type="search"
          v-model="query"
          :placeholder="t('people.searchPlaceholder')"
          :aria-label="t('people.searchPlaceholder')"
      /></label>
    </div>
    <template v-for="(group, i) in groups" :key="i">
      <section v-if="group.rows.length" :id="'group' + i">
        <h2>{{ group.title }}</h2>
        <div class="people">
          <article v-for="p in group.rows" :key="p.id">
            <div class="avatar">
              <RouterLink class="portrait" :to="profile(p)" :aria-label="memberShortName(p)">
                <img v-if="p.avatar" :src="asset(p.avatar)" :alt="memberShortName(p)" />
                <span v-else>{{ memberShortName(p)[0] }}</span>
              </RouterLink>
              <div class="actions" @click.stop>
                <a
                  v-if="/^https?:\/\//i.test(p.githublink)"
                  :href="p.githublink"
                  target="_blank"
                  rel="noopener"
                  title="GitHub"
                  ><Github
                /></a>
                <a
                  v-if="/^https?:\/\//i.test(p.googleScholar)"
                  :href="p.googleScholar"
                  target="_blank"
                  rel="noopener"
                  :title="t('people.googleScholar')"
                  ><GraduationCap
                /></a>
                <RouterLink :to="profile(p)" :title="t('people.personalPage')"
                  ><UserRound
                /></RouterLink>
                <a v-if="p.email" :href="'mailto:' + p.email" :title="t('people.email')"
                  ><Mail
                /></a>
              </div>
            </div>
            <h3>
              <RouterLink :to="profile(p)">{{ memberShortName(p) }}</RouterLink>
            </h3>
            <p>
              {{ localizeRole(p.status) }}<template v-if="p.grade"> · {{ p.grade }}</template>
            </p>
            <p v-if="p.status === 'Graduated Student' && workplaceOf(p)" class="workplace">
              {{ workplaceOf(p) }}
            </p>
          </article>
        </div>
      </section>
    </template>
    <p v-if="!groups.some((g) => g.rows.length)" class="empty">
      {{ t("people.noMatch") }} <button @click="query = ''">{{ t("people.clearSearch") }}</button>
    </p>
  </div>
</template>
<style scoped>
.directory {
  padding-bottom: 115px;
  min-height: 50vh;
}
.tools,
.tools > div,
.tools label {
  display: flex;
  align-items: center;
}
.tools {
  justify-content: space-between;
  margin: 30px 0 34px;
  color: #516275;
  font-size: 16px;
  font-weight: 550;
  gap: 16px;
}
.tools > div {
  gap: 27px;
}
.tools label {
  gap: 9px;
  border: 1px solid #dfe5ea;
  border-radius: 30px;
  padding: 8px 16px;
  color: #728093;
}
.tools input {
  background: none;
  outline: 0;
  border: 0;
  width: 170px;
  padding: 0;
  font-weight: 400;
  color: var(--ink);
}
.tools label:focus-within {
  border-color: var(--blue);
}
.tools button:disabled {
  opacity: 0.4;
  cursor: default;
}
section {
  scroll-margin-top: 105px;
}
section + section {
  margin-top: 81px;
}
h2 {
  font-size: 45px;
  line-height: 1.15;
  letter-spacing: -1px;
  font-weight: 640;
  margin-bottom: 58px;
}
.people {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 48px 30px;
}
article {
  text-align: center;
}
.avatar {
  aspect-ratio: 1;
  border-radius: 50%;
  position: relative;
  overflow: hidden;
  background: #edf3fa;
  display: grid;
  place-items: center;
  font-size: 42px;
}
.portrait {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  transition: 0.35s;
}
.actions {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  padding-top: 32%;
  background: linear-gradient(transparent 20%, #041326da);
  opacity: 0;
  transition: 0.3s;
  color: white;
}
.avatar:hover .actions,
.avatar:focus-within .actions {
  opacity: 1;
}
.avatar:hover img {
  transform: scale(1.05);
}
@media (hover: hover) {
  .avatar:hover .actions a,
  .avatar:focus-within .actions a {
    pointer-events: auto;
  }
}
@media (hover: none) {
  .actions {
    opacity: 1;
    padding-top: 42%;
    background: linear-gradient(transparent 45%, #041326e6);
  }
  .actions a {
    pointer-events: auto;
  }
}
.actions a {
  width: 21%;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: 50%;
}
.actions svg {
  width: 61%;
}
.actions a:hover,
.actions a:focus-visible {
  background: var(--orange);
}
h3 {
  font-size: 26px;
  line-height: 1.18;
  font-weight: 640;
  margin: 26px 0 4px;
  overflow-wrap: anywhere;
}
h3 a:hover,
.tools button:enabled:hover {
  color: var(--orange);
}
p {
  font-size: 18px;
  color: #465467;
  font-weight: 380;
}
p.workplace {
  font-size: 14px;
  color: #6b7c93;
  margin-top: 3px;
}
.empty button {
  color: var(--blue);
}
@media (max-width: 1090px) {
  .people {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 780px) {
  .people {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .tools {
    flex-direction: column-reverse;
    align-items: stretch;
  }
  .tools input {
    flex: 1;
  }
  .tools > div {
    justify-content: space-between;
    gap: 6px;
    font-size: clamp(12px, 3.7vw, 16px);
  }
  h2 {
    font-size: 34px;
    margin-bottom: 32px;
  }
  h3 {
    font-size: 22px;
    margin-top: 16px;
  }
  p {
    font-size: 16px;
  }
  section + section {
    margin-top: 55px;
  }
}
@media (max-width: 560px) {
  .people {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px 22px;
  }
  .directory {
    padding-bottom: 65px;
  }
}
</style>
