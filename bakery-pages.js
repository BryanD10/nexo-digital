(() => {
  const pageParam = "pagina";
  const pages = {
    inicio: { title: "Inicio", selectors: [".hero", "#temporada"] },
    temporada: { title: "Temporada", selectors: ["#temporada"] },
    categorias: { title: "Categorías", selectors: ["#productos"] },
    catalogo: { title: "Catálogo", selectors: ["#menu"] },
    eventos: { title: "Eventos", selectors: ["#eventos"] },
    nosotros: { title: "Nosotros", selectors: ["#nosotros"] },
    sucursales: { title: "Sucursales", selectors: ["#sucursales"] },
    contacto: { title: "Contacto", selectors: ["#contacto"] },
  };
  const sectionPage = {
    inicio: "inicio",
    temporada: "temporada",
    productos: "categorias",
    menu: "catalogo",
    eventos: "eventos",
    nosotros: "nosotros",
    sucursales: "sucursales",
    contacto: "contacto",
  };
  const requested = new URLSearchParams(location.search).get(pageParam);
  const page = pages[requested] ? requested : "inicio";
  const activePage = pages[page];
  const mainSections = [document.querySelector(".hero"), ...document.querySelectorAll("body > .sec, body > section.sec")].filter(Boolean);

  mainSections.forEach((section) => {
    section.hidden = !activePage.selectors.some((selector) => section.matches(selector));
  });

  document.title = `Panadería Artesanal | ${activePage.title}`;

  const makeUrl = (targetPage, sectionId = "", category = "") => {
    const url = new URL(location.pathname, location.origin);
    if (targetPage !== "inicio") url.searchParams.set(pageParam, targetPage);
    if (category) url.searchParams.set("categoria", category);
    if (sectionId) url.hash = sectionId;
    else if (targetPage === "inicio") url.hash = "inicio";
    return `${url.pathname}${url.search}${url.hash}`;
  };

  const brand = document.querySelector("header .logo");
  if (brand) brand.href = makeUrl("inicio", "inicio");

  document.querySelectorAll("header nav a").forEach((link) => {
    const id = link.getAttribute("href")?.slice(1);
    const targetPage = sectionPage[id];
    if (!targetPage) return;
    link.href = makeUrl(targetPage, id);
    if (targetPage === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  const selectedCategory = new URLSearchParams(location.search).get("categoria");
  if (page === "catalogo" && selectedCategory) {
    const tab = [...document.querySelectorAll("#tabs [data-c]")].find((item) => item.dataset.c === selectedCategory);
    tab?.click();
  }

  if (page === "categorias") {
    document.querySelectorAll("#productos .card[data-cat]").forEach((card) => {
      card.onclick = () => { location.href = makeUrl("catalogo", "menu", card.dataset.cat); };
      card.onkeydown = (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          card.click();
        }
      };
    });
  }

  const crumb = document.createElement("div");
  crumb.className = "bakery-subpage-crumb";
  crumb.hidden = page === "inicio";
  crumb.innerHTML = `<a href="${makeUrl("inicio", "inicio")}">← Inicio</a><span aria-hidden="true">/</span><span>${activePage.title}</span>`;
  document.querySelector("header")?.insertAdjacentElement("afterend", crumb);

  document.addEventListener("click", (event) => {
    if (page === "temporada" && event.target.closest("#season-grid [data-season-view]")) {
      event.preventDefault();
      location.href = makeUrl("catalogo", "menu", "temporada");
      return;
    }
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    const targetPage = sectionPage[id];
    if (!targetPage || targetPage === page) return;
    event.preventDefault();
    location.href = makeUrl(targetPage, id);
  }, true);

  const style = document.createElement("style");
  style.textContent = `
    .bakery-subpage-crumb{position:relative;z-index:2;display:flex;align-items:center;gap:10px;max-width:1200px;margin:0 auto;padding:13px 24px;color:var(--ts);font-size:.9rem;border-bottom:1px solid var(--br)}
    .bakery-subpage-crumb[hidden]{display:none}
    .bakery-subpage-crumb a{color:var(--vo);font-weight:700;text-decoration:none}
    .bakery-subpage-crumb a:hover{text-decoration:underline}
    header nav a[aria-current="page"]{color:var(--v);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
    #productos .card[data-cat]{cursor:pointer}
    @media(max-width:860px){.bakery-subpage-crumb{padding:11px 18px}}
  `;
  document.head.appendChild(style);
})();
