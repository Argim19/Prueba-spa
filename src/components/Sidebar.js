import { removeSession } from "@/utils";
import { navigateTo } from "@/router/router";

export default function Sidebar() {
  setTimeout(() => {
    document.querySelector("#logoutBtn")?.addEventListener("click", () => {
      removeSession();
      navigateTo("/");
    });

    document.querySelectorAll("[data-link]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const targetPath = link.getAttribute("href");
        navigateTo(targetPath);
      });
    });
  });

  return `
    <aside class="w-64 bg-slate-900 text-white h-screen p-5">
      <h2 class="text-2xl font-bold mb-8">Riwi Cine</h2>

      <nav class="flex flex-col gap-4">
        <a href="/home" class="px-3 py-2 bg-slate-800 rounded-xl hover:bg-slate-700 " data-link>
          Home
        </a>

        <button
          id="logoutBtn"
          class="text-left cursor-pointer text-red-400 hover:text-white  px-3 py-2 rounded-xl  mt-auto"
        >
          Cerrar sesión
        </button>
      </nav>
    </aside>
  `;
}
