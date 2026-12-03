(() => {
  const webSamples = {
    panaderia: {
      overline: "HECHO PARA COMPARTIR",
      title: "Sabores que<br>reúnen a todos.",
      description: "Productos frescos, pedidos sencillos y una marca que se recuerda.",
      action: "Explorar colección",
      caption: "Panadería artesanal · tienda en línea",
      image: "assets/web-demos/panaderia-hero.webp",
      alt: "Pan artesanal para la muestra de una tienda en línea",
    },
    belleza: {
      overline: "TU PRÓXIMA CITA",
      title: "Un estilo<br>hecho para ti.",
      description: "Galería, servicios y una agenda clara desde tu teléfono.",
      action: "Conocer el estudio",
      caption: "Pincel & Brillo · estudio de uñas",
      image: "plantillas/luna-laca/imagenes/32998138e6bc.jpg",
      alt: "Interior luminoso de un estudio de manicure",
    },
    hospedaje: {
      overline: "TU ESCAPADA EMPIEZA AQUÍ",
      title: "Descansa<br>cerca del mar.",
      description: "Habitaciones, detalles y reservas en una experiencia serena.",
      action: "Descubrir suites",
      caption: "Casa Marea · hospedaje boutique",
      image: "assets/web-demos/casa-marea-hero.webp",
      alt: "Suite luminosa de un hospedaje boutique junto al mar",
    },
  };

  const systemSamples = {
    tienda: {
      title: "Tu tienda, al día.",
      labels: ["Ventas", "Pedidos", "Inventario"],
      values: ["$1,284", "28", "92%"],
      notes: ["+12.8% esta semana", "6 por preparar", "2 productos por reponer"],
      alert: "Quedan 2 productos por reponer",
      line: "M0 78 C42 70 54 76 84 54 S134 66 170 45 S224 57 260 36 S310 47 346 31 S400 48 432 25 S482 35 520 12",
      fill: "M0 78 C42 70 54 76 84 54 S134 66 170 45 S224 57 260 36 S310 47 346 31 S400 48 432 25 S482 35 520 12 V100 H0Z",
    },
    restaurante: {
      title: "El salón en movimiento.",
      labels: ["Ventas", "Comandas", "Mesas"],
      values: ["$864", "19", "78%"],
      notes: ["12 cuentas cerradas", "4 en preparación", "3 mesas ocupadas"],
      alert: "Mesa 04 espera el cierre de cuenta",
      line: "M0 66 C35 74 61 43 90 57 S145 36 176 51 S220 20 260 38 S310 60 344 29 S395 33 432 40 S482 18 520 24",
      fill: "M0 66 C35 74 61 43 90 57 S145 36 176 51 S220 20 260 38 S310 60 344 29 S395 33 432 40 S482 18 520 24 V100 H0Z",
    },
    citas: {
      title: "Agenda sin cruces.",
      labels: ["Ingresos", "Citas", "Confirmadas"],
      values: ["$620", "14", "86%"],
      notes: ["+3 servicios hoy", "2 espacios libres", "12 clientas avisadas"],
      alert: "2 citas esperan confirmación",
      line: "M0 80 C36 68 59 70 91 54 S141 61 174 43 S221 51 258 25 S312 45 346 36 S397 20 431 31 S482 22 520 10",
      fill: "M0 80 C36 68 59 70 91 54 S141 61 174 43 S221 51 258 25 S312 45 346 36 S397 20 431 31 S482 22 520 10 V100 H0Z",
    },
  };

  const setSample = (group, samples, key, buttons) => {
    const sample = samples[key];
    if (!sample) return;
    buttons.forEach((button) => button.setAttribute("aria-selected", String(button.dataset[group] === key)));

    if (group === "webDemo") {
      document.querySelector("[data-web-overline]").textContent = sample.overline;
      document.querySelector("[data-web-title]").innerHTML = sample.title;
      document.querySelector("[data-web-description]").textContent = sample.description;
      document.querySelector(".path-web-action").firstChild.textContent = sample.action + " ";
      document.querySelector("[data-web-caption]").textContent = sample.caption;
      const image = document.querySelector("[data-web-image]");
      image.alt = sample.alt;
      image.src = sample.image;
      return;
    }

    document.querySelector("[data-system-title]").textContent = sample.title;
    ["one", "two", "three"].forEach((slot, index) => {
      document.querySelector(`[data-kpi-${slot}-label]`).textContent = sample.labels[index];
      document.querySelector(`[data-kpi-${slot}]`).textContent = sample.values[index];
      document.querySelector(`[data-kpi-${slot}-note]`).textContent = sample.notes[index];
    });
    document.querySelector("[data-system-alert]").innerHTML = `<b>Atención sugerida</b> · ${sample.alert}`;
    document.querySelector("[data-chart-line]").setAttribute("d", sample.line);
    document.querySelector("[data-chart-fill]").setAttribute("d", sample.fill);
  };

  const webButtons = [...document.querySelectorAll("[data-web-demo]")];
  const systemButtons = [...document.querySelectorAll("[data-system-demo]")];
  webButtons.forEach((button) => button.addEventListener("click", () => setSample("webDemo", webSamples, button.dataset.webDemo, webButtons)));
  systemButtons.forEach((button) => button.addEventListener("click", () => setSample("systemDemo", systemSamples, button.dataset.systemDemo, systemButtons)));
})();
