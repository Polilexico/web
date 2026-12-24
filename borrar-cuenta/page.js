const SERVER = new URLSearchParams(location.search).get("server") ?? "https://polilexico1.onrender.com";
const DEFAULT_COUNTRY = "CU";
const NOT_COUNTRIES = new Set(["EU", "EZ", "UN", "QO", "XA", "XB", "XK", "ZZ", "AC", "CP", "DG", "EA", "IC", "TA", "CQ"]);

const $ = (id) => document.getElementById(id);

fillCountries($("country"));
$("delete-form").addEventListener("submit", submit);

function fillCountries(select) {
  for (const c of countries()) select.add(new Option(`${flag(c.code)} ${c.name}`, c.code, false, c.code === DEFAULT_COUNTRY));
}

function countries() {
  const names = new Intl.DisplayNames(["es"], { type: "region", fallback: "none" });
  const list = [];
  for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
    const code = String.fromCharCode(a, b);
    const name = NOT_COUNTRIES.has(code) ? null : names.of(code);
    if (name && name !== code) list.push({ code, name });
  }
  return list.sort((x, y) => (y.code === DEFAULT_COUNTRY) - (x.code === DEFAULT_COUNTRY) || x.name.localeCompare(y.name, "es"));
}

function armed() {
  const button = $("submit");
  if (button.dataset.armed) return true;
  button.dataset.armed = "1";
  button.textContent = "¿Seguro? Pulsa otra vez para borrar";
  return false;
}

function flag(code) {
  return String.fromCodePoint(...[...code].map((c) => 0x1F1E6 + c.charCodeAt(0) - 65));
}

async function submit(e) {
  e.preventDefault();
  if (!armed()) return;
  $("submit").disabled = true;
  $("error").textContent = "";
  try {
    await deleteAccount({ name: $("name").value.trim(), country: $("country").value, password: $("password").value });
    $("delete-form").hidden = true;
    $("done").hidden = false;
  } catch (err) {
    $("error").textContent = err.message;
    $("submit").disabled = false;
  }
}

async function deleteAccount(body) {
  const response = await fetch(SERVER + "/account/delete", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  }).catch(() => null);
  if (!response) throw new Error("Sin conexión con el servidor. Puede tardar un minuto en despertar: inténtalo de nuevo.");
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "No se pudo borrar. Inténtalo de nuevo.");
}
