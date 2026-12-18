<script setup>
import { computed, ref, onMounted, onUnmounted, nextTick } from "vue";
import {
  ChevronRight,
  ChevronLeft,
  Brain,
  Bot,
  Eye,
  Cpu,
  Network,
  Laptop,
  X,
  CalendarDays,
} from "lucide-vue-next";
import { db, asset } from "./api/client.js";
import { t, pick, pickList, localizeTag } from "./i18n/index.js";
const icons = {
  brain: Brain,
  bot: Bot,
  eye: Eye,
  cpu: Cpu,
  network: Network,
  laptop: Laptop,
};
const slide = ref(0),
  page = ref(1),
  story = ref(),
  modal = ref(),
  paused = ref(false);
const news = computed(() =>
  [...db.news]
    .sort((a, b) =>
      String(b.publishedTime || "").localeCompare(a.publishedTime || ""),
    )
    .slice((page.value - 1) * 3, page.value * 3),
);
let timer;
function move(n) {
  const len = db.site.slides.length;
  slide.value = (slide.value + n + len) % len;
}
onMounted(() => {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    timer = setInterval(() => {
      if (!paused.value && !document.hidden) move(1);
    }, 8500);
});
onUnmounted(() => clearInterval(timer));
async function details(item) {
  story.value = item;
  await nextTick();
  modal.value.showModal();
}
</script>
<template>
  <section class="hero" @focusin="paused = true" @focusout="paused = false">
    <img
      class="slide"
      v-for="(src, i) in db.site.slides"
      :key="i"
      :class="{ show: i === slide }"
      :src="asset(src)"
      alt=""
    />
    <div class="intro wrap">
      <h1>{{ pick(db.site, "name", "cnName") }}</h1>
      <p>{{ pick(db.site, "institution", "cnInstitution") }}</p>
      <RouterLink to="/people"
        >{{ t("home.aboutUs") }} <ChevronRight :size="18" :stroke-width="3"
      /></RouterLink>
    </div>
    <div class="controls" v-if="db.site.slides.length > 1">
      <button class="arrow prev" :aria-label="t('home.prevSlide')" @click="move(-1)">
        <ChevronLeft />
      </button>
      <button class="arrow next" :aria-label="t('home.nextSlide')" @click="move(1)">
        <ChevronRight />
      </button>
      <div class="dots">
        <button
          v-for="(_, i) in db.site.slides"
          :key="i"
          :aria-label="t('home.slide') + ' ' + (i + 1)"
          :class="{ selected: slide === i }"
          @click="slide = i"
        ></button>
      </div>
    </div>
    <div class="research wrap">
      <div v-for="d in db.site.directions" :key="d.title" class="pillar">
        <component
          :is="icons[d.icon] || Brain"
          :size="35"
          :stroke-width="1.8"
        />
        <div>
          <h2>{{ pick(d, "title", "cnTitle") }}</h2>
          <p v-for="item in pickList(d, 'items', 'cnItems')" :key="item">{{ item }}</p>
        </div>
      </div>
    </div>
  </section>
  <section class="wrap news">
    <h2>{{ t("home.news") }}</h2>
    <div class="cards">
      <button v-for="item in news" :key="item.id" @click="details(item)">
        <div class="cover">
          <img :src="asset(item.image)" v-if="item.image" alt="" /><b>{{
            localizeTag(item.tag)
          }}</b>
        </div>
        <time
          ><CalendarDays :size="15" />{{
            item.publishedTime?.slice(0, 10)
          }}</time
        >
        <h3>{{ pick(item, "title", "cnTitle") }}</h3>
        <p>{{ pick(item, "summary", "cnSummary") }}</p>
      </button>
    </div>
    <div class="pages" v-if="db.news.length > 3">
      <button
        v-for="i in Math.ceil(db.news.length / 3)"
        :class="{ current: i === page }"
        :key="i"
        @click="page = i"
      >
        {{ i }}
      </button>
    </div>
  </section>
  <dialog ref="modal" @click.self="modal.close()">
    <article v-if="story">
      <button :aria-label="t('home.closeNews')" @click="modal.close()"><X /></button>
      <img v-if="story.image" :src="asset(story.image)" alt="" />
      <div>
        <time>{{ localizeTag(story.tag) }} · {{ story.publishedTime?.slice(0, 10) }}</time>
        <h2>{{ pick(story, "title", "cnTitle") }}</h2>
        <p>{{ pick(story, "content", "cnContent") || pick(story, "summary", "cnSummary") }}</p>
      </div>
    </article>
  </dialog>
</template>
<style scoped>
.hero {
  isolation: isolate;
  position: relative;
  background: #101b28;
  color: white;
  min-height: max(760px, 100svh);
  display: flex;
  flex-direction: column;
  padding-top: 97px;
}
.slide,
.hero:after {
  position: absolute;
  inset: 0;
  height: 100%;
  width: 100%;
  object-fit: cover;
  z-index: -2;
  opacity: 0;
  transition: opacity 0.85s;
}
.show {
  opacity: 1;
}
.hero:after {
  content: "";
  z-index: -1;
  opacity: 1;
  background:
    linear-gradient(180deg, #0409118a, #01071024 28%, #030a1440 55%, #030912c7),
    linear-gradient(90deg, #03091688, #03091326);
}
.intro {
  padding: 65px 0 30px;
}
h1 {
  font-size: clamp(45px, 4.6vw, 68px);
  font-weight: 650;
  line-height: 1.1;
  letter-spacing: -1.6px;
}
.intro p {
  font-size: 22px;
  font-weight: 600;
  margin: 20px 0 40px;
}
.intro a {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0 34px;
  height: 56px;
  border-radius: 6px;
  background: var(--orange);
  font-size: 21px;
  font-weight: 660;
}
.intro a:hover {
  background: #d94d06;
}
.arrow {
  position: absolute;
  top: 46%;
  background: #ffffff35;
  border-radius: 50%;
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
}
.arrow:hover {
  background: #ffffff5c;
}
.prev {
  left: 1%;
}
.next {
  right: 1%;
}
.dots,
.pages {
  display: flex;
  justify-content: center;
  gap: 10px;
}
.dots button {
  height: 10px;
  width: 10px;
  box-shadow: inset 0 0 0 1.5px white;
  border-radius: 10px;
  margin: 12px 0 32px;
}
.dots .selected {
  background: white;
}
.research {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 0 auto;
  padding: 0 0 38px;
  gap: 24px;
}
.pillar {
  display: flex;
  gap: 22px;
  justify-content: center;
}
.pillar svg {
  margin-top: 3px;
  flex-shrink: 0;
}
.pillar h2 {
  font-size: clamp(24px, 2.25vw, 34px);
  font-weight: 520;
  line-height: 1.2;
  margin-bottom: 11px;
}
.pillar p {
  color: #ffffffe0;
  font-size: 19px;
  margin-top: 8px;
}
.news {
  padding: 46px 0 84px;
}
.news > h2 {
  border: 1px solid #e5e5e5;
  border-radius: 4px 35px 35px 4px;
  border-left: 5px solid #23a3fa;
  font-size: 21px;
  font-weight: 550;
  padding: 9px 14px;
  margin-bottom: 33px;
}
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
}
.cards button {
  text-align: left;
  align-self: start;
}
.cover {
  position: relative;
  overflow: hidden;
  aspect-ratio: 2.4;
  border-radius: 6px;
  box-shadow: 0 3px 12px #08193321;
  background: #f6f8fb;
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: 0.4s;
}
.cards button:hover img {
  transform: scale(1.04);
}
.cover b {
  position: absolute;
  top: 10px;
  left: 10px;
  background: var(--blue);
  color: white;
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 14px;
}
time {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 15px;
  color: #68778b;
  margin: 19px 0 8px;
}
h3 {
  font-size: 24px;
  line-height: 1.22;
  margin-bottom: 9px;
  font-weight: 650;
}
.cards p,
article p {
  color: #526176;
}
.cards button:hover h3 {
  color: var(--blue);
}
.pages button {
  margin-top: 38px;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  background: #f6f8fb;
}
.pages button.current {
  background: var(--blue);
  color: white;
}
dialog {
  border: 0;
  border-radius: 12px;
  width: min(90%, 700px);
  padding: 0;
  color: var(--ink);
}
dialog::backdrop {
  background: #061021a6;
}
article div {
  padding: 16px 30px 38px;
}
article p {
  margin-top: 16px;
  white-space: pre-line;
}
article button {
  position: absolute;
  right: 12px;
  top: 12px;
  padding: 6px;
  background: white;
  display: grid;
  border-radius: 50%;
}
@media (max-width: 1150px) {
  .intro {
    width: 84%;
  }
  .pillar {
    gap: 12px;
  }
}
@media (max-width: 800px) {
  .hero {
    min-height: 100svh;
    padding-top: 80px;
  }
  .intro {
    width: 90%;
    padding: 55px 0 40px;
  }
  .controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 22px;
    margin: 0 5% 24px;
  }
  .controls .dots {
    flex-wrap: wrap;
  }
  .next {
    order: 1;
  }
  .arrow {
    position: static;
    flex: none;
    width: 40px;
    height: 40px;
  }
  .intro h1 {
    font-size: 42px;
  }
  .intro p {
    font-size: 18px;
  }
  .research {
    grid-template-columns: 1fr;
    gap: 20px;
    padding-bottom: 30px;
  }
  .pillar {
    justify-content: start;
  }
  .pillar svg {
    width: 26px;
    height: 26px;
  }
  .pillar p {
    display: inline;
    font-size: 15px;
  }
  .pillar p + p:before {
    content: " · ";
  }
  .pillar h2 {
    font-size: 23px;
    margin-bottom: 3px;
  }
  .cards {
    grid-template-columns: 1fr;
  }
  .dots button {
    margin: 0;
  }
  .intro {
    padding-left: 25px;
    padding-right: 20px;
  }
  .news {
    padding-top: 30px;
  }
}
</style>
