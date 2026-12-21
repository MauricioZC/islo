const DATA = {
 "menu": [
  {
   "id": "cheese",
   "name": "Cheese",
   "desc": "Tomate, mozzarella, grana y orégano.",
   "pie": 36
  },
  {
   "id": "margherita",
   "name": "Margherita",
   "desc": "Mozzarella fresca, albahaca, aceite de oliva.",
   "pie": 40
  },
  {
   "id": "pepperoni",
   "name": "Pepperoni",
   "desc": "Pepperoni en copita sobre mozzarella.",
   "pie": 42
  },
  {
   "id": "white",
   "name": "White",
   "desc": "Ricotta, mozzarella y ajo. Sin salsa.",
   "pie": 44
  },
  {
   "id": "vodka",
   "name": "Vodka",
   "desc": "Salsa de tomate y vodka, ají molido.",
   "pie": 46
  }
 ],
 "extras": [
  {
   "id": "mozza",
   "name": "Extra mozzarella",
   "pie": 5
  },
  {
   "id": "pep",
   "name": "Pepperoni",
   "pie": 6
  },
  {
   "id": "champi",
   "name": "Champiñones",
   "pie": 4
  },
  {
   "id": "aceituna",
   "name": "Aceitunas",
   "pie": 4
  },
  {
   "id": "albahaca",
   "name": "Albahaca fresca",
   "pie": 2
  },
  {
   "id": "miel",
   "name": "Miel picante",
   "pie": 3
  }
 ],
 "maxQty": 20,
 "fee": 6,
 "slots": [
  "Lo antes posible",
  "13:00",
  "14:00",
  "19:00",
  "20:00",
  "21:00"
 ],
 "payments": {
  "yape": "Yape / Plin",
  "card": "Tarjeta",
  "cash": "Al recibir"
 },
 "stages": [
  {
   "at": 0,
   "title": "Registrado",
   "detail": "Recibimos tu pedido."
  },
  {
   "at": 4,
   "title": "Aprobado",
   "detail": "Pago confirmado. Va a cocina."
  },
  {
   "at": 8,
   "title": "Preparando",
   "detail": "Estiramos la masa y armamos tu pizza."
  },
  {
   "at": 15,
   "title": "En el horno",
   "detail": "Borde crujiente en camino."
  },
  {
   "at": 22,
   "title": "Reposando",
   "detail": "Un minuto para que el queso asiente."
  }
 ],
 "lastAt": 28,
 "last": {
  "pickup": {
   "title": "Listo para recoger",
   "detail": "Pasa por el mostrador con tu código."
  },
  "delivery": {
   "title": "En camino",
   "detail": "Tu pedido va hacia ti. Caliente, no inclinar."
  }
 }
};
