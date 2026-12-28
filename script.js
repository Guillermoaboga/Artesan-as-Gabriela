// Para cambiar nombres o precios, edita esta lista.
const productos = [
    {nombre: "Árbol de búhos con nido", precio: 15000, imagen: "imagenes/producto1.png", categoria: "troncos"},
    {nombre: "Búho de piña en tronco", precio: 20000, imagen: "imagenes/producto2.jpeg", categoria: "troncos"},
    {nombre: "Arbolitos con búhos y nidos", precio: 15000, imagen: "imagenes/producto3.jpeg", categoria: "troncos", unidad: true},
    {nombre: "Búho blanco en tronco", precio: 25000, imagen: "imagenes/producto4.jpeg", categoria: "troncos"},
    {nombre: "Pesebre con cúpula", precio: 120000, imagen: "imagenes/producto5.jpeg", categoria: "navidad"},
    {nombre: "Buhítos de colores", precio: 20000, imagen: "imagenes/producto6.jpeg", categoria: "buhos", unidad: true},
    {nombre: "Colección de buhítos", precio: 20000, imagen: "imagenes/producto7.jpeg", categoria: "buhos", unidad: true},
    {nombre: "Casita navideña", precio: 200000, imagen: "imagenes/producto8.jpeg", categoria: "navidad"},
    {nombre: "Búhos en rama", precio: 30000, imagen: "imagenes/producto9.jpeg", categoria: "buhos"},
    {nombre: "Gran tronco con búho de ojos azules", precio: 40000, imagen: "imagenes/producto10.jpeg", categoria: "troncos"},
    {nombre: "Gran tronco con búho verde", precio: 40000, imagen: "imagenes/producto11.jpeg", categoria: "troncos"}
];

const telefono = "573028467577";
const $ = id => document.getElementById(id);
const pesos = n => "$" + n.toLocaleString("es-CO");
const limpiar = t => t.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// El carrito se guarda en el navegador para que no se pierda al recargar
let carrito = [];
try {
    carrito = (JSON.parse(localStorage.getItem("carritoGabriela")) || [])
        .filter(item => productos[item.id] && item.cantidad > 0);
} catch (e) { carrito = []; }

function mostrarCatalogo(filtro = "todos") {
    $("productos").innerHTML = productos.map((p, i) => {
        if (filtro !== "todos" && p.categoria !== filtro) return "";
        return `
        <article class="tarjeta">
            <button class="foto" data-foto="${i}" aria-label="Ver en grande: ${p.nombre}">
                <img class="fondo" src="${p.imagen}" alt="" loading="lazy">
                <img class="principal" src="${p.imagen}" alt="${p.nombre}" loading="lazy">
            </button>
            <h3>${p.nombre}</h3>
            <p class="precio">${pesos(p.precio)} ${p.unidad ? "<small>por unidad</small>" : ""}</p>
            <p class="encargo">Producto por encargo</p>
            <div class="pie">
                <label for="medidas-${i}">Medidas deseadas (opcional)</label>
                <input type="text" id="medidas-${i}" maxlength="80" placeholder="Ej: 20 cm de alto">
                <button data-agregar="${i}">Agregar al carrito</button>
            </div>
        </article>`;
    }).join("");
}

function verCarrito() {
    try { localStorage.setItem("carritoGabriela", JSON.stringify(carrito)); } catch (e) {}
    $("contador").textContent = carrito.reduce((s, item) => s + item.cantidad, 0);
    $("datosPedido").hidden = carrito.length === 0;

    if (carrito.length === 0) {
        $("listaCarrito").innerHTML = "<p>Tu carrito está vacío. ¡Elige un búho! 🦉</p>";
        return;
    }

    $("listaCarrito").innerHTML = carrito.map((item, i) => {
        const p = productos[item.id];
        return `
        <div class="item">
            <img src="${p.imagen}" alt="">
            <div><strong>${p.nombre}</strong>${pesos(p.precio)}<br>Medidas: ${limpiar(item.medidas || "Sin especificar")}</div>
            <span class="cantidad">
                <button data-cambiar="${i}" data-paso="-1" aria-label="Quitar uno">−</button>
                ${item.cantidad}
                <button data-cambiar="${i}" data-paso="1" aria-label="Agregar uno">+</button>
            </span>
        </div>`;
    }).join("") + `<p class="total">Total: ${pesos(total())}</p>`;
}

const total = () => carrito.reduce((s, item) => s + productos[item.id].precio * item.cantidad, 0);

let temporizador;
function avisar(texto) {
    $("aviso").textContent = texto;
    $("aviso").classList.add("visible");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => $("aviso").classList.remove("visible"), 2200);
}

document.addEventListener("click", e => {
    const boton = e.target.closest("button");
    if (!boton) return;
    const d = boton.dataset;

    if (d.filtro) {
        document.querySelectorAll("#filtros button").forEach(b => b.classList.toggle("activo", b === boton));
        mostrarCatalogo(d.filtro);
    } else if (d.agregar !== undefined) {
        const id = Number(d.agregar);
        const campo = $("medidas-" + id);
        const medidas = campo.value.trim();
        const existente = carrito.find(item => item.id === id && item.medidas === medidas);
        if (existente) existente.cantidad++;
        else carrito.push({id, medidas, cantidad: 1});
        campo.value = "";
        verCarrito();
        avisar("🌸 Agregado al carrito");
    } else if (d.cambiar !== undefined) {
        const i = Number(d.cambiar);
        carrito[i].cantidad += Number(d.paso);
        if (carrito[i].cantidad <= 0) carrito.splice(i, 1);
        verCarrito();
    } else if (d.foto !== undefined) {
        const p = productos[d.foto];
        $("fotoVisor").src = p.imagen;
        $("fotoVisor").alt = p.nombre;
        $("visor").showModal();
    }
});

$("cerrarVisor").addEventListener("click", () => $("visor").close());
$("visor").addEventListener("click", e => { if (e.target === $("visor")) $("visor").close(); });

$("datosPedido").addEventListener("change", e => {
    if (e.target.name !== "entrega") return;
    const envio = e.target.value === "envio";
    $("campoDireccion").hidden = !envio;
    $("direccion").required = envio;
});

$("datosPedido").addEventListener("submit", e => {
    e.preventDefault();
    const envio = e.target.elements.entrega.value === "envio";
    let mensaje = `¡Hola! Soy ${$("nombre").value.trim()} y quiero realizar este pedido:\n\n`;
    carrito.forEach(item => {
        const p = productos[item.id];
        mensaje += `• ${item.cantidad} x ${p.nombre} - ${pesos(p.precio * item.cantidad)}\n`;
        mensaje += `  Medidas: ${item.medidas || "Sin especificar"}\n`;
    });
    mensaje += `\nTotal: ${pesos(total())}`;
    mensaje += envio
        ? `\nEntrega: envío a ${$("direccion").value.trim()} (el envío se paga al recibir)`
        : "\nEntrega: recojo en Cantabria Manzana 12 casa 3";
    mensaje += "\n\nDeseo información para realizar el pago.";
    window.open(`https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`, "_blank");
});

mostrarCatalogo();
verCarrito();
