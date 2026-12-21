// Static version: no server. The order is checked and saved in this browser.
const form = document.getElementById("pay-form");
const items = Cart.get();
const fee = DATA.fee;

function priceLine(raw) {
  const pizza = DATA.menu.find((p) => p.id === raw.pizza);
  const size = raw.size;
  if (!pizza || size !== "pie") throw new Error("Ese producto no está en la carta.");
  if (!Number.isInteger(raw.qty) || raw.qty < 1 || raw.qty > DATA.maxQty) throw new Error("Cantidad no válida.");
  const extras = DATA.extras.filter((e) => (raw.extras || []).includes(e.id));
  const unit = pizza[size] + extras.reduce((sum, e) => sum + e[size], 0);
  return {
    name: pizza.name, size: "Pie 18″", extras: extras.map((e) => e.name),
    note: String(raw.note || "").slice(0, 140), qty: raw.qty, total: unit * raw.qty,
  };
}

function paint() {
  const delivery = form.elements.mode.value === "delivery";
  document.getElementById("addr").hidden = !delivery;
  form.elements.address.required = delivery;
  Cart.render(document.getElementById("lines"), items);
  document.getElementById("total").textContent = `S/ ${Cart.total(items) + (delivery ? fee : 0)}`;
}

if (!items.length) {
  form.hidden = true;
  document.getElementById("empty").hidden = false;
}
form.addEventListener("change", paint);
paint();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const error = document.getElementById("error");
  const data = Object.fromEntries(new FormData(form));
  try {
    const lines = items.map(priceLine);
    const phone = String(data.phone || "").replace(/\D/g, "");
    const name = String(data.name || "").trim().slice(0, 60);
    const delivery = data.mode === "delivery";
    const address = String(data.address || "").trim().slice(0, 160);
    if (!name) throw new Error("Escribe tu nombre.");
    if (phone.length < 9 || phone.length > 12) throw new Error("Escribe un celular de 9 dígitos.");
    if (delivery && !address) throw new Error("Escribe la dirección de entrega.");
    if (!DATA.payments[data.pay] || !DATA.slots.includes(data.slot)) throw new Error("Revisa la hora y la forma de pago.");
    const orderFee = delivery ? fee : 0;
    const code = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    const orders = JSON.parse(localStorage.getItem("islo-orders") || "{}");
    orders[code] = {
      code, created: Date.now(), name, mode: delivery ? "delivery" : "pickup", address: delivery ? address : "",
      slot: data.slot, pay: DATA.payments[data.pay], lines, fee: orderFee,
      total: lines.reduce((sum, l) => sum + l.total, 0) + orderFee,
    };
    localStorage.setItem("islo-orders", JSON.stringify(orders));
    Cart.clear();
    location.href = `/pedido?c=${code}`;
  } catch (problem) {
    error.textContent = problem.message;
  }
});
