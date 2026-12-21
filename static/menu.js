const $ = (id) => document.getElementById(id);

// Loading screen: once per browser tab, tap to skip.
(() => {
  const splash = $("splash");
  const close = () => {
    splash.classList.add("out");
    setTimeout(() => splash.remove(), 450);
    sessionStorage.setItem("islo-seen", "1");
  };
  if (sessionStorage.getItem("islo-seen")) return splash.remove();
  splash.addEventListener("click", close);
  splash.addEventListener("keydown", close);
  setTimeout(close, 2300);
})();

(async () => {
  const { menu, extras, maxQty } = await (await fetch("/api/menu")).json();
  const sheet = $("custom"), cartSheet = $("cart");
  let pizza, qty;

  const size = () => document.querySelector("input[name=size]:checked").value;
  const chosen = () => [...document.querySelectorAll("input[name=extra]:checked")]
    .map((box) => extras.find((e) => e.id === box.value));
  const unit = () => pizza[size()] + chosen().reduce((sum, e) => sum + e[size()], 0);

  function option(type, name, value, label, price, checked) {
    const wrap = document.createElement("label");
    const input = Object.assign(document.createElement("input"), { type, name, value, checked });
    const span = document.createElement("span");
    span.textContent = label;
    const cost = document.createElement("b");
    cost.textContent = price;
    wrap.append(input, span, cost);
    return wrap;
  }

  function extraOptions() {
    const picked = chosen().map((e) => e.id);
    $("c-extras").querySelectorAll("label").forEach((n) => n.remove());
    $("c-extras").append(...extras.map((e) =>
      option("checkbox", "extra", e.id, e.name, `+ S/ ${e[size()]}`, picked.includes(e.id))));
  }

  function refresh() {
    $("c-qty").textContent = qty;
    $("c-add").textContent = `Agregar · S/ ${unit() * qty}`;
  }

  function open(id) {
    pizza = menu.find((p) => p.id === id);
    qty = 1;
    $("c-form").reset();
    $("c-name").textContent = pizza.name;
    $("c-desc").textContent = pizza.desc;
    const sizes = $("c-sizes");
    sizes.querySelectorAll("label").forEach((n) => n.remove());
    sizes.append(option("radio", "size", "slice", "Slice", `S/ ${pizza.slice}`, true));
    if (pizza.pie) sizes.append(option("radio", "size", "pie", "Pie entero 18″ (8 slices)", `S/ ${pizza.pie}`, false));
    $("c-extras").querySelectorAll("label").forEach((n) => n.remove());
    extraOptions();
    refresh();
    sheet.showModal();
    sheet.scrollTop = 0;
  }

  function paint() {
    const items = Cart.get();
    $("bar").hidden = !items.length;
    $("bar-count").textContent = Cart.count(items);
    $("bar-total").textContent = `S/ ${Cart.total(items)}`;
    $("k-total").textContent = `S/ ${Cart.total(items)}`;
    Cart.render($("k-lines"), items, (index) => {
      items.splice(index, 1);
      Cart.set(items);
      paint();
      if (!items.length) cartSheet.close();
    });
  }

  document.querySelectorAll(".it").forEach((b) => (b.onclick = () => open(b.dataset.id)));
  $("c-sizes").onchange = () => { extraOptions(); refresh(); };
  $("c-extras").onchange = refresh;
  $("c-less").onclick = () => { qty = Math.max(1, qty - 1); refresh(); };
  $("c-more").onclick = () => { qty = Math.min(maxQty, qty + 1); refresh(); };
  $("c-close").onclick = () => sheet.close();
  $("k-close").onclick = () => cartSheet.close();
  $("bar").onclick = () => cartSheet.showModal();
  for (const d of [sheet, cartSheet]) d.addEventListener("click", (e) => { if (e.target === d) d.close(); });

  $("c-form").onsubmit = (event) => {
    event.preventDefault();
    const picked = chosen();
    const items = Cart.get();
    items.push({
      pizza: pizza.id, name: pizza.name, size: size(),
      sizeLabel: size() === "pie" ? "Pie 18″" : "Slice",
      extras: picked.map((e) => e.id), extraNames: picked.map((e) => e.name),
      note: $("c-note").value.trim(), qty, unit: unit(),
    });
    Cart.set(items);
    paint();
    sheet.close();
  };
  paint();
  window.addEventListener("pageshow", paint);
})();
