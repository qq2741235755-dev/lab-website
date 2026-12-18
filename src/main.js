import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import "@fontsource-variable/source-sans-3";
import "./style.css";
import App from "./App.vue";
import { init } from "./api/client.js";
const views = import.meta.glob([
  "./*.vue",
  "!./App.vue",
  "!./SiteHeader.vue",
  "!./AdminImage.vue",
  "!./PaperList.vue",
]);
const pages = [
  ["/", "Home", "Home"],
  ["/people", "People", "People"],
  ["/personal-page", "Personal", "PersonalPage"],
  ["/publications", "Publications", "Publication"],
  ["/plog", "Plog", "Plog"],
  ["/contact-us", "Contact", "Contact Us"],
  ["/admin", "Admin", "Admin"],
];
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...pages.map(([path, file, name]) => ({
      path,
      name,
      component: views[`./${file}.vue`],
    })),
    {
      path: "/people/:id",
      name: "Profile",
      component: () => import("./Personal.vue"),
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior: (to, from, saved) => saved || { top: 0 },
});
init()
  .then(async () => {
    const app = createApp(App).use(router);
    await router.isReady();
    app.mount("#app");
  })
  .catch(
    () =>
      (document.querySelector("#app").innerHTML =
        '<p style="padding:5vw">Unable to load the site. Check public/data/*.json and the base path. <a href="">Retry</a></p>'),
  );
