<script setup>
import { computed, nextTick, ref } from "vue";
import { Paperclip, Link2, Share2, Copy, Check, X } from "lucide-vue-next";
import { db, asset } from "./api/client.js";
import { t } from "./i18n/index.js";

defineProps({ papers: { type: Array, required: true }, cards: Boolean });
const memberIndex = computed(() => {
  const entries = new Map();
  for (const member of db.people) {
    for (const name of [member.name, member.cnName]) {
      if (name) entries.set(name.trim().toLowerCase(), member.id);
    }
  }
  return entries;
});
const member = (name) => memberIndex.value.get(name.trim().toLowerCase());
const citation = ref("");
const feedback = ref("");
const modal = ref(null);
const code = ref(null);

function cite(p) {
  const journal = p.type === "Journal";
  citation.value =
    p.bibtex?.trim() ||
    [
      "@" + (journal ? "article" : "inproceedings") + "{" + p.id + ",",
      "  title = {" + p.title + "},",
      "  author = {" + (p.authors || []).join(" and ") + "},",
      "  " +
        (journal ? "journal" : "booktitle") +
        " = {" +
        (p.venue || "") +
        "},",
      "  year = {" + p.year + "}",
      "}",
    ].join("\n");
  feedback.value = "";
  nextTick(() => modal.value?.showModal());
}
async function copy() {
  try {
    await navigator.clipboard.writeText(citation.value);
    feedback.value = "copied";
  } catch {
    code.value.select();
    try {
      if (!document.execCommand("copy")) throw new Error();
      feedback.value = "copied";
    } catch {
      feedback.value = "manual";
    }
  }
}
function link(value) {
  if (!value || !/^(?:https?:\/\/|\/?[a-z0-9_-]+\/)/i.test(value.trim()))
    return "";
  return asset(value.trim());
}
</script>

<template>
  <div :class="['papers', { cards }]">
    <article v-for="p in papers" :key="p.id">
      <img
        v-if="cards && p.figure"
        :src="asset(p.figure)"
        :alt="p.title + ' diagram'"
        loading="lazy"
      />
      <div class="reference">
        <h3 v-if="cards">{{ p.title }}</h3>
        <span class="authors">
          <template v-for="(name, index) in p.authors" :key="index"
            ><template v-if="index">, </template
            ><RouterLink
              v-if="member(name)"
              :to="{ path: '/personal-page', query: { id: member(name) } }"
              >{{ name }}</RouterLink
            ><template v-else>{{ name }}</template></template
          > </span
        ><template v-if="!cards">. {{ p.title }}. </template>
        <span class="venue"
          ><strong>{{ p.venue }}</strong
          >{{ p.venue ? ", " : "" }}{{ p.year }}.</span
        >
        <p v-if="cards && p.abstract">{{ p.abstract }}</p>
      </div>
      <div class="actions">
        <a
          v-if="link(p.pdfUrl)"
          :href="link(p.pdfUrl)"
          target="_blank"
          rel="noopener noreferrer"
          >PDF <Paperclip :size="13"
        /></a>
        <a
          v-if="link(p.externalLink)"
          :href="link(p.externalLink)"
          target="_blank"
          rel="noopener noreferrer"
          >{{ t("pubs.link") }} <Link2 :size="14"
        /></a>
        <button type="button" @click="cite(p)">
          {{ t("pubs.cite") }} <Share2 :size="13" />
        </button>
      </div>
    </article>
  </div>
  <dialog ref="modal" aria-label="BibTeX citation" @click.self="modal.close()">
    <div class="citation">
      <header>
        <h3>BibTeX</h3>
        <button :aria-label="t('pubs.closeCitation')" @click="modal.close()">
          <X :size="23" />
        </button>
      </header>
      <textarea
        ref="code"
        aria-label="Citation"
        readonly
        :value="citation"
        rows="10"
      ></textarea>
      <button class="copy" @click="copy" aria-live="polite">
        <Check v-if="feedback === 'copied'" :size="18" /><Copy
          v-else
          :size="18"
        />
        {{
          feedback === "copied"
            ? t("pubs.copied")
            : feedback === "manual"
              ? t("pubs.copyManual")
              : t("pubs.copyBibtex")
        }}
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.papers {
  color: #0c1e35;
  overflow-wrap: anywhere;
}
article {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 11px 0;
  border-bottom: 1px dashed #dfe5ee;
}
.reference {
  flex: 1;
  font-size: 21px;
  line-height: 1.24;
}
.authors a {
  color: #1664f2;
}
.authors a:hover {
  text-decoration: underline;
}
.actions,
.actions a,
.actions button,
.copy,
header {
  display: flex;
  align-items: center;
}
.actions {
  gap: 15px;
  font-size: 16px;
  color: #425575;
}
.actions a,
.actions button {
  gap: 5px;
  min-height: 36px;
}
.actions button {
  color: #0c1e35;
}
.actions a:hover,
.actions button:hover {
  color: #1664f2;
}
.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 34px 28px;
}
.cards article {
  align-items: stretch;
  flex-direction: column;
  gap: 0;
  border: 1px solid #e4eaf1;
  border-radius: 10px;
  overflow: hidden;
  padding: 0;
  background: #fff;
  transition:
    box-shadow 0.22s,
    transform 0.22s;
}
.cards article:hover {
  box-shadow: 0 12px 29px #14335a15;
  transform: translateY(-3px);
}
.cards img {
  display: block;
  width: 100%;
  aspect-ratio: 2;
  object-fit: contain;
  background: #f6f8fb;
}
.cards .reference {
  padding: 22px 23px 16px;
  font-size: 17px;
  line-height: 1.36;
}
.cards h3 {
  font-size: 23px;
  line-height: 1.17;
  margin-bottom: 13px;
  letter-spacing: -0.35px;
}
.cards .venue {
  display: block;
  margin-top: 6px;
}
.cards p {
  font-size: 16px;
  line-height: 1.5;
  color: #53647a;
  margin-top: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.cards .actions {
  padding: 6px 0 10px;
  margin: 0 23px;
  border-top: 1px solid #e4eaf1;
  gap: 23px;
}
dialog {
  padding: 0;
  border: 0;
  border-radius: 14px;
  color: #0c1e35;
  width: min(92vw, 630px);
  margin: auto;
  background: #fff;
}
dialog::backdrop {
  background: #071b33a6;
  backdrop-filter: blur(4px);
}
.citation {
  padding: 25px;
  display: grid;
  gap: 20px;
}
header {
  justify-content: space-between;
  font-size: 23px;
}
header button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f6f8fb;
}
textarea {
  box-sizing: border-box;
  width: 100%;
  border: 1px solid #e1e7ef;
  background: #f6f8fb;
  font:
    14px/1.5 Consolas,
    monospace;
  padding: 16px;
  border-radius: 6px;
  resize: vertical;
  color: #183451;
}
.copy {
  background: #1664f2;
  color: white;
  gap: 8px;
  justify-self: end;
  padding: 11px 18px;
  border-radius: 6px;
  font-weight: 600;
}
@media (max-width: 1000px) {
  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .reference {
    font-size: 19px;
  }
}
@media (max-width: 700px) {
  .cards {
    grid-template-columns: 1fr;
    gap: 22px;
  }
  article {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 15px 0 9px;
  }
  .reference {
    font-size: 18px;
    line-height: 1.4;
  }
  .citation {
    padding: 18px;
  }
}
</style>
