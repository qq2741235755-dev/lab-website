<script setup>
import { computed, nextTick, ref } from "vue";
import { ChevronLeft, ChevronRight, X } from "lucide-vue-next";
import { db, asset } from "./api/client.js";
import { t, pick, localizeCategory } from "./i18n/index.js";

const categories = [
  "All",
  "Research",
  "Entertainment",
  "Party",
  "Scenery",
  "Others",
];
const category = ref("All");
const photos = computed(() =>
  db.plog
    .filter((p) => category.value === "All" || category.value === p.category)
    .sort((a, b) => (b.date || "").localeCompare(a.date || "")),
);
const index = ref(0);
const current = computed(() => photos.value[index.value]);
const viewer = ref(null);
let startX;
async function show(n) {
  index.value = n;
  await nextTick();
  viewer.value.showModal();
}
function shift(step) {
  const count = photos.value.length;
  index.value = (index.value + step + count) % count;
}
function endSwipe(e) {
  const distance = e.changedTouches[0].clientX - startX;
  if (Math.abs(distance) > 55) shift(distance < 0 ? 1 : -1);
}
</script>

<template>
  <div class="wrap album">
    <h1><span>{{ t("plog.lifePrefix") }}</span> {{ t("plog.lifeIn") }} {{ db.site.shortName }}</h1>
    <p class="trail">
      <RouterLink to="/">{{ t("plog.home") }}</RouterLink><span>/</span>{{ t("plog.plog") }}
    </p>
    <div class="categories" role="group" aria-label="Filter photos">
      <button
        v-for="choice in categories"
        :key="choice"
        :aria-pressed="category === choice"
        @click="category = choice"
      >
        {{ localizeCategory(choice) }}
      </button>
    </div>
    <div class="wall">
      <button
        v-for="(photo, n) in photos"
        :key="photo.id"
        @click="show(n)"
        :aria-label="t('plog.view') + ' ' + pick(photo, 'title', 'cnTitle')"
      >
        <img :src="asset(photo.image)" :alt="pick(photo, 'title', 'cnTitle')" loading="lazy" />
        <span>{{ pick(photo, "title", "cnTitle") }}</span>
      </button>
    </div>
    <p class="empty" v-if="!photos.length">{{ t("plog.empty") }}</p>
    <dialog
      ref="viewer"
      aria-label="Photo viewer"
      @click.self="viewer.close()"
      @keydown.left.prevent="shift(-1)"
      @keydown.right.prevent="shift(1)"
    >
      <template v-if="current">
        <button
          class="close"
          :aria-label="t('plog.closePreview')"
          @click="viewer.close()"
        >
          <X />
        </button>
        <figure
          @touchstart.passive="startX = $event.touches[0].clientX"
          @touchend.passive="endSwipe"
        >
          <img :src="asset(current.image)" :alt="pick(current, 'title', 'cnTitle')" />
          <figcaption aria-live="polite">
            <h2>{{ pick(current, "title", "cnTitle") }}</h2>
            <p>{{ pick(current, "caption", "cnCaption") }}</p>
            <small
              >{{ current.date }} &nbsp; · &nbsp; {{ index + 1 }} /
              {{ photos.length }}</small
            >
          </figcaption>
        </figure>
        <template v-if="photos.length > 1">
          <button class="prev" :aria-label="t('plog.prevPhoto')" @click="shift(-1)">
            <ChevronLeft :size="30" />
          </button>
          <button class="next" :aria-label="t('plog.nextPhoto')" @click="shift(1)">
            <ChevronRight :size="30" />
          </button>
        </template>
      </template>
    </dialog>
  </div>
</template>

<style scoped>
.album {
  text-align: center;
  color: #0c1e35;
  padding-top: 75px;
  padding-bottom: 115px;
}
h1 {
  font-size: 54px;
  font-weight: 650;
  line-height: 1.15;
  letter-spacing: -1.1px;
}
h1 span {
  color: #8b7355;
}
.trail {
  margin-top: 13px;
  font-size: 18px;
  color: #6c788a;
}
.trail a {
  color: #0c1e35;
}
.trail span {
  margin: 0 14px;
  color: #a4aab4;
}
.categories {
  margin: 45px auto 31px;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 35px;
}
.categories button {
  font-size: 18px;
  font-weight: 600;
  position: relative;
  padding: 6px 0;
  color: #384961;
}
.categories button[aria-pressed="true"],
.categories button:hover,
.trail a:hover {
  color: #f35a0b;
}
.categories button[aria-pressed="true"]:after {
  content: "";
  position: absolute;
  bottom: 0;
  height: 2px;
  left: 0;
  right: 0;
  background: currentColor;
}
.wall {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
}
.wall button {
  position: relative;
  border-radius: 6px;
  overflow: hidden;
  background: #f6f8fb;
  aspect-ratio: 10/7;
}
.wall img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.45s;
}
.wall span {
  position: absolute;
  inset: auto 0 0;
  text-align: left;
  color: white;
  font-size: 18px;
  font-weight: 600;
  background: linear-gradient(transparent, #09192ce6);
  padding: 36px 17px 13px;
  opacity: 0;
  transition: opacity 0.3s;
}
.wall button:is(:hover, :focus-visible) img {
  transform: scale(1.065);
}
.wall button:is(:hover, :focus-visible) span {
  opacity: 1;
}
.empty {
  color: #586b82;
  font-size: 19px;
  margin: 75px auto;
}
dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  padding: 0;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  border: 0;
  background: none;
  color: #fff;
  overflow: auto;
}
dialog[open] {
  display: flex;
  align-items: center;
  justify-content: center;
}
dialog::backdrop {
  background: #071323f2;
}
figure {
  margin: auto;
  width: min(78vw, 1050px);
  padding: 52px 0 35px;
}
figure img {
  display: block;
  max-width: 100%;
  max-height: 70vh;
  margin: auto;
  border-radius: 5px;
  object-fit: contain;
}
figcaption {
  margin-top: 18px;
  overflow-wrap: anywhere;
}
figcaption h2 {
  color: white;
  font-size: 26px;
  line-height: 1.15;
}
figcaption p {
  font-size: 18px;
  margin: 7px auto;
  color: #e9eff8;
}
figcaption small {
  font-size: 15px;
  color: #b9c6da;
}
dialog button {
  position: fixed;
  background: #ffffff24;
  color: white;
  border-radius: 50%;
  display: grid;
  place-items: center;
  z-index: 1;
  width: 48px;
  height: 48px;
}
dialog button:hover {
  background: #ffffff40;
}
.prev,
.next {
  top: 50%;
  transform: translateY(-50%);
}
.prev {
  left: 3vw;
}
.next,
.close {
  right: 3vw;
}
.close {
  top: 3vh;
}
@media (max-width: 940px) {
  .wall {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
  }
}
@media (max-width: 680px) {
  .album {
    padding-top: 43px;
    padding-bottom: 60px;
  }
  h1 {
    font-size: 40px;
  }
  .wall {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 11px;
  }
  .categories {
    margin: 26px auto 24px;
    gap: 4px 18px;
  }
  .categories button {
    font-size: 16px;
  }
  figure {
    width: 93vw;
    padding: 80px 0 95px;
  }
  figure img {
    max-height: 52vh;
  }
  .prev,
  .next {
    top: auto;
    bottom: 20px;
    transform: none;
  }
  .prev {
    left: calc(50% - 64px);
  }
  .next {
    right: calc(50% - 64px);
  }
  figcaption h2 {
    font-size: 23px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .wall img,
  .wall span {
    transition: none;
  }
}
</style>
