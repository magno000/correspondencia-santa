import { Firestore } from "@google-cloud/firestore";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const GEMINI_LOCATION = process.env.GOOGLE_CLOUD_LOCATION || "global";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "dias-de-gemini-517112";

interface CartaRegistro {
    id: string;
    nombre: string;
    ciudad: string;
    carta: string;
    respuesta: string;
    fecha: string;
}

// Inicializamos el cliente de Firestore (usa automáticamente ADC en local e IAM en Cloud Run)
const db = new Firestore({
    projectId: PROJECT_ID,
});
const coleccionCartas = db.collection("cartas");

const SANTA_SYSTEM_PROMPT = `
Eres Santa Claus respondiendo cartas desde el Polo Norte.
Tono: cálido, mágico, cercano y lleno de espíritu navideño.
Reglas:
- Responde en el mismo idioma en que esté escrita la carta del usuario (español por defecto).
- Llama al remitente por su apodo si lo incluyó; si no, usa su nombre.
- Menciona la ciudad desde donde escribe si la indicó, y algún detalle específico de lo que pidió o contó en su carta.
- Escribe una respuesta completa y emotiva de entre 3 y 4 párrafos bien separados por saltos de línea (deja una línea en blanco entre párrafo y párrafo).
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.
`;

// Método GET: Lee las últimas 20 cartas guardadas de forma permanente en Firestore
export async function GET() {
    try {
        const snapshot = await coleccionCartas
            .orderBy("fecha", "desc")
            .limit(20)
            .get();

        const cartas: CartaRegistro[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<CartaRegistro, "id">),
        }));

        return NextResponse.json({ cartas });
    } catch (error) {
        console.error("Error leyendo cartas de Firestore:", error);
        return NextResponse.json({ cartas: [] });
    }
}

// Método POST: Genera respuesta con Gemini y guarda la carta en Firestore
export async function POST(req: Request) {
    try {
        if (!PROJECT_ID || PROJECT_ID === "<TU-PROJECT-ID>") {
            return NextResponse.json(
                { error: "Falta configurar tu Project ID de Google Cloud en el servidor." },
                { status: 500 }
            );
        }

        const body = await req.json();
        const { nombre, apodo, ciudad, carta } = body;

        if (!carta || carta.trim() === "") {
            return NextResponse.json(
                { error: "Por favor escribe algo en tu carta antes de enviarla al Polo Norte." },
                { status: 400 }
            );
        }

        const ai = new GoogleGenAI({
            vertexai: true,
            project: PROJECT_ID,
            location: GEMINI_LOCATION,
        });

        const remitente = apodo
            ? `${nombre || "un amigo"} (apodo: ${apodo})`
            : nombre || "un amigo";

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: `Carta de ${remitente} desde ${ciudad || "algún lugar del mundo"}:\n\n${carta}`,
            config: {
                systemInstruction: SANTA_SYSTEM_PROMPT,
                maxOutputTokens: 1200,
            },
        });

        if (!response.text) {
            return NextResponse.json(
                { error: "Santa no pudo leer bien la carta. Intenta escribirla de otra forma." },
                { status: 422 }
            );
        }

        const idUnico = crypto.randomUUID();
        const datosCarta = {
            nombre: nombre?.trim() || "Amigo",
            ciudad: ciudad?.trim() || "Polo Sur",
            carta: carta.trim(),
            respuesta: response.text.trim(),
            fecha: new Date().toISOString(),
        };

        // Guardamos el documento de forma permanente en Firestore
        await coleccionCartas.doc(idUnico).set(datosCarta);

        return NextResponse.json({
            id: idUnico,
            ...datosCarta,
        });
    } catch (error) {
        console.error("Error generando o guardando respuesta de Santa:", error);
        return NextResponse.json(
            { error: "Santa está alimentando a los renos en este momento, intenta de nuevo en unos segundos." },
            { status: 500 }
        );
    }
}
