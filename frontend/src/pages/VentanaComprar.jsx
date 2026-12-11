import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import AnimacionPagina from "../components/AnimacionPagina";
import { FiCalendar, FiSearch } from "react-icons/fi";
import { MdSpeed, MdElectricBolt, MdLocalGasStation } from "react-icons/md";
import { TbManualGearbox } from "react-icons/tb";
import videoCatalogo from "../assets/BMW M3 Competition - 4K Cinematic Short Video.mp4";

const categorias = ["SUVs", "Sedanes", "PickUps", "Deportivos", "Eléctricos"];
const combustibles = ["Gasolina", "Eléctrico", "Híbrido"];
const transmisiones = ["Automática", "Manual"];
const filtrosAnio = ["2025", "2024", "2023", "Anteriores"];

const ORDENES = {
  destacados: { label: "Destacados", fn: () => 0 },
  precioAsc: { label: "Precio: menor a mayor", fn: (a, b) => a.precio - b.precio },
  precioDesc: { label: "Precio: mayor a menor", fn: (a, b) => b.precio - a.precio },
  km: { label: "Menor kilometraje", fn: (a, b) => a.km - b.km },
  anio: { label: "Más nuevos", fn: (a, b) => Number(b.año) - Number(a.año) },
};

// Mismos valores que la calculadora de la ficha: 20% enganche, 24 meses, 12% anual
const mensualidad = (precio) => {
  const monto = precio * 0.8;
  const tasaMes = 0.12 / 12;
  return Math.round((monto * tasaMes) / (1 - Math.pow(1 + tasaMes, -24)));
};

const esNuevo = (fecha) => {
  if (!fecha) return false;
  const dias = (new Date() - new Date(fecha)) / 86400000;
  return dias >= 0 && dias <= 7;
};

const estilos = `
  .cat-tarjeta { transition: border-color .2s, transform .2s; }
  .cat-tarjeta:hover { border-color: #f1c98a60 !important; transform: translateY(-3px); }
  .cat-tarjeta img { transition: transform .4s ease; }
  .cat-tarjeta:hover img { transform: scale(1.05); }
  .cat-chip:hover { border-color: #f1c98a !important; }
  @media (min-width: 900px) { .cat-destacado { grid-column: span 2; } }
  @media (max-width: 700px) { .cat-hero { padding: 100px 16px 32px !important; } .cat-main { padding: 16px 16px 60px !important; } }
  @media (prefers-reduced-motion: reduce) { .cat-video { display: none; } }
  .cat-filtros input[type=range] { width: 100%; accent-color: #f1c98a; }
  .cat-toggle-filtros { display: none; }
  @media (max-width: 700px) {
    .cat-filtros { max-width: none !important; flex-basis: 100% !important; }
    .cat-toggle-filtros { display: flex; }
    .cat-filtros-cuerpo[data-abierto="false"] { display: none; }
  }
`;

export default function VentanaComprar() {
  const [autosApi, setAutosApi] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("Todos");
  const [precioMax, setPrecioMax] = useState(null);
  const [anio, setAnio] = useState(null);
  const [combSel, setCombSel] = useState([]);
  const [transSel, setTransSel] = useState([]);
  const [orden, setOrden] = useState("destacados");
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  useEffect(() => {
    const cargarAutos = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/autos`);
        const data = await res.json();

        const autosFormateados = data.map((a) => ({
          id: a.id,
          marca: a.marca.toUpperCase(),
          modelo: a.modelo,
          precio: parseInt(String(a.precio).replace(/,/g, "")) || 0,
          año: a.anio,
          km: parseInt(a.km) || 0,
          combustible: a.combustible || "Gasolina",
          transmision: a.transmision || "Automática",
          verificado: a.verificado,
          nuevo: esNuevo(a.fecha_publicacion),
          categoria: a.categoria,
          estado: a.estado,
          img: a.photos && a.photos[0] ? a.photos[0] : null,
        }));

        setAutosApi(autosFormateados);
      } catch (error) {
        console.error("Error cargando autos de la API:", error);
      }
    };

    cargarAutos();
  }, []);

  // Solo autos aprobados y no verificados (los verificados tienen su propia sección)
  const autosDisponibles = autosApi.filter(
    (auto) => auto.estado === "aprobado" && auto.verificado !== true && auto.verificado !== 1,
  );
  const precioTope = Math.max(0, ...autosDisponibles.map((a) => a.precio));
  const limitePrecio = precioMax ?? precioTope;

  const coincideAnio = (a) => {
    if (!anio) return true;
    if (anio === "Anteriores") return Number(a.año) < 2023;
    return String(a.año) === anio;
  };

  const autosFiltrados = autosDisponibles
    .filter((auto) => {
      const texto = busqueda.toLowerCase();
      const coincideBusqueda =
        auto.modelo.toLowerCase().includes(texto) || auto.marca.toLowerCase().includes(texto);
      const coincideCategoria = categoria === "Todos" || auto.categoria === categoria;
      const coincideComb = combSel.length === 0 || combSel.includes(auto.combustible);
      const coincideTrans = transSel.length === 0 || transSel.includes(auto.transmision);
      return (
        coincideBusqueda &&
        coincideCategoria &&
        coincideComb &&
        coincideTrans &&
        coincideAnio(auto) &&
        auto.precio <= limitePrecio
      );
    })
    .sort(ORDENES[orden].fn);

  const formatKm = (km) => km.toLocaleString("es-MX") + " km";
  const formatPrecio = (p) => "$ " + p.toLocaleString("en-US");

  const alternar = (lista, setLista, valor) =>
    setLista(lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]);

  const limpiarFiltros = () => {
    setBusqueda("");
    setCategoria("Todos");
    setPrecioMax(null);
    setAnio(null);
    setCombSel([]);
    setTransSel([]);
    setOrden("destacados");
  };

  const conteoCategoria = (cat) =>
    cat === "Todos"
      ? autosDisponibles.length
      : autosDisponibles.filter((a) => a.categoria === cat).length;

  const hayDestacado = orden === "destacados" && autosFiltrados.length > 2;

  const tituloFiltro = { fontSize: "14px", fontWeight: 700, margin: "0 0 12px" };
  const etiquetaCheck = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "10px",
    cursor: "pointer",
    fontSize: "14px",
    color: "#d1d5db",
  };

  return (
    <AnimacionPagina>
      <div style={{ background: "#0a0a0a", minHeight: "100vh", color: "#fff", fontFamily: "sans-serif" }}>
        <style>{estilos}</style>
        <Navbar />

        {/* HERO CON VIDEO */}
        <section style={{ position: "relative", overflow: "hidden" }}>
          <video
            className="cat-video"
            src={videoCatalogo}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(rgba(10,10,10,0.55), rgba(10,10,10,0.78) 60%, #0a0a0a)",
            }}
          />
          <div className="cat-hero" style={{ position: "relative", textAlign: "center", padding: "130px 40px 44px" }}>
            <h1
              style={{
                fontSize: "clamp(34px, 5vw, 60px)",
                fontWeight: 800,
                letterSpacing: "-1.5px",
                lineHeight: 1.05,
                margin: "0 0 16px",
              }}
            >
              Autos para cada elección
            </h1>
            <p style={{ fontSize: "17px", color: "#d1d5db", margin: "0 auto 32px", lineHeight: 1.6 }}>
              Explora autos publicados por vendedores de todo el país.
            </p>

            {/* BUSCADOR */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#141414",
                border: "1px solid #2e2e33",
                borderRadius: "50px",
                padding: "8px 8px 8px 22px",
                maxWidth: "760px",
                margin: "0 auto",
              }}
            >
              <FiSearch size={18} color="#9ca3af" />
              <div style={{ flex: 1, marginLeft: "12px", textAlign: "left" }}>
                <div style={{ fontSize: "10px", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Buscar marca o modelo
                </div>
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="¿Qué auto buscas?"
                  style={{
                    background: "none",
                    border: "none",
                    outline: "none",
                    color: "#fff",
                    fontSize: "15px",
                    width: "100%",
                    marginTop: "2px",
                  }}
                />
              </div>
              <button
                style={{
                  background: "#f1c98a",
                  color: "#1a1407",
                  border: "none",
                  borderRadius: "40px",
                  padding: "13px 28px",
                  fontSize: "15px",
                  fontWeight: 700,
                  cursor: "pointer",
                  marginLeft: "8px",
                }}
              >
                Buscar
              </button>
            </div>

            {/* CATEGORÍAS */}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px", marginTop: "22px" }}>
              {["Todos", ...categorias].map((cat) => {
                const activa = categoria === cat;
                return (
                  <button
                    key={cat}
                    className="cat-chip"
                    onClick={() => setCategoria(cat)}
                    aria-pressed={activa}
                    style={{
                      background: activa ? "#f1c98a" : "rgba(20,20,22,0.85)",
                      color: activa ? "#1a1407" : "#fff",
                      border: `1px solid ${activa ? "#f1c98a" : "#2e2e33"}`,
                      borderRadius: "999px",
                      padding: "11px 18px",
                      fontSize: "14px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      gap: "8px",
                      alignItems: "center",
                      transition: "border-color .2s",
                    }}
                  >
                    <span>{cat}</span>
                    <span style={{ fontSize: "12px", opacity: 0.7 }}>{conteoCategoria(cat)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* CATÁLOGO */}
        <div
          className="cat-main"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "36px",
            alignItems: "flex-start",
            padding: "24px 40px 80px",
            maxWidth: "1300px",
            margin: "0 auto",
          }}
        >
          {/* FILTROS */}
          <aside className="cat-filtros" style={{ flex: "1 1 220px", maxWidth: "260px" }}>
            <button
              className="cat-toggle-filtros"
              onClick={() => setFiltrosAbiertos(!filtrosAbiertos)}
              aria-expanded={filtrosAbiertos}
              style={{
                width: "100%",
                justifyContent: "space-between",
                alignItems: "center",
                background: "#141414",
                border: "1px solid #2e2e33",
                borderRadius: "12px",
                padding: "14px 16px",
                color: "#fff",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
                marginBottom: filtrosAbiertos ? "20px" : 0,
              }}
            >
              Filtros
              <span style={{ color: "#f1c98a" }}>{filtrosAbiertos ? "−" : "+"}</span>
            </button>
            <div className="cat-filtros-cuerpo" data-abierto={filtrosAbiertos}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <span style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#9ca3af" }}>
                Filtros
              </span>
              <button
                onClick={limpiarFiltros}
                style={{ background: "none", border: "none", color: "#f1c98a", fontSize: "13px", cursor: "pointer", padding: 0 }}
              >
                Limpiar
              </button>
            </div>

            <div style={{ marginBottom: "26px" }}>
              <p style={tituloFiltro}>Precio máximo</p>
              <input
                type="range"
                min={0}
                max={precioTope || 1}
                step={1000}
                value={limitePrecio}
                onChange={(e) => setPrecioMax(Number(e.target.value))}
                aria-label="Precio máximo"
              />
              <div style={{ fontSize: "13px", color: "#f1c98a", fontWeight: 700, marginTop: "6px" }}>
                Hasta {formatPrecio(limitePrecio)}
              </div>
            </div>

            <div style={{ marginBottom: "26px" }}>
              <p style={tituloFiltro}>Año</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {filtrosAnio.map((a) => {
                  const activo = anio === a;
                  return (
                    <button
                      key={a}
                      onClick={() => setAnio(activo ? null : a)}
                      aria-pressed={activo}
                      style={{
                        background: activo ? "#f1c98a" : "#1c1c1f",
                        color: activo ? "#1a1407" : "#fff",
                        border: `1px solid ${activo ? "#f1c98a" : "#2e2e33"}`,
                        borderRadius: "8px",
                        padding: "8px 12px",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {a}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ marginBottom: "26px" }}>
              <p style={tituloFiltro}>Combustible</p>
              {combustibles.map((c) => (
                <label key={c} style={etiquetaCheck}>
                  <input
                    type="checkbox"
                    checked={combSel.includes(c)}
                    onChange={() => alternar(combSel, setCombSel, c)}
                    style={{ accentColor: "#f1c98a" }}
                  />
                  {c}
                </label>
              ))}
            </div>

            <div style={{ marginBottom: "26px" }}>
              <p style={tituloFiltro}>Transmisión</p>
              {transmisiones.map((t) => (
                <label key={t} style={etiquetaCheck}>
                  <input
                    type="checkbox"
                    checked={transSel.includes(t)}
                    onChange={() => alternar(transSel, setTransSel, t)}
                    style={{ accentColor: "#f1c98a" }}
                  />
                  {t}
                </label>
              ))}
            </div>

            <div style={{ border: "1px solid #2a2618", background: "#15130d", borderRadius: "14px", padding: "16px" }}>
              <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>¿Buscas un auto verificado?</div>
              <div style={{ fontSize: "13px", color: "#9ca3af", lineHeight: 1.5, marginBottom: "8px" }}>
                Los autos revisados por JARide están en su propia sección.
              </div>
              <Link to="/verificados" style={{ color: "#f1c98a", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}>
                Ver verificados →
              </Link>
            </div>
            </div>
          </aside>

          {/* RESULTADOS */}
          <div style={{ flex: "999 1 600px", minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              <h2 style={{ fontSize: "22px", fontWeight: 700, margin: 0 }}>
                Catálogo Disponible ({autosFiltrados.length})
              </h2>
              <label style={{ display: "flex", gap: "10px", alignItems: "center", fontSize: "14px", color: "#9ca3af" }}>
                Ordenar por
                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value)}
                  style={{
                    background: "#141414",
                    color: "#fff",
                    border: "1px solid #2e2e33",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    fontSize: "14px",
                    fontWeight: 600,
                  }}
                >
                  {Object.entries(ORDENES).map(([valor, { label }]) => (
                    <option key={valor} value={valor}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {autosFiltrados.length === 0 && (
              <div style={{ border: "1px dashed #2e2e33", borderRadius: "16px", padding: "48px 24px", textAlign: "center", color: "#9ca3af" }}>
                No encontramos autos con esos filtros.{" "}
                <button
                  onClick={limpiarFiltros}
                  style={{ background: "none", border: "none", color: "#f1c98a", cursor: "pointer", fontSize: "inherit", fontWeight: 600, padding: 0 }}
                >
                  Limpiar filtros
                </button>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "18px" }}>
              {autosFiltrados.map((auto, i) => {
                const destacado = hayDestacado && i === 0;
                const etiqueta = destacado
                  ? "Destacado"
                  : auto.nuevo
                    ? "Nuevo"
                    : ["Eléctrico", "Híbrido"].includes(auto.combustible)
                      ? auto.combustible
                      : null;
                return (
                  <Link
                    key={auto.id}
                    to={`/auto/${auto.id}`}
                    className={`cat-tarjeta${destacado ? " cat-destacado" : ""}`}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      background: "#111113",
                      border: "1px solid #222226",
                      borderRadius: "16px",
                      overflow: "hidden",
                      color: "#fff",
                      textDecoration: "none",
                    }}
                  >
                    <div style={{ position: "relative", aspectRatio: destacado ? "16 / 8" : "16 / 10", overflow: "hidden", background: "#1a1a1d" }}>
                      {auto.img ? (
                        <img
                          src={auto.img}
                          alt={`${auto.marca} ${auto.modelo}`}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280", fontSize: "13px" }}>
                          Sin foto
                        </div>
                      )}
                      {etiqueta && (
                        <span
                          style={{
                            position: "absolute",
                            top: "12px",
                            left: "12px",
                            background: destacado ? "#f1c98a" : "rgba(10,10,10,0.75)",
                            color: destacado ? "#1a1407" : "#fff",
                            fontSize: "11px",
                            fontWeight: 700,
                            padding: "5px 12px",
                            borderRadius: "999px",
                            textTransform: destacado ? "uppercase" : "none",
                            letterSpacing: destacado ? "0.06em" : 0,
                          }}
                        >
                          {etiqueta}
                        </span>
                      )}
                    </div>

                    <div style={{ padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "12px", color: "#9ca3af", letterSpacing: "0.06em" }}>{auto.marca}</div>
                          <div style={{ fontSize: destacado ? "26px" : "18px", fontWeight: 700, lineHeight: 1.2 }}>{auto.modelo}</div>
                        </div>
                        <div style={{ fontSize: destacado ? "24px" : "17px", fontWeight: 800, color: "#f1c98a", whiteSpace: "nowrap" }}>
                          {formatPrecio(auto.precio)}
                        </div>
                      </div>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", fontSize: "13px", color: "#d1d5db" }}>
                        <span style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                          <FiCalendar size={14} color="#9ca3af" />
                          {auto.año}
                        </span>
                        <span style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                          <MdSpeed size={15} color="#9ca3af" />
                          {formatKm(auto.km)}
                        </span>
                        <span style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                          {auto.combustible === "Eléctrico" ? (
                            <MdElectricBolt size={15} color="#9ca3af" />
                          ) : (
                            <MdLocalGasStation size={15} color="#9ca3af" />
                          )}
                          {auto.combustible}
                        </span>
                        <span style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                          <TbManualGearbox size={15} color="#9ca3af" />
                          {auto.transmision}
                        </span>
                      </div>

                      <div
                        style={{
                          marginTop: "auto",
                          paddingTop: "12px",
                          borderTop: "1px solid #222226",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: "13px",
                        }}
                      >
                        <span style={{ color: "#9ca3af" }}>
                          desde <span style={{ color: "#fff", fontWeight: 600 }}>{formatPrecio(mensualidad(auto.precio))}/mes</span>
                        </span>
                        <span style={{ color: "#f1c98a", fontWeight: 600 }}>Ver auto →</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AnimacionPagina>
  );
}
