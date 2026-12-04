(() => {
  const services = document.querySelector("#servicios");
  if (!services || document.querySelector(".home-client-work")) return;

  const template = document.createElement("template");
  template.innerHTML = `
    <section class="home-client-work section-wrap" aria-labelledby="home-client-title">
      <div class="home-client-heading">
        <div class="home-client-heading-main">
          <p class="home-client-kicker"><span>03</span> CLIENTES · TRABAJO PUBLICADO</p>
          <h2 id="home-client-title">Cada negocio,<br><em>su propia presencia.</em></h2>
        </div>
        <div class="home-client-intro">
          <p>Proyectos hechos para resolver necesidades reales: explicar servicios, facilitar el acceso y convertir visitas en contactos.</p>
          <a href="proyectos.html#clientes">Ver todos los proyectos <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <div class="home-client-grid">
        <a class="home-client-card home-client-card--master" href="https://masterfumigacioneswd.com/" target="_blank" rel="noopener noreferrer" aria-label="Visitar el sitio de Master Fumigaciones WD">
          <div class="home-client-visual">
            <img src="assets/client-covers/master-fumigaciones.jpg" alt="Portada original del sitio de Master Fumigaciones WD" loading="lazy" decoding="async">
            <span class="home-client-index">01 <i>/ 03</i></span>
            <span class="home-client-type">SERVICIOS · CONTROL DE PLAGAS</span>
            <span class="home-client-visit" aria-hidden="true">↗</span>
            <span class="home-client-domain">masterfumigacioneswd.com</span>
          </div>
          <div class="home-client-card-copy">
            <span class="home-client-sector">PRESENCIA DE SERVICIOS</span>
            <h3>Master Fumigaciones WD</h3>
            <p>Servicios, cobertura y contacto directo para facilitar solicitudes de inspección y cotización.</p>
          </div>
        </a>
        <a class="home-client-card home-client-card--cented" href="https://grupocented.fyi/" target="_blank" rel="noopener noreferrer" aria-label="Visitar el sitio de Grupo Cented Academy">
          <div class="home-client-visual">
            <img src="assets/client-covers/grupo-cented.jpg" alt="Portada original del sitio de Grupo Cented Academy" loading="lazy" decoding="async">
            <span class="home-client-index">02 <i>/ 03</i></span>
            <span class="home-client-type">EDUCACIÓN · AULA DIGITAL</span>
            <span class="home-client-visit" aria-hidden="true">↗</span>
            <span class="home-client-domain">grupocented.fyi</span>
          </div>
          <div class="home-client-card-copy">
            <span class="home-client-sector">EXPERIENCIA EDUCATIVA</span>
            <h3>Grupo Cented Academy</h3>
            <p>Un acceso claro a clases, asistencia y recursos para acompañar el aprendizaje.</p>
          </div>
        </a>
        <a class="home-client-card home-client-card--rosita" href="https://ronasa.fyi/" target="_blank" rel="noopener noreferrer" aria-label="Visitar el sitio de Rosita Nail Salon">
          <div class="home-client-visual">
            <img src="assets/client-covers/rosita-nail-salon.jpg" alt="Portada original del sitio de Rosita Nail Salon" loading="lazy" decoding="async">
            <span class="home-client-index">03 <i>/ 03</i></span>
            <span class="home-client-type">BELLEZA · DISEÑO Y CITAS</span>
            <span class="home-client-visit" aria-hidden="true">↗</span>
            <span class="home-client-domain">ronasa.fyi</span>
          </div>
          <div class="home-client-card-copy">
            <span class="home-client-sector">CATÁLOGO Y CITAS</span>
            <h3>Rosita Nail Salon</h3>
            <p>Diseños, servicios y opciones de contacto para preparar la próxima cita.</p>
          </div>
        </a>
      </div>
      <div class="home-client-foot"><span><i></i> SITIOS DE CLIENTES</span><span>EL SALVADOR <b>·</b> DISTINTOS SECTORES</span></div>
    </section>`;

  services.insertAdjacentElement("afterend", template.content.firstElementChild);
})();
