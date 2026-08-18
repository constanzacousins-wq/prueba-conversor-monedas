const monto = document.querySelector("#monto");
const moneda = document.querySelector("#moneda");
const boton = document.querySelector("#buscar");
const resultado = document.querySelector("#resultado");

let grafico;

async function obtenerDatos() {
    try {
        const res = await fetch("https://mindicador.cl/api");

        if (!res.ok) {
            throw new Error("No se pudieron obtener los datos");
        }

        const data = await res.json();
        return data;
    } catch (error) {
        resultado.innerHTML = `Error: ${error.message}`;
    }
}

async function convertir() {
    const pesos = Number(monto.value);
    const tipoMoneda = moneda.value;

    if (!pesos || !tipoMoneda) {
        resultado.innerHTML = "Ingresa un monto y selecciona una moneda";
        return;
    }

    const data = await obtenerDatos();

    if (!data) return;

    const valor = data[tipoMoneda].valor;
    const total = pesos / valor;

    resultado.innerHTML = `Resultado: $${total.toFixed(2)}`;

    crearGrafico(tipoMoneda);
}

async function crearGrafico(tipoMoneda) {
    try {
        const res = await fetch(`https://mindicador.cl/api/${tipoMoneda}`);

        if (!res.ok) {
            throw new Error("No se pudo cargar el gráfico");
        }

        const data = await res.json();
        const dias = data.serie.slice(0, 10).reverse();

        const fechas = dias.map((dia) =>
            new Date(dia.fecha).toLocaleDateString("es-CL")
        );

        const valores = dias.map((dia) => dia.valor);

        if (grafico) {
            grafico.destroy();
        }

        grafico = new Chart(document.querySelector("#myChart"), {
            type: "line",
            data: {
                labels: fechas,
                datasets: [{
                    label: `Historial últimos 10 días - ${data.nombre}`,
                    data: valores,
                    borderWidth: 2
                }]
            }
        });

    } catch (error) {
        resultado.innerHTML = `Error: ${error.message}`;
    }
}

boton.addEventListener("click", convertir);