export function initRouter(onRoute) {
  const buttons = [...document.querySelectorAll("[data-route]")];
  function navigate(route) {
    const allowed = ["home", "search", "settings"];
    const next = allowed.includes(route) ? route : "home";
    document.querySelectorAll(".route").forEach(element => element.classList.toggle("active", element.id === `route-${next}`));
    buttons.forEach(button => button.classList.toggle("active", button.dataset.route === next));
    document.body.dataset.route = next;
    history.replaceState(null, "", `#${next}`);
    onRoute?.(next);
  }
  buttons.forEach(button => button.addEventListener("click", () => navigate(button.dataset.route)));
  window.addEventListener("hashchange", () => navigate(location.hash.slice(1)));
  navigate(location.hash.slice(1) || "home");
  return navigate;
}
