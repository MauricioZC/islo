const code = new URLSearchParams(location.search).get("c");
const order = (JSON.parse(localStorage.getItem("islo-orders") || "{}"))[code];
const $ = (id) => document.getElementById(id);

if (!order) {
  $("missing").hidden = false;
} else {
  $("found").hidden = false;
  const steps = [...DATA.stages, DATA.last[order.mode]];
  const stepIndex = () => {
    const seconds = (Date.now() - order.created) / 1000;
    const times = [...DATA.stages.map((s) => s.at), DATA.lastAt];
    return times.reduce((now, at, i) => (seconds >= at ? i : now), 0);
  };

  $("eyebrow").textContent = `Pedido ${order.code} · ${order.slot}`;
  $("steps").replaceChildren(...steps.map((s) => Object.assign(document.createElement("li"), { textContent: s.title })));
  $("lines").replaceChildren(...[...order.lines.map((l) => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = `${l.qty}× ${l.name} `;
    const small = document.createElement("small");
    small.textContent = [l.size, ...l.extras, l.note && `“${l.note}”`].filter(Boolean).join(" · ");
    text.append(small);
    const price = document.createElement("span");
    price.textContent = `S/ ${l.total}`;
    li.append(text, price);
    return li;
  }), ...(order.fee ? [(() => {
    const li = document.createElement("li");
    li.innerHTML = "<span>Delivery</span><span></span>";
    li.lastChild.textContent = `S/ ${order.fee}`;
    return li;
  })()] : [])]);
  $("total").textContent = `S/ ${order.total}`;
  $("hint").textContent = [order.name, order.pay, order.address].filter(Boolean).join(" · ");
  $("scene").dataset.mode = order.mode;

  const paint = () => {
    const now = stepIndex();
    [...$("steps").children].forEach((li, i) => { li.className = i < now ? "done" : i === now ? "now" : ""; });
    $("scene").dataset.scene = now;
    $("now").textContent = steps[now].title;
    $("detail").textContent = steps[now].detail;
    return now === steps.length - 1;
  };
  if (!paint()) {
    const timer = setInterval(() => { if (paint()) clearInterval(timer); }, 1000);
  }
}
