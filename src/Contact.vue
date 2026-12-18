<script setup>
import { computed, reactive, ref } from 'vue'
import { Phone, Mail, MapPin } from 'lucide-vue-next'
import { db, mode, sendMessage } from './api/client.js'
import { t, pick } from './i18n/index.js'

const empty = () => ({ name: '', email: '', subject: '', message: '' })
const form = reactive(empty())
const sending = ref(false)
const status = ref('')
const error = ref('')
const labAddress = computed(() => pick(db.site, 'address', 'cnAddress'))
const labRecruitment = computed(() => pick(db.site, 'recruitment', 'cnRecruitment'))
const mailto = computed(() => {
  const body = form.message + '\r\n\r\n' + form.name + ' <' + form.email + '>'
  return (
    'mailto:' +
    db.site.email +
    '?subject=' +
    encodeURIComponent(form.subject) +
    '&body=' +
    encodeURIComponent(body)
  )
})

function resetFeedback() {
  status.value = ''
  error.value = ''
}

async function submit() {
  if (sending.value) return
  resetFeedback()
  if (!Object.values(form).every((value) => value.trim())) {
    error.value = t('contact.incomplete')
    return
  }
  if (mode.value === 'static') {
    status.value = 'email'
    return
  }
  sending.value = true
  try {
    await sendMessage({ ...form })
    Object.assign(form, empty())
    status.value = 'sent'
  } catch (e) {
    error.value = e.message || t('contact.sendFailed')
  } finally {
    sending.value = false
  }
}
</script>
<template>
  <div class="wrap contact-grid">
    <section>
      <p class="kicker">{{ t('contact.findUs') }}</p>
      <h2>{{ t('contact.additionalInfo') }}</h2>
      <address>
        <div v-if="db.site.phone">
          <span><Phone :size="18" fill="currentColor" /></span>
          <div>
            <h3>{{ t('contact.phoneNumber') }}</h3>
            <a :href="'tel:' + db.site.phone.replace(/[^+\d]/g, '')">{{ db.site.phone }}</a>
          </div>
        </div>
        <div v-if="db.site.email">
          <span><Mail :size="22" /></span>
          <div>
            <h3>{{ t('contact.sendEmail') }}</h3>
            <a :href="'mailto:' + db.site.email">{{ db.site.email }}</a>
          </div>
        </div>
        <div v-if="labAddress">
          <span><MapPin :size="21" /></span>
          <div>
            <h3>{{ t('contact.labAddress') }}</h3>
            <p>{{ labAddress }}</p>
          </div>
        </div>
      </address>
      <div v-if="labRecruitment" class="join">
        <h3>{{ t('contact.joinUs') }}</h3>
        <p>{{ labRecruitment }}</p>
      </div>
    </section>
    <section>
      <p class="kicker">{{ t('contact.contactUs') }}</p>
      <h2>{{ t('contact.fillForm') }}</h2>
      <p class="intro">{{ t('contact.intro') }}</p>
      <form @submit.prevent="submit" @input="resetFeedback">
        <fieldset :disabled="sending">
          <input
            v-model.trim="form.name"
            :aria-label="t('contact.name')"
            name="name"
            :placeholder="t('contact.name')"
            autocomplete="name"
            maxlength="120"
            required
          />
          <input
            v-model.trim="form.email"
            :aria-label="t('contact.email')"
            name="email"
            :placeholder="t('contact.email')"
            type="email"
            autocomplete="email"
            maxlength="254"
            required
          />
          <input
            v-model.trim="form.subject"
            :aria-label="t('contact.subject')"
            name="subject"
            :placeholder="t('contact.subject')"
            maxlength="250"
            required
          />
          <textarea
            v-model.trim="form.message"
            :aria-label="t('contact.message')"
            name="message"
            :placeholder="t('contact.message')"
            maxlength="5000"
            required
          ></textarea>
          <button type="submit">{{ sending ? t('contact.sending') : t('contact.send') }}</button>
        </fieldset>
        <div aria-live="polite" class="feedback">
          <p v-if="status === 'sent'">{{ t('contact.sent') }}</p>
          <p v-if="status === 'email'">
            {{ t('contact.staticNotice') }}
            <a :href="mailto">{{ t('contact.openEmailApp') }}</a> {{ t('contact.orWriteTo') }} {{ db.site.email }}.
          </p>
          <p v-if="error" role="alert">{{ error }} <a :href="mailto">{{ t('contact.sendByEmailInstead') }}</a></p>
        </div>
      </form>
    </section>
  </div>
</template>
<style scoped>
.contact-grid {
  display: grid;
  grid-template-columns: 41% minmax(0, 1fr);
  gap: 6%;
  padding-block: 115px 100px;
  color: #405169;
  font-size: 19px;
  line-height: 1.48;
  overflow-wrap: anywhere;
}
.kicker {
  display: flex;
  align-items: center;
  gap: 15px;
  font-weight: 600;
  color: #f35a0b;
  font-size: 20px;
  line-height: 1.4;
}
.kicker::before {
  content: '';
  width: 55px;
  height: 3px;
  background: currentColor;
}
.contact-grid h2,
.contact-grid h3 {
  color: #0c1e35;
  font-weight: 600;
  line-height: 1.2;
}
.contact-grid h2 {
  font-size: clamp(34px, 3.2vw, 46px);
}
.contact-grid h3 {
  font-size: 23px;
  margin-bottom: 2px;
}
address {
  display: grid;
  gap: 20px;
  font-style: normal;
  margin-top: 38px;
}
address > div {
  display: grid;
  grid-template-columns: 40px 1fr;
  gap: 20px;
}
address span {
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #f35a0b;
  color: #fff;
  height: 40px;
}
address a {
  color: inherit;
  text-decoration: none;
}
address a:hover {
  color: #1664f2;
}
address p,
.join p {
  white-space: pre-line;
}
.join {
  margin: 34px 0 0 60px;
  padding-top: 22px;
  border-top: 1px solid #e4e9ef;
}
.contact-grid .intro {
  margin: 39px 0 44px;
}
fieldset {
  border: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin: 0;
  padding: 0;
  min-width: 0;
}
input,
textarea {
  display: block;
  font: inherit;
  font-size: 16px;
  color: #0c1e35;
  border: 1px solid transparent;
  background: #f4f4f4;
  border-radius: 6px;
  width: 100%;
  min-width: 0;
  padding: 15px 20px;
  height: 58px;
}
input::placeholder,
textarea::placeholder {
  color: #6a788b;
  opacity: 1;
}
input:focus,
textarea:focus {
  outline: 2px solid #1664f266;
  background: white;
}
[name='subject'],
textarea,
button {
  grid-column: 1/-1;
}
textarea {
  min-height: 140px;
  resize: vertical;
}
button {
  justify-self: end;
  background: #0054ff;
  color: white;
  font-size: 16px;
  font-weight: 700;
  width: min(196px, 100%);
  height: 57px;
  margin: 2px 10px 0 0;
  transition: background 0.2s;
}
button:hover {
  background: #0642c2;
}
button:disabled {
  cursor: wait;
  opacity: 0.7;
}
.feedback {
  font-size: 17px;
  color: #116648;
}
.feedback p {
  margin-top: 20px;
}
.feedback [role='alert'] {
  color: #ad302c;
}
.feedback a {
  color: #165cef;
  text-decoration: underline;
}
@media (max-width: 900px) {
  .contact-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 55px;
    padding-block: 60px;
  }
  .contact-grid .intro {
    margin: 20px 0 26px;
  }
  address {
    margin-top: 24px;
  }
}
@media (max-width: 560px) {
  .contact-grid {
    font-size: 17px;
    padding-block: 45px;
  }
  .contact-grid h2 {
    font-size: 32px;
  }
  .contact-grid h3 {
    font-size: 21px;
  }
  fieldset {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  button {
    margin-right: 0;
  }
  .join {
    margin-left: 0;
  }
}
</style>
