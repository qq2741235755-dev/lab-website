import { ref, computed } from "vue";

const storageKey = "ailab:lang";

function detectInitialLocale() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "zh" || saved === "en") return saved;
  } catch {}
  return "zh";
}

export const locale = ref(detectInitialLocale());
export const isZh = computed(() => locale.value === "zh");

function syncHtmlLang(lang) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }
}
syncHtmlLang(locale.value);

export function setLocale(lang) {
  const next = lang === "zh" ? "zh" : "en";
  locale.value = next;
  syncHtmlLang(next);
  try {
    localStorage.setItem(storageKey, next);
  } catch {}
}

export function toggleLocale() {
  setLocale(locale.value === "zh" ? "en" : "zh");
}

const dict = {
  en: {
    nav: {
      Home: "Home",
      People: "People",
      Publication: "Publication",
      Plog: "Plog",
      Contact: "Contact",
      "Contact Us": "Contact Us",
      Admin: "Admin",
      PersonalPage: "PersonalPage",
      toggleMenu: "Toggle navigation",
      switchLang: "Switch to Chinese",
    },
    home: {
      aboutUs: "About Us",
      news: "News",
      prevSlide: "Previous slide",
      nextSlide: "Next slide",
      slide: "Slide",
      closeNews: "Close news",
    },
    people: {
      faculty: "Faculty",
      currentStudents: "Current Students",
      graduatedStudents: "Graduated Students",
      searchPlaceholder: "Search people",
      noMatch: "No matching members.",
      clearSearch: "Clear search",
      personalPage: "Personal page",
      googleScholar: "Google Scholar",
      email: "Email",
    },
    roles: {
      Professor: "Professor",
      "Associate Professor": "Associate Professor",
      "Assistant Professor": "Assistant Professor",
      "Ph.D. Student": "Ph.D. Student",
      "Master Student": "Master Student",
      Undergraduate: "Undergraduate",
      "Graduated Student": "Graduated Student",
    },
    personal: {
      eyebrow: "MY INTRO",
      aboutMe: "About Me",
      name: "Name",
      title: "Title",
      grade: "Grade",
      workplace: "Workplace",
      notSpecified: "Not specified",
      email: "Email",
      researchArea: "Research Area",
      bio: "Bio",
      contact: "Contact",
      googleScholar: "Google Scholar",
      homepage: "Homepage",
      achievements: "Achievements",
      noAchievements: "No achievements listed yet.",
      publications: "Publications",
      projectsHonors: "Projects & Honors",
      notFound: "Member not found",
      backToPeople: "Back to People",
    },
    pubs: {
      heading: "Publications",
      tab: "Tab",
      list: "List",
      searchPlaceholder: "Search titles, authors, venues…",
      allYears: "All years",
      allTypes: "All types",
      Conference: "Conference",
      Journal: "Journal",
      empty: "No publications found.",
      clearFilters: "Clear filters",
      link: "Link",
      cite: "Cite",
      copyBibtex: "Copy BibTeX",
      copied: "Copied",
      copyManual: "Select and copy the text above",
      closeCitation: "Close citation",
    },
    plog: {
      lifePrefix: "Life",
      lifeIn: "in",
      home: "Home",
      plog: "Plog",
      empty: "No photos in this category yet.",
      prevPhoto: "Previous photo",
      nextPhoto: "Next photo",
      closePreview: "Close preview",
      view: "View",
      categories: {
        All: "All",
        Research: "Research",
        Entertainment: "Entertainment",
        Party: "Party",
        Scenery: "Scenery",
        Others: "Others",
      },
    },
    tags: {
      AWARD: "AWARD",
      PAPER: "PAPER",
      EVENT: "EVENT",
      NEWS: "NEWS",
    },
    contact: {
      findUs: "Find Us",
      additionalInfo: "Additional information",
      phoneNumber: "Phone number",
      sendEmail: "Send email",
      labAddress: "Lab address",
      joinUs: "Join us",
      contactUs: "Contact Us",
      fillForm: "Fill out the form.",
      intro: "Hope we can cooperate happily and create better things!",
      name: "Name",
      email: "Email",
      subject: "Subject",
      message: "Message",
      send: "SEND MESSAGE",
      sending: "SENDING…",
      incomplete: "Please complete all fields before sending.",
      sent: "Thank you. We received your message.",
      staticNotice: "This site uses email for inquiries. Your message has not been sent yet.",
      openEmailApp: "Open your email app to send it",
      orWriteTo: "or write to",
      sendFailed: "We could not send your message. Please try again or contact us by email.",
      sendByEmailInstead: "Send by email instead",
    },
    footer: {
      contactUs: "Contact Us",
      ourAddress: "Our Address",
      explore: "Explore / Follow Us",
    },
  },
  zh: {
    nav: {
      Home: "首页",
      People: "团队成员",
      Publication: "论文成果",
      Plog: "团队相册",
      Contact: "联系我们",
      "Contact Us": "联系我们",
      Admin: "管理后台",
      PersonalPage: "个人主页",
      toggleMenu: "切换导航菜单",
      switchLang: "Switch to English",
    },
    home: {
      aboutUs: "关于我们",
      news: "新闻动态",
      prevSlide: "上一张",
      nextSlide: "下一张",
      slide: "轮播图",
      closeNews: "关闭新闻",
    },
    people: {
      faculty: "指导教师",
      currentStudents: "在读学生",
      graduatedStudents: "毕业校友",
      searchPlaceholder: "搜索姓名、方向或年级…",
      noMatch: "未找到匹配的成员。",
      clearSearch: "清除搜索",
      personalPage: "个人主页",
      googleScholar: "谷歌学术",
      email: "发送邮件",
    },
    roles: {
      Professor: "教授",
      "Associate Professor": "副教授",
      "Assistant Professor": "助理教授",
      "Ph.D. Student": "博士研究生",
      "Master Student": "硕士研究生",
      Undergraduate: "本科生",
      "Graduated Student": "毕业生",
    },
    personal: {
      eyebrow: "个人简介",
      aboutMe: "关于我",
      name: "姓名",
      title: "职称 / 身份",
      grade: "年级 / 届别",
      workplace: "工作单位",
      notSpecified: "暂未填写",
      email: "电子邮箱",
      researchArea: "研究方向",
      bio: "个人简介",
      contact: "联系我",
      googleScholar: "谷歌学术",
      homepage: "个人主页",
      achievements: "成果",
      noAchievements: "暂未填写成果",
      publications: "发表论文",
      projectsHonors: "科研项目与荣誉",
      notFound: "未找到该成员",
      backToPeople: "返回团队成员",
    },
    pubs: {
      heading: "论文成果",
      tab: "卡片视图",
      list: "列表视图",
      searchPlaceholder: "搜索论文标题、作者、期刊会议…",
      allYears: "全部年份",
      allTypes: "全部类型",
      Conference: "会议论文",
      Journal: "期刊论文",
      empty: "未找到匹配的论文。",
      clearFilters: "清空筛选",
      link: "链接",
      cite: "引用",
      copyBibtex: "复制 BibTeX",
      copied: "已复制",
      copyManual: "请手动选中上方文本复制",
      closeCitation: "关闭引用弹窗",
    },
    plog: {
      lifePrefix: "精彩生活",
      lifeIn: "·",
      home: "首页",
      plog: "团队相册",
      empty: "该分类下暂无照片。",
      prevPhoto: "上一张",
      nextPhoto: "下一张",
      closePreview: "关闭预览",
      view: "查看大图",
      categories: {
        All: "全部",
        Research: "科研日常",
        Entertainment: "文娱活动",
        Party: "聚会庆祝",
        Scenery: "风景记录",
        Others: "其他",
      },
    },
    tags: {
      AWARD: "获奖",
      PAPER: "论文",
      EVENT: "活动",
      NEWS: "动态",
    },
    contact: {
      findUs: "找到我们",
      additionalInfo: "联系方式",
      phoneNumber: "联系电话",
      sendEmail: "电子邮箱",
      labAddress: "实验室地址",
      joinUs: "加入我们",
      contactUs: "联系我们",
      fillForm: "在线留言",
      intro: "期待与您交流合作，共创佳绩！",
      name: "您的姓名",
      email: "电子邮箱",
      subject: "留言主题",
      message: "留言内容",
      send: "发送留言",
      sending: "发送中…",
      incomplete: "请完整填写所有字段后再提交。",
      sent: "感谢留言，我们已收到您的消息。",
      staticNotice: "当前为纯静态模式，在线表单尚未直接入库。",
      openEmailApp: "点击直接唤起邮件客户端发送",
      orWriteTo: "或发送邮件至",
      sendFailed: "消息发送失败，请重试或直接发邮件联系我们。",
      sendByEmailInstead: "改用邮件发送",
    },
    footer: {
      contactUs: "联系我们",
      ourAddress: "实验室地址",
      explore: "快捷导航",
    },
  },
};

export function t(path) {
  const parts = path.split(".");
  let cur = dict[locale.value];
  for (const part of parts) cur = cur?.[part];
  if (cur !== undefined) return cur;
  let fallback = dict.en;
  for (const part of parts) fallback = fallback?.[part];
  return fallback ?? path;
}

export function pick(obj, enKey, zhKey) {
  if (!obj) return "";
  if (locale.value === "zh") return obj[zhKey] || obj[enKey] || "";
  return obj[enKey] || obj[zhKey] || "";
}

export function pickList(obj, enKey, zhKey) {
  if (!obj) return [];
  const en = Array.isArray(obj[enKey]) ? obj[enKey].filter(Boolean) : [];
  const zh = Array.isArray(obj[zhKey]) ? obj[zhKey].filter(Boolean) : [];
  if (locale.value === "zh") return zh.length ? zh : en;
  return en.length ? en : zh;
}

export function localizeRole(status) {
  if (!status) return "";
  return dict[locale.value]?.roles?.[status] || status;
}

export function localizeTag(tag) {
  if (!tag) return "";
  return dict[locale.value]?.tags?.[tag] || tag;
}

export function localizeCategory(cat) {
  if (!cat) return "";
  return dict[locale.value]?.plog?.categories?.[cat] || cat;
}

export function memberShortName(person) {
  if (!person) return "";
  return locale.value === "zh" ? person.cnName || person.name : person.name;
}

export function memberFullName(person) {
  if (!person) return "";
  if (locale.value === "zh") {
    return person.cnName ? `${person.cnName} (${person.name})` : person.name;
  }
  return person.cnName ? `${person.name} (${person.cnName})` : person.name;
}
