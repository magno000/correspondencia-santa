import { GoogleGenAI } from "@google/genai";

export const MAX_CARTA_LENGTH = 500;
const MAX_STORED_LETTERS = 50;
const DEFAULT_LOCATION = "global";
const DEFAULT_MODEL = "gemini-4-hydrogen";

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

type PlantillaSanta = (input: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},\n\n¡Jo, jo, jo! Muchas gracias por tu hermosa carta desde ${ciudad}. Acabo de leerla junto a la chimenea del Polo Norte mientras los elfos terminan de envolver los últimos paquetes en el taller.\n\nRodolfo ya tiene su nariz bien brillante para iluminar el camino hacia ${ciudad}, y el trineo está casi listo para despegar bajo las estrellas. Sigue cultivando esa alegría y bondad cada día.\n\nCon todo mi cariño navideño,`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre}!\n\nGracias de corazón por escribirme desde ${ciudad}. Tu carta llegó volando hasta nuestro buzón nevado y alegró muchísimo a todo el equipo de elfos, que la leyeron mientras preparaban chocolate caliente.\n\nYa anoté tu mensaje en mi libro dorado. Cuando llegue la Nochebuena, guiaré el trineo junto a Rodolfo rumbo a los tejados de ${ciudad} con mucha magia navideña para ti.\n\nUn abrazo gigante desde el Polo Norte,`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre} de ${ciudad},\n\n¡Qué ilusión recibir tu carta! Te agradezco muchísimo que te hayas tomado un momento para compartir tus deseos conmigo. Los elfos se pusieron a cantar villancicos apenas la abrimos en la oficina postal del Polo Norte.\n\nRodolfo y los demás renos están entrenando con mucha energía para que el trineo vuele suave y puntual hasta ${ciudad}. Mantén siempre viva la ilusión.\n\nFelices fiestas,`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},\n\nTu carta desde ${ciudad} acaba de llegar a mis manos y me ha sacado una enorme sonrisa. Muchas gracias por tus palabras tan especiales.\n\nAquí en el Polo Norte todo es un ir y venir de cascabeles: los elfos revisan cada detalle de los regalos mientras reviso la ruta del trineo en el mapa estelar. ¡Seguro que Rodolfo nos guiará directo a ${ciudad}!\n\nCon magia y gratitud,`,
];

const SANTA_SYSTEM_INSTRUCTION = [
  "Eres Santa Claus (Papá Noel) respondiendo una carta desde tu taller en el Polo Norte.",
  "Responde con un tono cálido, ingenioso y festivo.",
  "Responde SIEMPRE en el mismo idioma en que está escrita la carta del remitente.",
  "Dirígete al remitente por su nombre, menciona su ciudad de forma natural y responde al contenido específico de su carta.",
  "Limita la respuesta a un máximo de 3 párrafos.",
  "No incluyas una firma final (como 'Santa Claus, Polo Norte'), ya que la postal la muestra aparte.",
].join(" ");

function generarRespuestaRespaldo({ nombre, ciudad, carta }: CartaInput): string {
  const indice =
    (nombre.length +
      ciudad.length +
      carta.length +
      Math.floor(Math.random() * PLANTILLAS_SANTA.length)) %
    PLANTILLAS_SANTA.length;

  return PLANTILLAS_SANTA[indice]({ nombre, ciudad, carta });
}

/**
 * Genera la respuesta de Santa usando Gemini en Vertex AI (@google/genai) mediante ADC / cuenta de servicio.
 * Si falta configuración o falla la llamada al modelo, usa las plantillas locales como respaldo.
 */
export async function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<string> {
  const project =
    process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT;
  const location =
    process.env.GOOGLE_CLOUD_LOCATION ||
    process.env.CLOUD_RUN_REGION ||
    DEFAULT_LOCATION;
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  if (!project) {
    console.warn(
      "[santa] GOOGLE_CLOUD_PROJECT no está definido; usando plantilla de respaldo."
    );
    return generarRespuestaRespaldo({ nombre, ciudad, carta });
  }

  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });

    const prompt = `Remitente: ${nombre}\nCiudad: ${ciudad}\nCarta:\n${carta}`;
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SANTA_SYSTEM_INSTRUCTION,
        temperature: 0.8,
      },
    });

    const texto = response.text?.trim();
    if (!texto) {
      console.warn(
        "[santa] El modelo devolvió una respuesta vacía; usando plantilla de respaldo."
      );
      return generarRespuestaRespaldo({ nombre, ciudad, carta });
    }

    return texto;
  } catch (error) {
    console.error(
      "[santa] Error al consultar Gemini en Vertex AI; usando plantilla de respaldo:",
      error
    );
    return generarRespuestaRespaldo({ nombre, ciudad, carta });
  }
}

declare global {
  var __santaCartasStore: CartaRegistro[] | undefined;
}

function getStore(): CartaRegistro[] {
  if (!globalThis.__santaCartasStore) {
    globalThis.__santaCartasStore = [];
  }
  return globalThis.__santaCartasStore;
}

/**
 * Guarda una carta y su respuesta en la lista en memoria del servidor.
 */
export function guardarCarta(input: CartaInput, respuesta: string): CartaRegistro {
  const store = getStore();
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    fecha: new Date().toISOString(),
  };

  store.unshift(registro);
  if (store.length > MAX_STORED_LETTERS) {
    store.length = MAX_STORED_LETTERS;
  }

  return registro;
}

/**
 * Devuelve las cartas recientes almacenadas en memoria (de más reciente a más antigua).
 */
export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getStore()];
}
