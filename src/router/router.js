import loginView from "@/views/loginView";
import homeView from "@/views/homeView";
import { isAuthenticated } from "@/utils";

import { homeController } from "@/controllers/home.controller";

const routes = {
  "/": loginView,
  "/home": homeView,
};

export const navigateTo = (path) => {
  history.pushState({}, "", path);
  router();
};

export const router = async () => {
  const app = document.querySelector("#app");
  let path = window.location.pathname;

  if (path === "/home" && !isAuthenticated()) {
    path = "/";
    history.replaceState({}, "", "/");
  }
  if (path === "/" && isAuthenticated()) {
    path = "/home";
    history.replaceState({}, "", "/home");
  }

  const view = routes[path] || loginView;
  app.innerHTML = view();

  if (path === "/home") {
    await homeController();
  }
};

window.addEventListener("popstate", router);
