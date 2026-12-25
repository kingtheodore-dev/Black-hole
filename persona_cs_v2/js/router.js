export function initRouter(onRoute) {
  const buttons = [...document.querySelectorAll("[data-route]")];
  function navigate(route) {
    const allowed = ["home", "search", "settings"];
    const next = allowed.includes(route) ? route : "home";
    document.querySelectorAll(".route").forEach(el => el.classList.toggle("active", el.id === `route-${next}`));
    buttons.forEach(btn => btn.classList.toggle("active", btn.dataset.route === next));
    document.body.dataset.route = next;
    history.replaceState(null, "", `#${next}`);
    onRoute?.(next);
  }
  buttons.forEach(btn => btn.addEventListener("click", () => navigate(btn.dataset.route)));
  window.addEventListener("hashchange", () => navigate(location.hash.slice(1)));
  navigate(location.hash.slice(1) || "home");
  return navigate;
}
