// Cart kept in the browser; the server re-prices everything at checkout.
const Cart = {
  key: "islo-cart",
  get() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; }
  },
  set(items) { localStorage.setItem(this.key, JSON.stringify(items)); },
  clear() { localStorage.removeItem(this.key); },
  total(items) { return items.reduce((sum, i) => sum + i.unit * i.qty, 0); },
  count(items) { return items.reduce((sum, i) => sum + i.qty, 0); },
  // Draws the lines; with onRemove, each gets a remove button.
  render(list, items, onRemove) {
    list.replaceChildren(...items.map((item, index) => {
      const li = document.createElement("li");
      const text = document.createElement("span");
      text.textContent = `${item.qty}× ${item.name} `;
      const small = document.createElement("small");
      small.textContent = [item.sizeLabel, ...item.extraNames, item.note && `“${item.note}”`].filter(Boolean).join(" · ");
      text.append(small);
      const price = document.createElement("span");
      price.textContent = `S/ ${item.unit * item.qty}`;
      if (onRemove) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "remove";
        button.textContent = "Quitar";
        button.onclick = () => onRemove(index);
        price.append(button);
      }
      li.append(text, price);
      return li;
    }));
  },
};
