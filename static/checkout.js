const form = document.getElementById("pay-form");
const items = Cart.get();
const fee = Number(form.dataset.fee);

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

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = document.getElementById("send");
  const error = document.getElementById("error");
  button.disabled = true;
  error.textContent = "";
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), items }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    Cart.clear();
    location.href = `/pedido/${result.code}`;
  } catch (problem) {
    error.textContent = problem.message || "No se pudo enviar. Intenta otra vez.";
    button.disabled = false;
  }
});
