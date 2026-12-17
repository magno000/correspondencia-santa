"use client";

import {
    type FormEvent,
    useCallback,
    useEffect,
    useState,
} from "react";

// ============================================================
// TIPOS E INTERFACES
// ============================================================

interface CartaRegistro {
    id: string;
    nombre: string;
    ciudad: string;
    carta: string;
    respuesta: string;
    fecha: string;
}

// ============================================================
// CONSTANTES
// ============================================================

const MAX_CARACTERES = 1500;

const SUGERENCIAS = [
    {
        etiqueta: "App con Gemini",
        icono: "💻",
        texto: "Hola Santa, este año estuve construyendo aplicaciones con Google Gemini y Cloud Run. ¡Me encantaría seguir aprendiendo mucha tecnología!",
    },
    {
        etiqueta: "Deseo navideño",
        icono: "🎄",
        texto: "Querido Santa, deseo mucha salud, paz y alegría para toda mi familia y amigos esta Navidad.",
    },
    {
        etiqueta: "Write in English",
        icono: "🌐",
        texto: "Dear Santa, thank you for all the magic this year! Please send my warmest wishes to Rudolph and all the elves at the workshop.",
    },
];

const LUCES = [
    "#ef4444",
    "#f59e0b",
    "#10b981",
    "#3b82f6",
    "#ec4899",
    "#f59e0b",
    "#10b981",
    "#ef4444",
    "#8b5cf6",
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#ec4899",
    "#3b82f6",
];

// ============================================================
// FUNCIONES AUXILIARES
// ============================================================

function formatearFecha(iso: string): string {
    try {
        return new Intl.DateTimeFormat("es-ES", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
        }).format(new Date(iso));
    } catch {
        return "";
    }
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function HomePage() {
    // --------------------------------------------------------
    // ESTADOS
    // --------------------------------------------------------

    const [nombre, setNombre] = useState("");
    const [ciudad, setCiudad] = useState("");
    const [carta, setCarta] = useState("");

    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [tab, setTab] = useState<"postal" | "recientes">("postal");

    const [postalActual, setPostalActual] =
        useState<CartaRegistro | null>(null);

    const [recientes, setRecientes] = useState<CartaRegistro[]>([]);
    const [cargando, setCargando] = useState(true);

    // --------------------------------------------------------
    // CARGAR CARTAS RECIENTES
    // --------------------------------------------------------

    const cargarRecientes = useCallback(async () => {
        try {
            const res = await fetch("/api/carta", {
                cache: "no-store",
            });

            if (!res.ok) {
                return;
            }

            const data = (await res.json()) as {
                cartas?: CartaRegistro[];
            };

            if (Array.isArray(data.cartas)) {
                setRecientes(data.cartas);
            }
        } catch {
            // Silencioso en carga inicial.
        } finally {
            setCargando(false);
        }
    }, []);

    // --------------------------------------------------------
    // EFECTO INICIAL
    // --------------------------------------------------------

    useEffect(() => {
        void cargarRecientes();
    }, [cargarRecientes]);

    // --------------------------------------------------------
    // ENVIAR CARTA A SANTA
    // --------------------------------------------------------

    const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError(null);

        const n = nombre.trim();
        const c = ciudad.trim();
        const m = carta.trim();

        // Validación de campos obligatorios.
        if (!n || !c || !m) {
            setError(
                "Por favor completa tu nombre, tu ciudad y tu carta antes de enviarla."
            );
            return;
        }

        setEnviando(true);
        setTab("postal");

        try {
            const res = await fetch("/api/carta", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre: n,
                    ciudad: c,
                    carta: m,
                }),
            });

            const data = (await res.json()) as CartaRegistro & {
                error?: string;
            };

            if (!res.ok) {
                setError(
                    data.error ??
                    "No se pudo entregar tu carta. Intenta de nuevo."
                );
                return;
            }

            // Actualizar la postal recibida.
            setPostalActual(data);

            // Limpiar el campo de texto.
            setCarta("");

            // Actualizar el listado de cartas.
            await cargarRecientes();
        } catch {
            setError(
                "Problema de conexión con el Polo Norte. Inténtalo de nuevo."
            );
        } finally {
            setEnviando(false);
        }
    };

    // ========================================================
    // RENDERIZADO
    // ========================================================

    return (
        <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">

            {/* ==================================================
                PANEL IZQUIERDO: FORMULARIO DE CARTAS
            ================================================== */}

            <section className="left-polar-bg flex flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-5 lg:px-12 lg:py-10">

                <div>

                    {/* ETIQUETAS SUPERIORES */}

                    <div className="mb-5 flex flex-wrap items-center gap-2.5">

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200">
                            <span className="text-indigo-400">✦</span>
                            12 días Gemini
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600/40 bg-slate-800/60 px-3 py-1 text-xs font-medium text-slate-300">
                            <span className="text-sky-400">❄</span>
                            Edición Polo Norte
                        </span>

                    </div>

                    {/* TÍTULO PRINCIPAL */}

                    <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[40px] lg:leading-[1.12]">
                        La Correspondencia de Santa{" "}
                        <span className="text-indigo-300">✦</span>
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300/90 sm:text-base">
                        Escribe tu carta aquí y mírala llegar en tiempo real
                        al buzón navideño de Santa. Responde en el idioma en
                        que le escribas.
                    </p>

                    {/* TARJETA DEL FORMULARIO */}

                    <div className="glass-card-dark mt-7 rounded-2xl p-5 shadow-2xl sm:p-6">

                        <form
                            onSubmit={manejarEnvio}
                            className="space-y-4"
                            noValidate
                        >

                            {/* NOMBRE Y CIUDAD */}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <div>

                                    <label
                                        htmlFor="nombre"
                                        className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                                    >
                                        <span>👤</span>
                                        TU NOMBRE
                                    </label>

                                    <input
                                        id="nombre"
                                        type="text"
                                        value={nombre}
                                        onChange={(e) =>
                                            setNombre(e.target.value)
                                        }
                                        placeholder="Ej. Natalia"
                                        disabled={enviando}
                                        className="w-full rounded-xl border border-white/10 bg-[#0a0e1a]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none disabled:opacity-50"
                                    />

                                </div>

                                <div>

                                    <label
                                        htmlFor="ciudad"
                                        className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                                    >
                                        <span>📍</span>
                                        TU CIUDAD
                                    </label>

                                    <input
                                        id="ciudad"
                                        type="text"
                                        value={ciudad}
                                        onChange={(e) =>
                                            setCiudad(e.target.value)
                                        }
                                        placeholder="Ej. Madrid"
                                        disabled={enviando}
                                        className="w-full rounded-xl border border-white/10 bg-[#0a0e1a]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none disabled:opacity-50"
                                    />

                                </div>

                            </div>

                            {/* CAMPO DE LA CARTA */}

                            <div>

                                <div className="mb-1.5 flex items-center justify-between">

                                    <label
                                        htmlFor="carta"
                                        className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                                    >
                                        <span>✉️</span>
                                        TU CARTA PARA SANTA
                                    </label>

                                    <span className="text-xs font-medium text-slate-400">
                                        {carta.length}/{MAX_CARACTERES}
                                    </span>

                                </div>

                                <textarea
                                    id="carta"
                                    rows={5}
                                    maxLength={MAX_CARACTERES}
                                    value={carta}
                                    onChange={(e) =>
                                        setCarta(e.target.value)
                                    }
                                    placeholder="Querido Santa, este año quiero contarte..."
                                    disabled={enviando}
                                    className="w-full resize-none rounded-xl border border-white/10 bg-[#0a0e1a]/90 px-3.5 py-3 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none disabled:opacity-50"
                                />

                            </div>

                            {/* SUGERENCIAS DE TEXTO */}

                            <div className="flex flex-wrap gap-2 pt-1">

                                {SUGERENCIAS.map((sug, i) => (

                                    <button
                                        key={i}
                                        type="button"
                                        disabled={enviando}
                                        onClick={() => {
                                            setError(null);
                                            setCarta(sug.texto);
                                        }}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/15 disabled:opacity-50"
                                    >
                                        <span>{sug.icono}</span>
                                        {sug.etiqueta}
                                    </button>

                                ))}

                            </div>

                            {/* MENSAJE DE ERROR */}

                            {error && (

                                <div
                                    role="alert"
                                    className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-3.5 py-2.5 text-xs font-medium text-rose-200"
                                >
                                    {error}
                                </div>

                            )}

                            {/* BOTÓN DE ENVÍO */}

                            <button
                                type="submit"
                                disabled={enviando}
                                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a5b4fc] to-[#818cf8] px-5 py-3 text-sm font-bold text-[#0f172a] shadow-lg transition hover:brightness-105 disabled:opacity-60"
                            >
                                {enviando
                                    ? "Enviando al Polo Norte..."
                                    : "➤ Enviar carta a Santa"}
                            </button>

                        </form>

                    </div>

                </div>

                {/* PIE DEL PANEL IZQUIERDO */}

                <p className="mt-8 text-center text-xs text-slate-400/70">
                    Powered by Google Gemini • Listo para Google Cloud Run
                </p>

            </section>

            {/* ==================================================
                PANEL DERECHO: BUZÓN NAVIDEÑO
            ================================================== */}

            <section className="right-crimson-bg flex flex-col px-6 py-6 sm:px-10 lg:col-span-7 lg:px-12 lg:py-8">

                {/* LUCES DECORATIVAS */}

                <div className="mb-5 flex items-center justify-between px-4">

                    {LUCES.map((color, i) => (

                        <span
                            key={i}
                            className="h-2.5 w-2 animate-pulse rounded-full"
                            style={{
                                backgroundColor: color,
                                boxShadow: `0 0 10px ${color}`,
                                animationDelay: `${i * 0.2}s`,
                            }}
                        />

                    ))}

                </div>

                {/* PANEL PRINCIPAL */}

                <div className="glass-panel-crimson flex flex-1 flex-col overflow-hidden rounded-2xl shadow-2xl">

                    {/* CABECERA DEL BUZÓN */}

                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">

                        {/* IDENTIDAD DE SANTA AI */}

                        <div className="flex items-center gap-3">

                            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/10 text-2xl">
                                🎅
                            </div>

                            <div>

                                <h2 className="text-base font-bold text-white">
                                    Santa AI
                                    <span className="ml-2 text-xs font-normal text-rose-200">
                                        • Polo Norte
                                    </span>
                                </h2>

                                <p className="text-xs text-slate-300">
                                    Buzón Postal Navideño en vivo
                                </p>

                            </div>

                        </div>

                        {/* NAVEGACIÓN ENTRE PESTAÑAS */}

                        <div className="flex flex-wrap items-center gap-2">

                            <button
                                type="button"
                                onClick={() => setTab("postal")}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${tab === "postal"
                                        ? "bg-rose-600 text-white"
                                        : "text-slate-300 hover:text-white"
                                    }`}
                            >
                                ● Postal de Santa
                            </button>

                            <button
                                type="button"
                                onClick={() => setTab("recientes")}
                                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${tab === "recientes"
                                        ? "bg-white/15 text-white"
                                        : "text-slate-300 hover:text-white"
                                    }`}
                            >
                                📥 Cartas recientes

                                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px]">
                                    {recientes.length}
                                </span>

                            </button>

                        </div>

                    </div>

                    {/* CONTENIDO DINÁMICO DEL BUZÓN */}

                    <div className="flex flex-1 flex-col overflow-y-auto p-5 sm:p-7">

                        {/* ==========================================
                            PESTAÑA: POSTAL DE SANTA
                        ========================================== */}

                        {tab === "postal" ? (

                            enviando ? (

                                // ESTADO: ENVIANDO CARTA

                                <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">

                                    <div className="mb-6 animate-bounce text-6xl">
                                        🛷✨
                                    </div>

                                    <h3 className="mb-2 text-xl font-bold text-white">
                                        Los elfos están entregando tu carta...
                                    </h3>

                                    <p className="max-w-sm text-sm leading-relaxed text-slate-300">
                                        Santa está redactando tu respuesta
                                        junto a la chimenea.
                                    </p>

                                </div>

                            ) : postalActual ? (

                                // ESTADO: POSTAL RECIBIDA

                                <div className="flex flex-1 items-center justify-center py-6">

                                    <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-amber-300/30 bg-[#fffdf5] p-6 text-slate-800 shadow-2xl sm:p-8">

                                        {/* DECORACIÓN SUPERIOR */}

                                        <div className="mb-5 flex items-center justify-between border-b border-dashed border-amber-300 pb-4">

                                            <div>

                                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-700">
                                                    Correo Aéreo • Polo Norte
                                                </p>

                                                <p className="mt-2 text-sm font-semibold text-slate-700">
                                                    Para: {postalActual.nombre} — {postalActual.ciudad}
                                                </p>

                                            </div>

                                            <div className="flex h-14 w-14 flex-col items-center justify-center rounded-lg border-2 border-rose-400 text-center text-rose-600">

                                                <span className="text-xl">
                                                    🎄
                                                </span>

                                                <span className="text-[8px] font-bold">
                                                    25 DIC
                                                </span>

                                            </div>

                                        </div>

                                        {/* RESPUESTA DE SANTA */}

                                        <div className="whitespace-pre-wrap py-4 text-sm leading-7 text-slate-700 sm:text-base">
                                            {postalActual.respuesta}
                                        </div>

                                        {/* FIRMA DE SANTA */}

                                        <div className="mt-6 border-t border-dashed border-amber-300 pt-5">

                                            <p className="font-serif text-lg font-bold italic text-rose-700">
                                                Santa Claus, Polo Norte
                                            </p>

                                            <p className="mt-2 text-xs text-slate-500">
                                                {formatearFecha(postalActual.fecha)}
                                            </p>

                                        </div>

                                        {/* DECORACIÓN INFERIOR */}

                                        <div className="mt-5 text-center text-2xl">
                                            🎅 ❄️ 🎁
                                        </div>

                                    </div>

                                </div>

                            ) : (

                                // ESTADO: SIN POSTAL

                                <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">

                                    <div className="mb-5 text-6xl">
                                        📮
                                    </div>

                                    <h3 className="mb-2 text-xl font-bold text-white">
                                        Tu postal aparecerá aquí
                                    </h3>

                                    <p className="max-w-sm text-sm leading-relaxed text-slate-300">
                                        Completa el formulario de la izquierda
                                        y pulsa “Enviar carta a Santa”.
                                    </p>

                                </div>

                            )

                        ) : (

                            /* ==========================================
                               PESTAÑA: CARTAS RECIENTES
                            ========================================== */

                            cargando ? (

                                // ESTADO: CARGANDO CARTAS

                                <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">

                                    <div className="mb-4 animate-pulse text-5xl">
                                        📬
                                    </div>

                                    <p className="text-sm text-slate-300">
                                        Revisando el buzón de cartas...
                                    </p>

                                </div>

                            ) : recientes.length === 0 ? (

                                // ESTADO: SIN CARTAS

                                <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">

                                    <div className="mb-5 text-6xl">
                                        🎄
                                    </div>

                                    <h3 className="mb-2 text-xl font-bold text-white">
                                        Aún no hay cartas en el buzón
                                    </h3>

                                    <p className="max-w-sm text-sm leading-relaxed text-slate-300">
                                        ¡Envía la primera carta desde el panel izquierdo!
                                    </p>

                                </div>

                            ) : (

                                // ESTADO: LISTADO DE CARTAS

                                <div className="space-y-4">

                                    {recientes.map((item) => (

                                        <article
                                            key={item.id}
                                            className="rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-rose-300/30 hover:bg-white/10"
                                        >

                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                                                <div>

                                                    <h3 className="text-sm font-bold text-white">
                                                        ✉️ {item.nombre}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        📍 {item.ciudad}
                                                    </p>

                                                </div>

                                                <span className="rounded-full bg-rose-500/15 px-3 py-1 text-[10px] font-medium text-rose-200">
                                                    {formatearFecha(item.fecha)}
                                                </span>

                                            </div>

                                            <div className="rounded-lg border border-white/5 bg-black/10 p-3">

                                                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                                                    {item.carta}
                                                </p>

                                            </div>

                                            {item.respuesta && (

                                                <div className="mt-3 rounded-lg border border-amber-300/10 bg-amber-300/5 p-3">

                                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                                                        🎅 Respuesta de Santa
                                                    </p>

                                                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                                                        {item.respuesta}
                                                    </p>

                                                </div>

                                            )}

                                        </article>

                                    ))}

                                </div>

                            )

                        )}

                    </div>

                </div>

            </section>

        </div>
    );
}