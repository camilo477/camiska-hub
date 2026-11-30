type Informe = {
  updatedAt: string;
  days: { date: string; visitors: number; views: number }[];
  pages: { path: string; views: number }[];
  recent: { at: string; visitor: string; device: string; path: string }[];
};

const hora = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "short", timeStyle: "medium", timeZone: "America/Bogota",
});

function tabla(titulo: string, columnas: string[], filas: (string | number)[][]) {
  const tabla = document.createElement("table");
  tabla.createCaption().textContent = titulo;
  const cabecera = tabla.createTHead().insertRow();
  for (const columna of columnas) {
    const celda = document.createElement("th");
    celda.scope = "col";
    celda.textContent = columna;
    cabecera.append(celda);
  }
  const cuerpo = tabla.createTBody();
  for (const valores of filas) {
    const fila = cuerpo.insertRow();
    for (const valor of valores) fila.insertCell().textContent = String(valor);
  }
  return tabla;
}

export function iniciarVisitas() {
  const contenido = document.querySelector<HTMLElement>("#informe-visitas")!;
  const estado = document.querySelector<HTMLElement>("#estado-visitas")!;
  const boton = document.querySelector<HTMLButtonElement>("#actualizar-visitas")!;
  async function cargar() {
    boton.disabled = true;
    try {
      const respuesta = await fetch("/api/portfolio-visits", { cache: "no-store" });
      if (respuesta.redirected || respuesta.status === 401) {
        window.location.assign("/");
        return;
      }
      if (!respuesta.ok) throw new Error();
      const informe: Informe = await respuesta.json();
      estado.textContent = "Actualizado el " + hora.format(new Date(informe.updatedAt)) + " (Bogotá).";
      contenido.replaceChildren();
      if (!informe.days.length) {
        contenido.textContent = "Todavía no hay visitas registradas.";
        return;
      }
      contenido.append(tabla("Totales por día", ["Día del servidor", "Navegadores estimados", "Páginas vistas"],
        informe.days.map(d => [d.date, d.visitors, d.views])));
      if (informe.pages.length) contenido.append(tabla("Páginas más vistas", ["Página", "Vistas"],
        informe.pages.map(p => [p.path, p.views])));
      if (informe.recent.length) contenido.append(tabla("Últimas 100 páginas vistas",
        ["Hora (Bogotá)", "Navegador del día", "Dispositivo", "Página"],
        informe.recent.map(v => [hora.format(new Date(v.at)), v.visitor, v.device === "Movil" ? "Móvil" : v.device, v.path])));
    } catch {
      estado.textContent = "No se pudo actualizar el informe de visitas.";
    } finally {
      boton.disabled = false;
    }
  }
  boton.addEventListener("click", cargar);
  void cargar();
}
