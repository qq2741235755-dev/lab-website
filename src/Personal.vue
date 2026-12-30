<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import {
  Github,
  GraduationCap,
  Globe,
  Award,
  FolderOpen,
  Trophy,
} from "lucide-vue-next";
import { db, asset } from "./api/client.js";
import {
  t,
  pick,
  pickList,
  localizeRole,
  memberFullName,
} from "./i18n/index.js";
import PaperList from "./PaperList.vue";

const route = useRoute();
const person = computed(() =>
  db.people.find(
    (p) =>
      String(p.id) ===
      String(route.params.id || route.query.id || db.people[0]?.id),
  ),
);
const papers = computed(() => {
  if (!person.value) return [];
  const names = [person.value.name, person.value.cnName]
    .filter(Boolean)
    .map((n) => n.trim().toLowerCase());
  return db.publications
    .filter((p) =>
      p.authors?.some((name) => names.includes(name.trim().toLowerCase())),
    )
    .sort(
      (a, b) => b.year - a.year || (b.date || "").localeCompare(a.date || ""),
    );
});
const links = computed(() =>
  [
    [t("personal.googleScholar"), person.value?.googleScholar, GraduationCap],
    ["GitHub", person.value?.githublink, Github],
    [t("personal.homepage"), person.value?.homepage, Globe],
  ].filter(([, url]) => /^https?:\/\//i.test(url)),
);
const isGraduated = computed(
  () => person.value?.status === "Graduated Student",
);
const workplace = computed(() =>
  pick(person.value, "workplace", "cnWorkplace"),
);
const researchArea = computed(() =>
  pick(person.value, "researchArea", "cnResearchArea"),
);
const bio = computed(() => pick(person.value, "bio", "cnBio"));
const achievements = computed(() =>
  pickList(person.value, "achievements", "cnAchievements"),
);
const projects = computed(() => pickList(person.value, "projects", "cnProjects"));
const honors = computed(() => pickList(person.value, "honors", "cnHonors"));
</script>

<template>
  <div v-if="person" class="wrap profile">
    <section class="intro">
      <img
        v-if="person.avatar"
        :src="asset(person.avatar)"
        :alt="memberFullName(person)"
      />
      <div v-else class="initial">{{ person.name.slice(0, 1) }}</div>
      <div class="about">
        <span class="eyebrow">{{ t("personal.eyebrow") }}</span>
        <h1>{{ t("personal.aboutMe") }}</h1>
        <dl>
          <div>
            <dt>{{ t("personal.name") }}</dt>
            <dd>{{ memberFullName(person) }}</dd>
          </div>
          <div>
            <dt>{{ t("personal.title") }}</dt>
            <dd>{{ localizeRole(person.status) }}</dd>
          </div>
          <div v-if="person.grade">
            <dt>{{ t("personal.grade") }}</dt>
            <dd>{{ person.grade }}</dd>
          </div>
          <div v-if="isGraduated">
            <dt>{{ t("personal.workplace") }}</dt>
            <dd :class="{ muted: !workplace }">
              {{ workplace || t("personal.notSpecified") }}
            </dd>
          </div>
          <div v-if="person.email">
            <dt>{{ t("personal.email") }}</dt>
            <dd>
              <a :href="'mailto:' + person.email">{{ person.email }}</a>
            </dd>
          </div>
          <div v-if="researchArea">
            <dt>{{ t("personal.researchArea") }}</dt>
            <dd>{{ researchArea }}</dd>
          </div>
          <div v-if="bio">
            <dt>{{ t("personal.bio") }}</dt>
            <dd>{{ bio }}</dd>
          </div>
        </dl>
        <nav aria-label="Member links">
          <a class="mail" v-if="person.email" :href="'mailto:' + person.email"
            >{{ t("personal.contact") }}</a
          >
          <RouterLink v-else class="mail" to="/contact-us">{{
            t("personal.contact")
          }}</RouterLink>
          <a
            v-for="[title, url, icon] in links"
            :key="title"
            :href="url"
            target="_blank"
            rel="noopener noreferrer"
            ><component :is="icon" :size="18" />{{ title }}</a
          >
        </nav>
      </div>
    </section>
    <section class="section-achievements">
      <h2>{{ t("personal.achievements") }}</h2>
      <div v-if="achievements.length" class="achievements">
        <p v-for="(item, index) in achievements" :key="'a' + index">
          <Trophy :size="22" /><span>{{ item }}</span>
        </p>
      </div>
      <p v-else class="empty-note">{{ t("personal.noAchievements") }}</p>
    </section>
    <section v-if="papers.length">
      <h2>{{ t("personal.publications") }}</h2>
      <PaperList :papers="papers" />
    </section>
    <section v-if="projects.length || honors.length">
      <h2>{{ t("personal.projectsHonors") }}</h2>
      <div class="achievements">
        <p v-for="(item, index) in projects" :key="'p' + index">
          <FolderOpen :size="22" /><span>{{ item }}</span>
        </p>
        <p v-for="(item, index) in honors" :key="'h' + index">
          <Award :size="22" /><span>{{ item }}</span>
        </p>
      </div>
    </section>
  </div>
  <div v-else class="wrap profile missing">
    <h1>{{ t("personal.notFound") }}</h1>
    <RouterLink to="/people">{{ t("personal.backToPeople") }}</RouterLink>
  </div>
</template>

<style scoped>
.profile {
  padding-top: 72px;
  padding-bottom: 100px;
  color: #0c1e35;
  overflow-wrap: anywhere;
}
.intro {
  display: grid;
  grid-template-columns: 32% minmax(0, 1fr);
  align-items: center;
  gap: 5%;
}
.intro img,
.initial {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: center;
  border-radius: 7px;
}
.initial {
  display: grid;
  place-items: center;
  font-size: 110px;
  background: #e7f2fa;
}
.eyebrow {
  font-size: 17px;
  font-weight: 600;
  color: #f35a0b;
  letter-spacing: 0.7px;
}
h1 {
  font-size: 39px;
  line-height: 1.2;
  margin-top: 2px;
  font-weight: 650;
}
dl {
  margin: 23px 0 32px;
  display: grid;
  gap: 8px;
  font-size: 19px;
  line-height: 1.35;
}
dl div {
  display: flex;
  gap: 12px;
}
dt {
  display: flex;
  flex-shrink: 0;
  min-width: 120px;
  font-weight: 600;
}
dt:after {
  content: ":";
  margin-left: auto;
  padding-left: 16px;
  font-weight: 400;
}
dd {
  margin: 0;
  color: #41526a;
  white-space: pre-line;
}
dd.muted {
  color: #8292a6;
}
dd a,
.missing a {
  color: #1664f2;
}
nav {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
nav a {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 16px;
  color: #314967;
  padding: 9px 14px;
  border-radius: 7px;
  background: #f6f8fb;
  transition: 0.2s;
}
nav a:hover {
  background: #e9f1ff;
  color: #1664f2;
}
nav .mail {
  background: #f35a0b;
  color: white;
  font-size: 18px;
  line-height: 1.2;
  font-weight: 700;
  padding: 14px 41px;
  border-radius: 14px;
  margin-right: 6px;
}
nav .mail:hover {
  background: #d94d06;
  color: white;
}
h2 {
  margin: 73px 0 20px;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -0.6px;
  font-weight: 650;
}
.achievements p {
  font-size: 20px;
  display: flex;
  gap: 13px;
  align-items: flex-start;
  line-height: 1.5;
  margin: 11px 0;
}
.achievements svg {
  color: #f35a0b;
  flex: none;
  margin-top: 4px;
}
.empty-note {
  font-size: 18px;
  color: #7b8b9f;
  margin: 8px 0 0;
}
.missing h1 {
  margin-bottom: 20px;
}
@media (max-width: 850px) {
  .intro {
    align-items: start;
  }
  dl {
    font-size: 17px;
  }
  nav a {
    padding: 8px 10px;
  }
}
@media (max-width: 680px) {
  .profile {
    padding-top: 40px;
    padding-bottom: 65px;
  }
  .intro {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  .intro img,
  .initial {
    max-width: 320px;
    justify-self: center;
  }
  h1 {
    font-size: 33px;
  }
  h2 {
    font-size: 35px;
    margin: 48px 0 10px;
  }
  dl div {
    display: grid;
    grid-template-columns: 100px minmax(0, 1fr);
    gap: 8px;
  }
  dt:after {
    padding-left: 4px;
  }
  nav {
    gap: 8px;
  }
  nav .mail {
    padding: 12px 23px;
    margin: 0;
  }
}
</style>
