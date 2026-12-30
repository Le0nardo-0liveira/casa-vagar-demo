(function () {
  "use strict";
  var raiz = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var todos = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  raiz.classList.add("js");

  // 1. Personalização (config.js)
  var c = window.CLINICA || {};
  function texto(v, padrao) { return typeof v === "string" && v.trim() ? v.trim() : padrao; }
  var nome = texto(c.nome, "Casa Vagar");
  var cidade = texto(c.cidade, "Brasília");
  todos("[data-nome]").forEach(function (e) { e.textContent = nome; });
  todos("[data-cidade]").forEach(function (e) { e.textContent = cidade; });
  document.title = nome + " | Site de demonstração";

  // Escurece a cor escolhida até o texto claro ficar legível sobre ela.
  function luz(rgb) {
    var v = rgb.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  var claro = luz([246, 240, 230]);
  if (/^#[0-9a-f]{6}$/i.test(texto(c.cor, "").trim())) {
    var h = c.cor.trim();
    var rgb = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); });
    while ((claro + 0.05) / (luz(rgb) + 0.05) < 5) rgb = rgb.map(function (x) { return Math.floor(x * 0.95); });
    raiz.style.setProperty("--cor", "rgb(" + rgb.join(",") + ")");
  }

  // 2. Mensagem do WhatsApp: só aparece na tela, nada é enviado.
  var form = $("#form"), conversa = $("#conversa");
  function montar() {
    var area = form.elements.area.value, hora = form.elements.hora.value;
    var m = "Olá, " + nome + "! Gostaria de agendar uma avaliação";
    if (area) m += " para o " + area;
    if (hora) m += ", de preferência " + hora;
    $("#mensagem").textContent = m + ".";
  }
  function mostrar() { montar(); conversa.classList.add("aberta"); }
  form.addEventListener("change", montar);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    mostrar();
    conversa.scrollIntoView({ block: "nearest" });
  });
  todos("[data-agendar]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      fecharMenu();
      mostrar();
      $("#form").scrollIntoView({ block: raiz.clientHeight < 640 || raiz.clientWidth < 800 ? "start" : "center", behavior: "instant" });
      $("#t-contato").focus({ preventScroll: true });
    });
  });

  // 3. Menu no celular
  var menu = $(".menu"), topo = $("#topo");
  menu.hidden = false;
  function fecharMenu() { topo.classList.remove("aberto"); menu.setAttribute("aria-expanded", "false"); menu.textContent = "Menu"; }
  menu.addEventListener("click", function () {
    if (topo.classList.contains("aberto")) return fecharMenu();
    topo.classList.add("aberto"); menu.setAttribute("aria-expanded", "true"); menu.textContent = "Fechar";
  });
  $("#nav").addEventListener("click", fecharMenu);
  document.addEventListener("click", function (e) { if (!topo.contains(e.target)) fecharMenu(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && topo.classList.contains("aberto")) { fecharMenu(); menu.focus(); }
  });

  if (!("IntersectionObserver" in window)) return;

  // 4. Botão fixo do celular: some enquanto o hero ou o contato estão na tela.
  var visiveis = {};
  var obs = new IntersectionObserver(function (l) {
    l.forEach(function (i) { visiveis[i.target.id] = i.isIntersecting; });
    $("#fixo").classList.toggle("visivel", !visiveis["cta-hero"] && !visiveis.contato);
  });
  visiveis["cta-hero"] = true;
  obs.observe($("#cta-hero")); obs.observe($("#contato"));

  // 5. Fotos se abrem ao entrar na tela. Sem isso (ou com movimento reduzido), já aparecem.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ver = new IntersectionObserver(function (l) {
    l.forEach(function (i) { if (i.isIntersecting) { i.target.classList.remove("espera"); ver.unobserve(i.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  todos(".revela").forEach(function (f) {
    if (f.getBoundingClientRect().top > innerHeight) { f.classList.add("espera"); ver.observe(f); }
  });
})();
