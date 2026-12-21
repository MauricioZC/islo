"""ISLO NY Slice - website mockup. Run: python app.py  ->  http://127.0.0.1:5000

Orders live in memory (they reset on restart), payment is pretend, and the
tracker advances by itself based on how long ago the order was placed.
"""
import os
import secrets
import time

from flask import Flask, abort, jsonify, render_template, request

app = Flask(__name__)

# Flavors and prices come from the website guide. pie=None: sold by the slice only.
MENU = [
    {"id": "cheese", "name": "Cheese", "desc": "Tomate, mozzarella, grana y orégano.", "slice": 9, "pie": 58},
    {"id": "margherita", "name": "Margherita", "desc": "Mozzarella fresca, albahaca, aceite de oliva.", "slice": 11, "pie": 66},
    {"id": "pepperoni", "name": "Pepperoni", "desc": "Pepperoni en copita sobre mozzarella.", "slice": 11, "pie": 68},
    {"id": "white", "name": "White", "desc": "Ricotta, mozzarella y ajo. Sin salsa.", "slice": 12, "pie": 72},
    {"id": "vodka", "name": "Vodka", "desc": "Salsa de tomate y vodka, ají molido.", "slice": 12, "pie": 74},
    {"id": "grandma", "name": "Grandma", "desc": "Cuadrada, masa fina, tomate encima.", "slice": 12, "pie": None},
]

# PLACEHOLDERS (not in the guide): extras and delivery fee.
EXTRAS = [
    {"id": "mozza", "name": "Extra mozzarella", "slice": 2, "pie": 10},
    {"id": "pep", "name": "Pepperoni", "slice": 3, "pie": 12},
    {"id": "champi", "name": "Champiñones", "slice": 2, "pie": 8},
    {"id": "aceituna", "name": "Aceitunas", "slice": 2, "pie": 8},
    {"id": "albahaca", "name": "Albahaca fresca", "slice": 1, "pie": 4},
    {"id": "miel", "name": "Miel picante", "slice": 1, "pie": 5},
]
DELIVERY_FEE = 8
MAX_QTY = 20
SLOTS = ["Lo antes posible", "13:00", "14:00", "19:00", "20:00", "21:00"]
PAYMENTS = {"yape": "Yape / Plin", "card": "Tarjeta", "cash": "Al recibir"}

# (seconds after ordering, title, detail)
STAGES = [
    (0, "Registrado", "Recibimos tu pedido."),
    (4, "Aprobado", "Pago confirmado. Va a cocina."),
    (8, "Preparando", "Estiramos la masa y armamos tu pizza."),
    (15, "En el horno", "Borde crujiente en camino."),
    (22, "Reposando", "Un minuto para que el queso asiente."),
    (28, None, None),  # last step depends on pickup / delivery
]
LAST = {
    "pickup": ("Listo para recoger", "Pasa por el mostrador con tu código."),
    "delivery": ("En camino", "Tu pedido va hacia ti. Caliente, no inclinar."),
}

ORDERS = {}


def price_line(raw):
    """Price one cart line on the server; the browser's prices are never trusted."""
    pizza = next((p for p in MENU if p["id"] == raw.get("pizza")), None)
    size = raw.get("size")
    qty = raw.get("qty")
    if not pizza or size not in ("slice", "pie") or pizza[size] is None:
        raise ValueError("Ese producto no está en la carta.")
    if not isinstance(qty, int) or not 1 <= qty <= MAX_QTY:
        raise ValueError("Cantidad no válida.")
    wanted = raw.get("extras") or []
    extras = [e for e in EXTRAS if e["id"] in wanted]
    unit = pizza[size] + sum(e[size] for e in extras)
    return {
        "name": pizza["name"],
        "size": "Slice" if size == "slice" else "Pie 18″",
        "extras": [e["name"] for e in extras],
        "note": str(raw.get("note") or "")[:140],
        "qty": qty,
        "total": unit * qty,
    }


@app.get("/")
def home():
    return render_template("index.html", menu=MENU)


@app.get("/checkout")
def checkout():
    return render_template("checkout.html", slots=SLOTS, payments=PAYMENTS, fee=DELIVERY_FEE)


@app.get("/api/menu")
def menu():
    return jsonify(menu=MENU, extras=EXTRAS, maxQty=MAX_QTY)


@app.post("/api/orders")
def create_order():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(error="Pedido vacío."), 400
    name = str(data.get("name") or "").strip()[:60]
    phone = "".join(c for c in str(data.get("phone") or "") if c.isdigit())
    address = str(data.get("address") or "").strip()[:160]
    mode, pay, slot = data.get("mode"), data.get("pay"), data.get("slot")
    items = data.get("items")
    try:
        if not isinstance(items, list) or not 1 <= len(items) <= 40:
            raise ValueError("Tu pedido está vacío.")
        lines = [price_line(i) for i in items if isinstance(i, dict)]
        if not lines:
            raise ValueError("Tu pedido está vacío.")
        if mode not in LAST:
            raise ValueError("Elige recojo o delivery.")
        if not name:
            raise ValueError("Escribe tu nombre.")
        if not 9 <= len(phone) <= 12:
            raise ValueError("Escribe un celular de 9 dígitos.")
        if mode == "delivery" and not address:
            raise ValueError("Escribe la dirección de entrega.")
        if pay not in PAYMENTS or slot not in SLOTS:
            raise ValueError("Revisa la hora y la forma de pago.")
    except ValueError as err:
        return jsonify(error=str(err)), 400

    subtotal = sum(line["total"] for line in lines)
    fee = DELIVERY_FEE if mode == "delivery" else 0
    code = secrets.token_hex(3).upper()
    ORDERS[code] = {
        "code": code, "created": time.time(), "name": name, "mode": mode,
        "address": address if mode == "delivery" else "", "slot": slot,
        "pay": PAYMENTS[pay], "lines": lines, "fee": fee, "total": subtotal + fee,
    }
    return jsonify(code=code), 201


def status(order):
    elapsed = time.time() - order["created"]
    current = max(i for i, stage in enumerate(STAGES) if elapsed >= stage[0])
    steps = [{"title": t, "detail": d} for _, t, d in STAGES[:-1]]
    steps.append(dict(zip(("title", "detail"), LAST[order["mode"]])))
    return {"current": current, "steps": steps}


@app.get("/pedido/<code>")
def track(code):
    order = ORDERS.get(code)
    if not order:
        return render_template("track.html", order=None), 404
    return render_template("track.html", order=order, status=status(order))


@app.get("/api/orders/<code>")
def order_status(code):
    order = ORDERS.get(code)
    if not order:
        abort(404)
    return jsonify(status(order))


if __name__ == "__main__":
    app.run(port=int(os.environ.get("PORT", 5000)))
