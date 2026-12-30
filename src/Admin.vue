<script setup>
import { h, ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import {
  db,
  mode,
  login,
  logout,
  loggedIn,
  save,
  remove,
  restore,
  resetDraft,
  asset,
  refreshMessages,
} from './api/client.js'
import AdminImage from './AdminImage.vue'

const labels = {
  site: '站点设置',
  people: '成员管理',
  publications: '论文管理',
  news: '新闻动态',
  plog: '团队相册',
  messages: '访客留言',
}
const keys = Object.keys(labels).filter((k) => k !== 'messages')
const roles = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Ph.D. Student',
  'Master Student',
  'Undergraduate',
  'Graduated Student',
]
const roleGroups = {
  faculty: {
    label: '指导教师',
    badge: '教师',
    hint: '前台将显示在「指导教师 / Faculty」分组',
    roles: ['Professor', 'Associate Professor', 'Assistant Professor'],
  },
  student: {
    label: '在读学生',
    badge: '学生',
    hint: '前台将显示在「在读学生 / Current Students」分组',
    roles: ['Ph.D. Student', 'Master Student', 'Undergraduate'],
  },
  alumni: {
    label: '毕业校友',
    badge: '校友',
    hint: '前台将显示在「毕业校友 / Graduated Students」分组',
    roles: ['Graduated Student'],
  },
}
const roleNames = {
  Professor: '教授',
  'Associate Professor': '副教授',
  'Assistant Professor': '助理教授',
  'Ph.D. Student': '博士研究生',
  'Master Student': '硕士研究生',
  Undergraduate: '本科生',
  'Graduated Student': '毕业生',
}
const optionLabels = {
  ...roleNames,
  Journal: '期刊论文',
  Conference: '会议论文',
  AWARD: '获奖',
  PAPER: '论文',
  EVENT: '活动',
  NEWS: '动态',
  Research: '科研日常',
  Entertainment: '文娱活动',
  Party: '聚会庆祝',
  Scenery: '风景记录',
  Others: '其他',
}
function personCategory(status = '') {
  if (String(status).includes('Professor')) return 'faculty'
  if (status === 'Graduated Student') return 'alumni'
  return 'student'
}
const icons = {
  brain: '智能',
  bot: '机器人',
  eye: '视觉',
  cpu: '芯片',
  network: '网络',
  laptop: '计算机',
}
const fields = {
  site: [
    ['shortName', '实验室简称', 'text', true],
    ['name', '实验室英文全称', 'text', true],
    ['cnName', '实验室中文名称'],
    ['institution', '所属机构（英文）'],
    ['cnInstitution', '所属机构（中文）'],
    ['phone', '联系电话'],
    ['email', '联系邮箱', 'email', true],
    ['address', '详细地址（英文）', 'long'],
    ['cnAddress', '详细地址（中文）', 'long'],
    ['recruitment', '招新说明（英文）', 'long'],
    ['cnRecruitment', '招新说明（中文）', 'long'],
    ['github', 'GitHub 地址'],
    ['copyright', '页脚版权（英文）'],
    ['cnCopyright', '页脚版权（中文）'],
    ['banner', '内页横幅', 'image'],
  ],
  people: [
    ['avatar', '成员头像', 'image'],
    ['name', '英文姓名', 'text', true],
    ['cnName', '中文姓名'],
    ['status', '职称 / 身份', roles, true],
    ['grade', '年级 / 毕业年份'],
    ['sortOrder', '排序（数字越小越靠前）', 'number'],
    ['cnWorkplace', '工作单位（中文）', 'text', false, 'alumni'],
    ['workplace', '工作单位（英文）', 'text', false, 'alumni'],
    ['email', '电子邮箱', 'email'],
    ['researchArea', '研究方向（英文）', 'long'],
    ['cnResearchArea', '研究方向（中文）', 'long'],
    ['bio', '个人简介（英文）', 'long'],
    ['cnBio', '个人简介（中文）', 'long'],
    ['cnAchievements', '成果（中文，每行一项）', 'lines'],
    ['achievements', '成果（英文，每行一项）', 'lines'],
    ['githublink', 'GitHub'],
    ['googleScholar', 'Google Scholar'],
    ['homepage', '个人主页'],
    ['projects', '项目（英文，每行一项）', 'lines'],
    ['cnProjects', '项目（中文，每行一项）', 'lines'],
    ['honors', '荣誉（英文，每行一项）', 'lines'],
    ['cnHonors', '荣誉（中文，每行一项）', 'lines'],
  ],
  publications: [
    ['figure', '论文示意图', 'image'],
    ['title', '论文标题', 'long', true],
    ['authors', '作者（按顺序输入，每行一人，与成员姓名一致即可关联）', 'lines', true],
    ['venue', '期刊 / 会议'],
    ['type', '类型', ['Journal', 'Conference']],
    ['year', '发表年份', 'number', true],
    ['date', '发表日期'],
    ['abstract', '摘要', 'long'],
    ['pdfUrl', 'PDF 地址'],
    ['externalLink', '外部链接'],
    ['bibtex', 'BibTeX', 'long'],
    ['featured', '精选论文', 'check'],
  ],
  news: [
    ['image', '新闻封面', 'image'],
    ['title', '新闻标题（英文）', 'long', true],
    ['cnTitle', '新闻标题（中文）', 'long'],
    ['tag', '分类', ['AWARD', 'PAPER', 'EVENT', 'NEWS']],
    ['publishedTime', '发布时间（YYYY-MM-DD HH:mm）'],
    ['summary', '摘要（英文）', 'long'],
    ['cnSummary', '摘要（中文）', 'long'],
    ['content', '新闻正文（英文）', 'long'],
    ['cnContent', '新闻正文（中文）', 'long'],
  ],
  plog: [
    ['image', '相册图片', 'image'],
    ['title', '图片标题（英文）', 'text', true],
    ['cnTitle', '图片标题（中文）'],
    ['category', '分类', ['Research', 'Entertainment', 'Party', 'Scenery', 'Others']],
    ['date', '拍摄日期'],
    ['caption', '图片说明（英文）', 'long'],
    ['cnCaption', '图片说明（中文）', 'long'],
  ],
}
const password = ref(''),
  section = ref('site'),
  query = ref(''),
  peopleFilter = ref('all')
const busy = ref(false),
  error = ref(''),
  notice = ref(''),
  draft = ref(null)
const fresh = ref(false),
  original = ref(''),
  uploading = ref(false),
  cropping = ref(false)
const isStatic = computed(() => mode.value === 'static')
const dirty = computed(
  () => cropping.value || (draft.value && JSON.stringify(draft.value) !== original.value),
)
const rows = computed(() => {
  if (section.value === 'site') return []
  const data = [...(db[section.value] || [])]
  if (section.value === 'people') data.sort((a, b) => (Number(a.sortOrder) || 999) - (Number(b.sortOrder) || 999))
  if (section.value === 'messages')
    data.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  const term = query.value.trim().toLowerCase()
  return data.filter((row) =>
    [
      row.id,
      row.title,
      row.name,
      row.cnName,
      row.email,
      row.subject,
      row.message,
      row.status,
      roleNames[row.status],
      row.workplace,
      row.cnWorkplace,
      row.achievements,
      row.cnAchievements,
      row.year,
      row.authors,
      row.category,
      row.tag,
    ]
      .join(' ')
      .toLowerCase()
      .includes(term),
  )
})
const peopleCounts = computed(() => {
  const list = db.people || []
  const counts = { all: list.length, faculty: 0, student: 0, alumni: 0 }
  for (const p of list) counts[personCategory(p.status)]++
  return counts
})
const groupedPeople = computed(() => {
  const keysToShow =
    peopleFilter.value === 'all' ? ['faculty', 'student', 'alumni'] : [peopleFilter.value]
  return keysToShow.map((cat) => ({
    key: cat,
    ...roleGroups[cat],
    items: rows.value.filter((p) => personCategory(p.status) === cat),
  }))
})
const draftCategory = computed(() =>
  draft.value && section.value === 'people' ? personCategory(draft.value.status) : 'faculty',
)
function setDraftCategory(cat) {
  if (!draft.value || section.value !== 'people') return
  const allowed = roleGroups[cat]?.roles || roles
  if (!allowed.includes(draft.value.status)) draft.value.status = allowed[0]
}
function copy(obj) {
  return JSON.parse(JSON.stringify(obj))
}
function split(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
}
function clear() {
  error.value = ''
  notice.value = ''
}
async function work(action, success = '') {
  if (busy.value || uploading.value) return
  clear()
  busy.value = true
  try {
    await action()
    if (success) notice.value = success
  } catch (e) {
    error.value = e.message || '操作失败，请重试。'
  } finally {
    busy.value = false
  }
}
async function enter() {
  await work(async () => {
    await login(password.value)
    password.value = ''
    select('site')
  })
}
function mayLeave() {
  return !busy.value && !uploading.value && (!dirty.value || confirm('有未保存的修改，确定放弃吗？'))
}
function guard(event) {
  if (dirty.value) {
    event.preventDefault()
    event.returnValue = ''
  }
}
onBeforeRouteLeave(mayLeave)
onMounted(() => {
  if (loggedIn.value) edit(db.site)
  window.addEventListener('beforeunload', guard)
})
onUnmounted(() => window.removeEventListener('beforeunload', guard))
watch(loggedIn, (active) => {
  if (!active) {
    draft.value = null
    cropping.value = false
  }
})
function signOut() {
  if (!mayLeave()) return
  clear()
  logout()
  section.value = 'site'
  draft.value = null
}
function select(key) {
  if (loggedIn.value && draft.value && !mayLeave()) return
  clear()
  section.value = key
  cropping.value = false
  query.value = ''
  peopleFilter.value = 'all'
  draft.value = null
  if (key === 'site') edit(db.site)
  if (key === 'messages' && !isStatic.value) work(refreshMessages)
}
function edit(row, presetCategory = '') {
  clear()
  const key = section.value
  if (key !== 'site') window.scrollTo({ top: 0 })
  fresh.value = !row
  const date = new Date().toISOString().slice(0, 10)
  const defaultRole =
    presetCategory && roleGroups[presetCategory]
      ? roleGroups[presetCategory].roles[0]
      : peopleFilter.value !== 'all' && roleGroups[peopleFilter.value]
        ? roleGroups[peopleFilter.value].roles[0]
        : roles[0]
  const value = row
    ? copy(row)
    : {
        id: key + '-' + Date.now(),
        ...{
          people: { status: defaultRole, sortOrder: db.people.length + 1 },
          publications: { date, type: 'Conference', year: new Date().getFullYear() },
          news: { tag: 'NEWS', publishedTime: date },
          plog: { date, category: 'Research' },
        }[key],
      }
  if (key === 'site') {
    value.logo ||= {}
    value.slides ||= []
    value.directions = Array.from({ length: 3 }, (_, i) => {
      const d = value.directions?.[i] || { title: '', cnTitle: '', icon: 'brain' }
      return {
        ...d,
        items: (d.items || []).join('\n'),
        cnItems: (d.cnItems || []).join('\n'),
      }
    })
  }
  for (const [name, , type] of fields[key]) {
    if (type === 'lines') value[name] = (value[name] || []).join('\n')
  }
  draft.value = value
  original.value = JSON.stringify(value)
}
function submit() {
  if (cropping.value) {
    error.value = '请先确认裁剪或取消头像上传。'
    return
  }
  const key = section.value
  work(
    async () => {
      const value = copy(draft.value)
      for (const [name, label, type, required] of fields[key]) {
        if (type === 'lines') value[name] = split(value[name])
        if (required && !String(value[name] ?? '').trim()) throw new Error('请填写' + label)
      }
      if (key !== 'site' && (!/^[a-z0-9_.-]{1,100}$/i.test(value.id) || ['.', '..'].includes(value.id)))
        throw new Error('标识仅允许 1 至 100 个字母、数字、点、下划线或连字符。')
      if (fresh.value && db[key].some((row) => row.id === value.id))
        throw new Error('该 ID 已存在，请换一个。')
      if (key === 'publications' && !/^\d{4}$/.test(value.year)) throw new Error('请填写四位年份。')
      if (key === 'site') {
        value.slides = value.slides.filter((s) => s?.trim())
        if (!value.slides.length) throw new Error('至少需要一张首页轮播图。')
        for (const d of value.directions) {
          d.items = split(d.items)
          d.cnItems = split(d.cnItems)
        }
      }
      if (key === 'people') value.sortOrder = Number(value.sortOrder) || 0
      await save(key, value, fresh.value)
      if (key === 'site') edit(db.site)
      else draft.value = null
    },
    isStatic.value ? '已保存到当前浏览器，请导出 JSON 后提交至仓库。' : '已保存，公开页面已更新。',
  )
}
function erase(row) {
  if (confirm('确定永久删除「' + (row.title || row.subject || row.name) + '」吗？'))
    work(() => remove(section.value, row.id), '已删除。')
}
function resetDefaults() {
  if (!confirm('将清除本浏览器的全部站点草稿和未保存修改，恢复仓库默认数据。确定继续吗？')) return
  work(async () => {
    await resetDraft()
    draft.value = null
    select('site')
  }, '已恢复仓库默认数据。')
}
function exportData(key) {
  const data = key ? db[key] : Object.fromEntries(keys.map((k) => [k, db[k]]))
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = (key || 'lab-backup') + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}
function validBackup(data) {
  const text = (value) => typeof value === 'string' && value.trim()
  const lines = (values) => Array.isArray(values) && values.every(text)
  const site = data?.site
  if (
    !text(site?.name) ||
    !lines(site.slides) ||
    !site.slides.length ||
    !Array.isArray(site.directions) ||
    site.directions.length !== 3 ||
    !site.directions.every((d) => text(d?.title) && lines(d.items))
  )
    return false
  return keys.slice(1).every((key) => {
    const list = data[key]
    if (!Array.isArray(list)) return false
    const ids = new Set()
    for (const row of list) {
      if (
        !text(row?.id) ||
        !/^[a-z0-9_.-]{1,100}$/i.test(row.id) ||
        ['.', '..'].includes(row.id) ||
        ids.has(row.id)
      )
        return false
      ids.add(row.id)
      if (key === 'people') {
        if (
          !text(row.name) ||
          !text(row.status) ||
          !lines(row.projects ?? []) ||
          !lines(row.honors ?? []) ||
          !lines(row.achievements ?? []) ||
          !lines(row.cnAchievements ?? [])
        )
          return false
      } else if (!text(row.title)) return false
      if (
        key === 'publications' &&
        (!lines(row.authors) || !row.authors.length || !/^\d{4}$/.test(row.year))
      )
        return false
    }
    return true
  })
}
function importData(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file || !mayLeave()) return
  work(async () => {
    const raw = JSON.parse((await file.text()).replace(/^\uFEFF/, ''))
    const key = file.name.replace(/\.json$/i, '')
    const single = keys.includes(key)
    const data = single ? Object.fromEntries(keys.map((k) => [k, k === key ? raw : copy(db[k])])) : raw
    if (!validBackup(data))
      throw new Error('数据格式不符。请选择完整备份，或使用原文件名导入单个 JSON。')
    if (!confirm('即将替换' + (single ? labels[key] : '全部公开数据') + '，建议先导出备份。确认继续？'))
      return
    await restore(data)
    cropping.value = false
    draft.value = null
    if (section.value === 'site') edit(db.site)
    notice.value = '数据导入成功。'
  })
}
function ifBack() {
  if (!mayLeave()) return
  clear()
  cropping.value = false
  if (section.value === 'site') edit(db.site)
  else draft.value = null
}
const ModeInfo = () =>
  h('div', { class: 'mode' }, [
    h('strong', {}, isStatic.value ? '纯静态导出模式' : '后端实时保存模式'),
    h(
      'span',
      {},
      isStatic.value
        ? '修改仅保存在本浏览器，登录仅为编辑入口，不提供服务端保护。'
        : (mode.value === 'cloudflare-d1' ? 'Cloudflare D1' : '本地 JSON') + ' · 保存后生效',
    ),
  ])
</script>
<template>
  <main class="office" lang="zh-CN">
    <div
      class="sky"
      :style="
        db.site.banner
          ? {
              backgroundImage:
                'linear-gradient(100deg, #071831e8,#10294ab3),url(' + asset(db.site.banner) + ')',
            }
          : {}
      "
    >
      <div class="inner">
        <span class="eyebrow">{{ db.site.shortName }} &nbsp; / &nbsp; ADMIN</span>
        <div class="line">
          <h1>{{ loggedIn ? '内容管理' : '管理员登录' }}</h1>
          <button v-if="loggedIn" class="signout" @click="signOut">退出登录</button>
        </div>
      </div>
    </div>
    <div class="inner desk" :class="{ narrow: !loggedIn }">
      <form v-if="!loggedIn" class="panel signin" @submit.prevent="enter">
        <h2>登录管理后台</h2>
        <p class="muted">{{ db.site.name }}</p>
        <label
          >管理员密码<input
            type="password"
            v-model="password"
            autocomplete="current-password"
            placeholder="请输入密码"
            required
        /></label>
        <p role="alert" v-if="error" class="bad">{{ error }}</p>
        <button class="primary" :disabled="busy">{{ busy ? '正在登录…' : '登录' }}</button>
        <ModeInfo />
        <p v-if="isStatic || mode === 'express-file'" class="muted">
          本地默认密码：admin123（公网部署请设置环境变量 ADMIN_PASSWORD）
        </p>
      </form>
      <template v-else>
        <div class="line modebar">
          <ModeInfo />
          <button v-if="isStatic" :disabled="busy || uploading" @click="resetDefaults">
            恢复仓库默认数据
          </button>
          <details>
            <summary>导入 / 导出 JSON</summary>
            <div class="backup panel">
              <strong>公开数据备份</strong>
              <p class="muted">
                仅包含已保存的数据，不含留言和独立图片文件。完整备份或原文件名的单项 JSON 均可导入。
              </p>
              <div class="actions">
                <button class="primary" @click="exportData()">导出完整备份</button>
                <label class="filepick"
                  >导入数据<input type="file" accept=".json,application/json" @change="importData"
                /></label>
              </div>
              <div class="actions">
                <button v-for="k in keys" :key="k" @click="exportData(k)">{{ k }}.json ↓</button>
              </div>
            </div>
          </details>
        </div>
        <nav aria-label="管理模块">
          <button
            v-for="(label, k) in labels"
            :key="k"
            :class="{ active: k === section }"
            @click="select(k)"
          >
            {{ label }}
          </button>
        </nav>
        <section class="panel">
          <div class="line head">
            <h2>
              {{
                draft && section !== 'site'
                  ? (fresh ? '新增' : '编辑') +
                    { people: '成员', publications: '论文', news: '新闻', plog: '图片' }[section]
                  : labels[section]
              }}
            </h2>
            <div class="actions" v-if="!draft">
              <input type="search" aria-label="搜索" v-model="query" placeholder="搜索当前列表" />
              <template v-if="section === 'people'">
                <button class="teacher-btn" @click="edit(null, 'faculty')">＋ 新增教师</button>
                <button class="primary" @click="edit(null, 'student')">＋ 新增学生</button>
              </template>
              <button v-else-if="section !== 'messages'" class="primary" @click="edit()">＋ 新增</button>
              <button v-else-if="!isStatic" @click="work(refreshMessages)">刷新</button>
            </div>
            <div v-else class="actions">
              <button v-if="section !== 'site'" @click="ifBack">返回列表</button>
              <button type="submit" form="admin-editor" class="primary" :disabled="busy || uploading">
                保存修改
              </button>
            </div>
          </div>
          <div aria-live="polite" v-if="!draft || error || (notice && !dirty)">
            <p v-if="error" class="bad">{{ error }}</p>
            <p v-if="notice" class="good">{{ notice }}</p>
          </div>
          <form id="admin-editor" v-if="draft" :key="section" @submit.prevent="submit">
            <fieldset class="fields" :disabled="busy || uploading">
              <template v-if="section === 'site'">
                <h3>品牌标识</h3>
                <div class="logo-line full">
                  <label
                    v-for="(label, k) in { prefix: '前缀', highlight: '拱形字母', suffix: '后缀' }"
                    :key="k"
                  >
                    {{ label }}<input v-model="draft.logo[k]" />
                  </label>
                </div>
                <h3>基本信息</h3>
              </template>
              <label v-else class="full"
                >唯一标识 ID（保存后不可更改）
                <input
                  required
                  pattern="[A-Za-z0-9._\-]{1,100}"
                  v-model.trim="draft.id"
                  :readonly="!fresh"
                />
              </label>
              <template v-for="[name, label, type, required, onlyCategory] in fields[section]" :key="name">
                <template v-if="!onlyCategory || draftCategory === onlyCategory">
                  <AdminImage
                    v-if="type === 'image'"
                    v-model="draft[name]"
                    :square="name === 'avatar'"
                    :label="label"
                    @busy="uploading = $event"
                    @cropping="cropping = $event"
                  />
                  <div v-else-if="section === 'people' && name === 'status'" class="role-picker full">
                    <div class="role-tabs">
                      <span class="field-title">身份类别<span class="star"> *</span></span>
                      <div class="role-segment" role="group" aria-label="身份类别">
                        <button
                          v-for="(meta, cat) in roleGroups"
                          :key="cat"
                          type="button"
                          :class="['seg-btn', cat, { active: draftCategory === cat }]"
                          @click="setDraftCategory(cat)"
                        >
                          {{ meta.label }}
                        </button>
                      </div>
                      <small class="muted">{{ roleGroups[draftCategory].hint }}</small>
                    </div>
                    <label>
                      具体职称 / 学历<span class="star"> *</span>
                      <select v-model="draft.status" required>
                        <option v-for="opt in roleGroups[draftCategory].roles" :key="opt" :value="opt">
                          {{ roleNames[opt] || opt }}
                        </option>
                      </select>
                    </label>
                  </div>
                  <label v-else :class="{ full: ['long', 'lines'].includes(type) }">
                    {{ label }}<span v-if="required" class="star"> *</span>
                    <select v-if="Array.isArray(type)" v-model="draft[name]" :required="required">
                      <option v-for="opt in type" :key="opt" :value="opt">
                        {{ optionLabels[opt] || opt }}
                      </option>
                    </select>
                    <textarea
                      v-else-if="['long', 'lines'].includes(type)"
                      v-model="draft[name]"
                      :rows="['bibtex', 'content', 'abstract'].includes(name) ? 6 : 3"
                      :required="required"
                    />
                    <input v-else-if="type === 'check'" type="checkbox" v-model="draft[name]" />
                    <input v-else :type="type || 'text'" v-model="draft[name]" :required="required" />
                  </label>
                </template>
              </template>
              <template v-if="section === 'site'">
                <h3>首页轮播</h3>
                <div class="slide full" v-for="(_, i) in draft.slides" :key="i">
                  <AdminImage
                    v-model="draft.slides[i]"
                    :label="'轮播图 ' + (i + 1)"
                    @busy="uploading = $event"
                  />
                  <div class="actions">
                    <button
                      type="button"
                      v-if="i > 0"
                      @click="draft.slides.splice(i - 1, 0, ...draft.slides.splice(i, 1))"
                    >
                      上移
                    </button>
                    <button
                      type="button"
                      v-if="draft.slides.length > 1"
                      class="danger"
                      @click="draft.slides.splice(i, 1)"
                    >
                      移除
                    </button>
                  </div>
                </div>
                <div><button type="button" @click="draft.slides.push('')">＋ 添加轮播图</button></div>
                <h3>研究方向</h3>
                <template v-for="(d, i) in draft.directions" :key="i">
                  <label>方向 {{ i + 1 }}（英文）<input v-model="d.title" required /></label>
                  <label>方向 {{ i + 1 }}（中文）<input v-model="d.cnTitle" /></label>
                  <label class="full"
                    >图标<select v-model="d.icon">
                      <option v-for="(label, k) in icons" :value="k" :key="k">{{ label }}</option>
                    </select></label
                  >
                  <label>子方向（英文，每行一项）<textarea rows="3" v-model="d.items" /></label>
                  <label>子方向（中文，每行一项）<textarea rows="3" v-model="d.cnItems" /></label>
                </template>
              </template>
            </fieldset>
            <div class="savebar line">
              <div aria-live="polite">
                <span v-if="error" class="bad">{{ error }}</span>
                <span v-else-if="dirty" class="muted">有未保存的修改</span>
                <span v-else-if="notice" class="good">{{ notice }}</span>
              </div>
              <div class="actions">
                <button type="button" @click="ifBack">
                  {{ section === 'site' ? '重置表单' : '取消' }}
                </button>
                <button class="primary" :disabled="busy || uploading">
                  {{ uploading ? '图片处理中…' : busy ? '保存中…' : '保存修改' }}
                </button>
              </div>
            </div>
          </form>
          <template v-else-if="section === 'people'">
            <div class="people-filter" role="tablist" aria-label="按教师或学生筛选">
              <button
                type="button"
                :class="{ active: peopleFilter === 'all' }"
                @click="peopleFilter = 'all'"
              >
                全部 <span>{{ peopleCounts.all }}</span>
              </button>
              <button
                v-for="(meta, cat) in roleGroups"
                :key="cat"
                type="button"
                :class="[cat, { active: peopleFilter === cat }]"
                @click="peopleFilter = cat"
              >
                {{ meta.label }} <span>{{ peopleCounts[cat] }}</span>
              </button>
            </div>
            <div v-for="grp in groupedPeople" :key="grp.key" class="people-group">
              <div class="group-bar line">
                <div class="group-title">
                  <span :class="['role-badge', grp.key]">{{ grp.badge }}</span>
                  <h3>{{ grp.label }}</h3>
                  <small class="muted">共 {{ grp.items.length }} 人</small>
                </div>
                <button type="button" class="mini-add" @click="edit(null, grp.key)">
                  ＋ 添加{{ grp.badge }}
                </button>
              </div>
              <p v-if="!grp.items.length" class="group-empty">
                {{ query.trim() ? '当前搜索条件下暂无匹配成员' : `暂无${grp.label}，点击右上角「＋ 添加${grp.badge}」即可新增` }}
              </p>
              <article v-for="row in grp.items" :key="row.id" class="entry">
                <img
                  v-if="row.avatar"
                  :src="asset(row.avatar)"
                  alt=""
                  class="portrait"
                />
                <div class="summary">
                  <div class="name-line">
                    <strong>{{ row.cnName ? `${row.cnName} (${row.name})` : row.name }}</strong>
                    <span :class="['role-badge', grp.key]">{{ grp.badge }}</span>
                  </div>
                  <p class="muted">
                    {{
                      [
                        roleNames[row.status] || row.status,
                        row.grade,
                        grp.key === 'alumni' ? row.cnWorkplace || row.workplace : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    }}
                  </p>
                </div>
                <div class="actions">
                  <button @click="edit(row)">编辑</button>
                  <button class="danger" @click="erase(row)">删除</button>
                </div>
              </article>
            </div>
          </template>
          <template v-else>
            <p v-if="!rows.length" class="empty">
              {{
                isStatic && section === 'messages'
                  ? '静态模式不收集访客留言，请连接后端后查看。'
                  : busy
                    ? '正在加载…'
                    : '暂无匹配记录'
              }}
            </p>
            <article v-for="row in rows" :key="row.id" class="entry">
              <img
                v-if="row.avatar || row.image || row.figure"
                :src="asset(row.avatar || row.image || row.figure)"
                alt=""
                :class="{ portrait: row.avatar }"
              />
              <div class="summary">
                <strong>{{ row.subject || row.title || row.name }}</strong>
                <p class="muted">
                  {{
                    {
                      people: [roleNames[row.status] || row.status, row.grade],
                      publications: [row.venue, row.year],
                      news: [optionLabels[row.tag] || row.tag, row.publishedTime],
                      plog: [optionLabels[row.category] || row.category, row.date],
                      messages: [row.name, row.email, row.createdAt],
                    }[section]
                      .filter(Boolean)
                      .join(' · ')
                  }}
                </p>
                <p v-if="section === 'messages'" class="message">{{ row.message }}</p>
              </div>
              <div class="actions">
                <button
                  v-if="section === 'messages'"
                  @click="work(() => save('messages', { ...row, read: !row.read }))"
                >
                  {{ row.read ? '标为未读' : '标为已读' }}
                </button>
                <button v-else @click="edit(row)">编辑</button>
                <button class="danger" @click="erase(row)">删除</button>
              </div>
            </article>
          </template>
        </section>
      </template>
    </div>
  </main>
</template>
<style scoped>
.office {
  background: #f6f8fb;
  min-height: 100vh;
  color: #0c1e35;
  padding-bottom: 80px;
  line-height: 1.55;
  font-size: 15px;
  overflow-wrap: anywhere;
}
.inner {
  max-width: 1120px;
  width: 90%;
  margin: auto;
}
.sky {
  background: #102943 center 45% / cover;
  color: white;
  padding: 135px 0 75px;
}
.eyebrow {
  font-size: 13px;
  letter-spacing: 0.15em;
  font-weight: bold;
  color: #fff;
}
.line,
.actions,
.entry,
.slide,
.mode {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.line,
.slide {
  justify-content: space-between;
}
.office h1,
.office h2,
.office h3,
.office p {
  margin: 0;
  letter-spacing: normal;
}
.office h1 {
  font-size: clamp(29px, 3.2vw, 44px);
  color: white;
  margin-top: 6px;
}
.office h2 {
  font-size: 24px;
  color: #10243d;
}
.office h3 {
  font-size: 17px;
  padding: 18px 0 10px;
  border-bottom: 1px solid #e3e9f2;
}
.office h3:first-child {
  padding-top: 0;
}
.desk {
  margin-top: -38px;
}
.narrow {
  max-width: 470px;
}
.panel,
.modebar {
  background: white;
  border: 1px solid #e6ebf2;
  border-radius: 14px;
  box-shadow: 0 8px 32px #0c274308;
  padding: 32px;
}
.modebar {
  padding: 20px 28px;
}
.mode {
  font-size: 14px;
  color: #5b7088;
}
.mode strong {
  color: #1456b8;
}
.signin {
  padding: 40px;
}
.signin .mode {
  gap: 4px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid #e6ebf2;
  display: grid;
  font-size: 13px;
}
.signin label {
  display: block;
  margin-top: 26px;
}
.signin .primary {
  width: 100%;
  margin-top: 24px;
  padding: 13px;
}
.muted,
.empty {
  color: #627489;
  font-size: 14px;
}
.office p {
  margin-top: 5px;
}
.empty {
  text-align: center;
  padding: 60px 0;
}
.office button,
.filepick {
  display: inline-block;
  cursor: pointer;
  border: 1px solid #dae2ed;
  color: #1953ad;
  background: #fff;
  padding: 9px 16px;
  border-radius: 7px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  transition: 0.15s;
}
.office button:hover,
.filepick:hover {
  background: #eef4ff;
}
.office button:disabled {
  opacity: 0.5;
  cursor: wait;
}
.office .primary {
  background: #1664f2;
  color: white;
  border-color: transparent;
}
.office .primary:hover {
  background: #1255cd;
}
.office .signout {
  background: transparent;
  border-color: #ffffff78;
  color: white;
}
.office .signout:hover {
  background: #ffffff29;
}
.office nav {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 22px 0;
}
.office nav button {
  white-space: nowrap;
  background: transparent;
  border-color: transparent;
  color: #425774;
  font-size: 15px;
}
.office nav .active {
  background: #102943;
  color: white;
}
.head {
  margin-bottom: 24px;
}
.bad,
.office .danger {
  color: #bb3028;
}
.good {
  color: #006f4a;
}
.star {
  color: #f35a0b;
}
.office label {
  font-size: 14px;
  font-weight: 600;
  min-width: 0;
}
.office input:not([type='checkbox']),
.office textarea,
.office select {
  display: block;
  border-radius: 7px;
  padding: 11px 12px;
  width: 100%;
  border: 1px solid #d6dfe9;
  background: white;
  color: #193453;
  font: inherit;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
  margin-top: 6px;
}
.office input[readonly] {
  background: #f6f8fb;
  color: #5a6c80;
}
.office textarea {
  resize: vertical;
}
.office input[type='checkbox'] {
  margin-left: 10px;
  accent-color: #1664f2;
}
.office :is(input, textarea, select):focus {
  outline: 2px solid #1664f241;
  border-color: #1664f2;
}
.head .actions input[type='search'] {
  width: 190px;
  margin: 0;
  padding: 8px 12px;
}
.fields,
.logo-line {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  border: 0;
  min-width: 0;
  margin: 0;
  padding: 0;
}
.logo-line {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.full,
.fields h3 {
  grid-column: 1/-1;
}
.slide > section {
  flex: 1;
  min-width: min(260px, 100%);
}
.savebar {
  border-top: 1px solid #e2eaf3;
  margin-top: 28px;
  padding-top: 20px;
  background: transparent;
}
.savebar .actions {
  margin-left: auto;
}
.entry {
  gap: 20px;
  padding: 18px 0;
  border-top: 1px solid #e6ebf2;
}
.entry img {
  width: 100px;
  height: 65px;
  border-radius: 6px;
  object-fit: cover;
}
.entry .portrait {
  height: 62px;
  width: 62px;
  border-radius: 50%;
}
.summary {
  flex: 1;
  min-width: min(150px, 100%);
}
.message {
  white-space: pre-line;
}
details {
  position: relative;
}
summary {
  cursor: pointer;
  color: #1664f2;
  font-weight: 600;
}
.backup {
  position: absolute;
  z-index: 3;
  right: 0;
  top: 38px;
  width: min(400px, 80vw);
  box-shadow: 0 14px 46px #132d5321;
  padding: 22px;
}
.backup .actions {
  margin-top: 16px;
  gap: 8px;
}
.filepick {
  position: relative;
  overflow: hidden;
}
.office .filepick input[type='file'] {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
  margin: 0;
}
.filepick:focus-within {
  outline: 2px solid #1664f2;
}
.office .teacher-btn {
  background: #f35a0b;
  color: white;
  border-color: transparent;
}
.office .teacher-btn:hover {
  background: #d94d06;
}
.people-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 22px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e6ebf2;
}
.people-filter button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 999px;
  background: #f6f8fb;
  border-color: #e2eaf3;
  color: #425774;
  font-size: 14px;
}
.people-filter button span {
  font-size: 12px;
  padding: 1px 7px;
  border-radius: 999px;
  background: #e5ecf6;
  color: #324a67;
}
.people-filter button.active {
  background: #102943;
  border-color: #102943;
  color: white;
}
.people-filter button.active span {
  background: #ffffff2e;
  color: white;
}
.people-filter button.faculty.active {
  background: #f35a0b;
  border-color: #f35a0b;
}
.people-filter button.student.active {
  background: #1664f2;
  border-color: #1664f2;
}
.people-filter button.alumni.active {
  background: #187a5e;
  border-color: #187a5e;
}
.people-group + .people-group {
  margin-top: 28px;
}
.group-bar {
  padding: 10px 14px;
  border-radius: 10px;
  background: #f7f9fc;
  border: 1px solid #e6ebf2;
  margin-bottom: 4px;
}
.group-title,
.name-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.office .group-title h3 {
  border: 0;
  padding: 0;
  font-size: 16px;
}
.office .mini-add {
  padding: 5px 12px;
  font-size: 13px;
}
.group-empty {
  color: #6b7d93;
  font-size: 14px;
  padding: 18px 14px;
}
.role-badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  padding: 2px 9px;
  border-radius: 999px;
}
.role-badge.faculty {
  background: #fff1e8;
  color: #c94704;
  border: 1px solid #ffd1b8;
}
.role-badge.student {
  background: #edf3ff;
  color: #1456b8;
  border: 1px solid #cadcff;
}
.role-badge.alumni {
  background: #eaf7f2;
  color: #156e54;
  border: 1px solid #bfe6d7;
}
.role-picker {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  padding: 16px;
  border-radius: 10px;
  background: #f7f9fc;
  border: 1px solid #e2eaf3;
}
.role-tabs {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.field-title {
  font-size: 14px;
  font-weight: 600;
  color: #0c1e35;
}
.role-segment {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.office .seg-btn {
  padding: 8px 14px;
  font-size: 14px;
  background: white;
  color: #3c506b;
  border-color: #d6dfe9;
}
.office .seg-btn.faculty.active {
  background: #f35a0b;
  border-color: #f35a0b;
  color: white;
}
.office .seg-btn.student.active {
  background: #1664f2;
  border-color: #1664f2;
  color: white;
}
.office .seg-btn.alumni.active {
  background: #187a5e;
  border-color: #187a5e;
  color: white;
}
@media (max-width: 760px) {
  .fields,
  .role-picker {
    grid-template-columns: 1fr;
  }
  .panel,
  .modebar {
    padding: 20px;
  }
  .desk {
    width: 92%;
  }
  .entry {
    gap: 12px;
  }
  .entry .actions {
    margin-left: auto;
  }
  .logo-line,
  .actions {
    gap: 8px;
  }
  .office nav {
    padding: 15px 0;
    gap: 2px;
  }
  .office nav button {
    padding: 8px 11px;
  }
  .office .head input[type='search'] {
    flex: 1;
    min-width: 110px;
  }
  .head .actions {
    width: 100%;
  }
  .modebar details {
    width: 100%;
  }
  .backup {
    width: 100%;
    padding: 16px;
  }
  .mode {
    gap: 6px;
  }
  .sky {
    padding-top: 106px;
  }
}
</style>
