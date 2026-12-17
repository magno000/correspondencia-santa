# Plan de Implementación: La Correspondencia de Santa

Este plan describe la creación desde cero de la aplicación web **La Correspondencia de Santa** usando **Next.js (App Router)**, **TypeScript** y **Tailwind CSS**, preparada para desplegarse en **Google Cloud Run**.

> [!NOTE]
> El directorio del proyecto está vacío. Al revisar el entorno local se detectó **Node.js v22.12.0**, pero el `npm` global en `%APPDATA%\npm` tiene un módulo faltante (`graceful-fs`). Durante la ejecución usaremos el `npm` incluido con la instalación principal de Node.js (o `npx` desde `Program Files\nodejs`) para inicializar e instalar dependencias sin bloqueos.

---

## 1. Estructura de archivos prevista

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts        # Endpoints POST y GET
│   │   ├── globals.css             # Estilos base y paleta navideña
│   │   ├── layout.tsx              # Metadatos, fuentes y estructura raíz
│   │   └── page.tsx                # Interfaz principal en dos paneles
│   └── lib/
│       └── santa.ts                # Plantillas de respuesta y almacén en memoria
├── next.config.ts                  # output: 'standalone' para Cloud Run
├── package.json
├── tsconfig.json
├── Dockerfile                      # Multi-etapa, escucha en 0.0.0.0:8080
├── .dockerignore
├── .gcloudignore
└── .gitignore
```

---

## 2. Lógica de negocio y backend

### `src/lib/santa.ts`
- **Tipos**: `CartaInput` (`nombre`, `ciudad`, `carta`) y `CartaRegistro` (incluye `id`, `respuesta`, `fecha`).
- **Función `generarRespuesta({ nombre, ciudad, carta })`**:
  - Selecciona entre varias plantillas cálidas y festivas en español (sin IA por ahora).
  - Incorpora el `nombre` y la `ciudad` del remitente, menciona a los elfos, a Rodolfo o al trineo, y agradece la carta.
  - Mantiene una firma limpia y desacoplada para poder sustituirla fácilmente en el futuro por una llamada a un modelo de IA (por ejemplo, Gemini).
- **Almacén en memoria**:
  - Lista en memoria del servidor (anclada a `globalThis` en desarrollo para sobrevivir a recargas HMR) que guarda las cartas más recientes (p. ej. límite razonable de las últimas 50 entradas, ordenadas de más reciente a más antigua).

### `src/app/api/carta/route.ts`
- **`POST /api/carta`**:
  - Parsea el JSON recibido y valida que `nombre`, `ciudad` y `carta` sean cadenas no vacías tras aplicar `.trim()`.
  - Valida que `carta.trim().length <= 500` caracteres.
  - Devuelve `400 Bad Request` con mensaje claro en español si falla alguna validación.
  - Genera la respuesta con `generarRespuesta(...)`, guarda el registro en memoria y responde `201 Created` con el registro completo.
- **`GET /api/carta`**:
  - Devuelve la lista de cartas recientes en JSON (`200 OK`) para poblar la pestaña **"Cartas recientes"**.

---

## 3. Interfaz de usuario (`src/app/page.tsx`)

- **Estética navideña cálida**:
  - Fondo pergamino/crema cálido, acentos rojo acebo, verde pino y detalles dorados, con alto contraste y tipografía legible en móvil y escritorio.
- **Diseño responsivo en dos paneles**:
  - **Panel izquierdo — Formulario**:
    - Campos: **"Tu nombre"**, **"Tu ciudad"** y **"Tu carta para Santa"** (con contador en vivo `0/500`).
    - **Chips de sugerencias rápidas** para rellenar o inspirar la carta con un clic.
    - Botón **"Enviar carta al Polo Norte"** que muestra el estado de carga **"Los elfos están entregando tu carta..."** mientras se procesa la petición.
    - Mensajes de error claros si falta algún campo o falla la red.
  - **Panel derecho — Buzón postal navideño**:
    - Pestaña **"Postal de Santa"**: muestra la respuesta en formato de postal navideña (con matasellos del Polo Norte, nombre y ciudad del destinatario y cuerpo de la carta), o una vista de bienvenida antes del primer envío.
    - Pestaña **"Cartas recientes"**: muestra el historial obtenido desde `GET /api/carta` (actualizado automáticamente al enviar una nueva carta) y permite revisar la postal de cada envío.

---

## 4. Configuración para Google Cloud Run

- **`next.config.ts`**: configurado con `output: 'standalone'`.
- **`Dockerfile`**:
  - Etapa `deps`: instala dependencias de producción/compilación con `npm ci`.
  - Etapa `builder`: ejecuta `npm run build` generando `.next/standalone`.
  - Etapa `runner`: imagen ligera `node:22-alpine`, usuario no-root (`nextjs`), copia `.next/standalone`, `.next/static` y `public` (si aplica), expone el puerto `8080` y configura `ENV HOSTNAME="0.0.0.0"` y `ENV PORT=8080`.
- **`.dockerignore` y `.gcloudignore`**: excluyen `node_modules`, `.next`, `.git` y cualquier archivo `.env*`.
- **`.gitignore`**: configuración estándar de Next.js incluyendo `.env*`.

---

## 5. Verificación posterior a la implementación

1. Ejecutar `npx tsc --noEmit` y `npm run build` para comprobar que no hay errores de tipos ni de empaquetado `standalone`.
2. Levantar el servidor local y verificar:
   - Validaciones de `POST /api/carta` (campos vacíos y límite de 500 caracteres).
   - Flujo completo de `POST /api/carta` y `GET /api/carta`.
   - Renderizado y comportamiento de la interfaz.

---

¿Apruebas este plan para comenzar a crear el proyecto y los archivos?
