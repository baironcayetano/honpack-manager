export function setupLayout() {
  const menuBtns = document.querySelectorAll('[data-menu-action]');
  const asideEl = document.querySelector("aside");

  if (!menuBtns) return;

  menuBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.menuAction === "close-menu") {
          btn.classList.add("hide");
          document.querySelector('[data-menu-action="open-menu"]').classList.remove("hide");
          asideEl.classList.add("hide");
      } else {
          btn.classList.add("hide");
          document.querySelector('[data-menu-action="close-menu"]').classList.remove("hide");
          asideEl.classList.remove("hide");
      }
     })
  })

}
