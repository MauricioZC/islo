const list = document.getElementById("steps");
if (list) {
  const timer = setInterval(async () => {
    const response = await fetch(`/api/orders/${list.dataset.code}`);
    if (!response.ok) return clearInterval(timer);
    const { current, steps } = await response.json();
    [...list.children].forEach((li, i) => {
      li.className = i < current ? "done" : i === current ? "now" : "";
    });
    document.getElementById("scene").dataset.scene = current;
    document.getElementById("now").textContent = steps[current].title;
    document.getElementById("detail").textContent = steps[current].detail;
    if (current === steps.length - 1) clearInterval(timer);
  }, 1000);
}
