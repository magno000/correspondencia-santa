# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier usuario escribir una carta a Santa Claus (indicando su nombre, su ciudad y su mensaje) y recibir una respuesta personalizada en formato de postal del Polo Norte, además de consultar las cartas enviadas recientemente almacenadas de forma permanente.

La aplicación está construida y empaquetada desde el inicio para desplegarse como contenedor en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework**: Next.js `15.x` (App Router, `output: "standalone"`)
- **Lenguaje**: TypeScript (`strict: true`)
- **UI y estilos**: React `19.x` + Tailwind CSS `v4` (`@tailwindcss/postcss`)
- **Tipografías**: Google Fonts (`Plus Jakarta Sans` y `Caveat`) cargadas vía `<link>` en `src/app/layout.tsx`
- **IA Generativa**: SDK oficial `@google/genai` (`^3.9.0`) configurado para **Vertex AI** (`vertexai: true`, autenticación mediante ADC / cuenta de servicio, sin API keys)
- **Modelo por defecto**: `gemini-3.8-flash` (configurable vía `GEMINI_MODEL`)
- **Base de datos**: **Google Cloud Firestore** mediante `@google-cloud/firestore` (`^9.4.1`), colección `cartas` (autenticación automática vía ADC en local e IAM en Cloud Run)
- **Runtime / Contenedor**: Node.js `22` (`node:22-alpine` en producción)
- **Despliegue objetivo**: Google Cloud Run (puerto `8080`, `HOSTNAME="0.0.0.0"`)

---

## 3. Funcionalidades

### Formulario de envío (panel izquierdo)
- Tres campos: **Tu nombre**, **Tu ciudad** y **Tu carta para Santa** (todos obligatorios en el cliente; en `POST /api/carta`, `carta` es obligatorio y `nombre`/`ciudad` cuentan con valores por defecto si se omiten).
- Contador en vivo de caracteres con un máximo de **1500 caracteres**.
- **Chips de sugerencias rápidas** (*App con Gemini*, *Deseo navideño*, *Write in English*) para rellenar el texto de la carta con un clic.
- Estado de carga visible al enviar (*"Enviando al Polo Norte..."* en el botón y *"Los elfos están entregando tu carta..."* en el buzón).

### Postal de Santa (panel derecho, pestaña 1)
- Muestra la respuesta de Santa en formato de postal aérea navideña (*Correo Aéreo • Polo Norte*, sello `25 DIC`, destinatario con nombre y ciudad, cuerpo de 3 a 4 párrafos, firma *"Santa Claus, Polo Norte"* y fecha).
- Estado inicial de bienvenida antes de enviar la primera carta (*"Tu postal aparecerá aquí"*).

### Cartas recientes (panel derecho, pestaña 2)
- Consulta `GET /api/carta` al cargar la página y tras cada nuevo envío.
- Obtiene desde **Firestore** las últimas **20 cartas** ordenadas por `fecha` descendente.
- Muestra el contador de cartas registradas y cada tarjeta con remitente, ciudad, fecha, texto de la carta enviada y la respuesta de Santa.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── public/
│   └── .gitkeep                    # Mantiene el directorio public para el build Docker
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts        # Endpoints GET (últimas 20 en Firestore) y POST (Vertex AI + guardado en Firestore)
│   │   ├── globals.css             # Configuración Tailwind v4, fondos noche polar/carmesí, glassmorphism y scrollbar
│   │   ├── layout.tsx              # Metadatos, idioma "es", tema oscuro y fuentes Plus Jakarta Sans y Caveat
│   │   └── page.tsx                # Interfaz principal en dos paneles con luces navideñas animadas (Client Component)
│   └── lib/
│       └── santa.ts                # Módulo legado con plantillas de respaldo y almacén en memoria (no importado actualmente)
├── .dockerignore                   # Excluye node_modules, .next, .git y .env*
├── .gcloudignore                   # Excluye node_modules, .next, .git y .env*
├── .gitignore                      # Reglas estándar Next.js y .env*
├── Dockerfile                      # Build multi-etapa (deps -> builder -> runner en 0.0.0.0:8080)
├── next.config.ts                  # Configurado con output: "standalone"
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── SPEC.md
```

---

## 5. Cómo correr en local

### Requisitos previos
- Autenticación local con Google Cloud ADC para que **Vertex AI** y **Firestore** funcionen en desarrollo:
  ```powershell
  gcloud auth application-default login
  ```
- Variables de entorno opcionales: `GOOGLE_CLOUD_PROJECT` (por defecto `dias-de-gemini-517112`), `GOOGLE_CLOUD_LOCATION` (por defecto `global`) y `GEMINI_MODEL` (por defecto `gemini-3.8-flash`).

### Modo desarrollo

1. Abre una terminal en la raíz del proyecto:
   ```powershell
   cd correspondencia-santa
   ```
2. Inicia el servidor de desarrollo:
   ```powershell
   npm run dev
   ```
3. Abre en tu navegador: `http://localhost:3000`

### Modo producción (`standalone`, igual que en Cloud Run)

1. Compila el proyecto:
   ```powershell
   npm run build
   ```
2. Arranca el servidor standalone en el puerto `8080`:
   ```powershell
   $env:PORT="8080"
   $env:HOSTNAME="127.0.0.1"
   node .next\standalone\server.js
   ```
3. Abre en tu navegador: `http://localhost:8080`

---

## 6. Cómo desplegar en Cloud Run

Asegúrate de tener `gcloud` autenticado (`gcloud auth login`), un proyecto seleccionado (`gcloud config set project TU_PROYECTO_ID`), las APIs de Vertex AI y Firestore habilitadas, y la cuenta de servicio de Cloud Run con permisos IAM para ambos servicios.

Desde la raíz del proyecto (`correspondencia-santa/`), ejecuta:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region europe-southwest1 \
  --allow-unauthenticated
```

Cloud Run utilizará el `Dockerfile` multi-etapa y `.gcloudignore`, construirá la imagen con `output: "standalone"` y expondrá el servicio en el puerto `8080` (`0.0.0.0`).

---

## 7. Decisiones tomadas

- **Persistencia permanente con Google Cloud Firestore (`src/app/api/carta/route.ts`)**: Se reemplazó el almacenamiento en memoria por **Firestore** (`@google-cloud/firestore`) usando la colección `cartas`. En `POST /api/carta` cada documento se guarda con un UUID (`crypto.randomUUID()`) y marca de tiempo ISO (`fecha`), mientras que `GET /api/carta` consulta los 20 registros más recientes ordenados por `fecha` descendente. El cliente utiliza automáticamente ADC en local y la cuenta de servicio IAM en Cloud Run.
- **Integración directa con Gemini en Vertex AI (`src/app/api/carta/route.ts`)**: La generación de respuestas se integró directamente en el endpoint `POST` con `@google/genai` (`vertexai: true`), leyendo `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` y `GEMINI_MODEL` (por defecto `gemini-3.8-flash`). El `systemInstruction` solicita respuestas cálidas de 3 a 4 párrafos en el idioma de la carta (`maxOutputTokens: 1200`), admitiendo también un campo opcional `apodo` en el cuerpo de la petición. Si falla la llamada al modelo, devuelve un error `500` (o `422` si la respuesta está vacía) en lugar de usar plantillas locales de respaldo.
- **Rediseño visual nocturno y carmesí (`src/app/page.tsx`, `src/app/globals.css`, `src/app/layout.tsx`)**: Se adoptó un tema oscuro con panel izquierdo azul noche polar (`left-polar-bg`), panel derecho carmesí (`right-crimson-bg`), tarjetas con efecto glassmorphism, tira de luces navideñas animadas y tarjetas de historial que muestran tanto la carta original como la respuesta de Santa.
- **Límite ampliado a 1500 caracteres**: El formulario de `src/app/page.tsx` amplía `MAX_CARACTERES` de 500 a `1500` caracteres.
- **Next.js `output: "standalone"`**: Reduce drásticamente el tamaño final de la imagen Docker al copiar únicamente los archivos necesarios para producción.

---

## 8. Pendientes

- [x] **Conectar un modelo de IA**: Integrado `@google/genai` con Vertex AI (`gemini-3.8-flash` por defecto).
- [x] **Persistencia permanente con Firestore**: Reemplazado el almacén en memoria por la colección `cartas` en Google Cloud Firestore (`@google-cloud/firestore`) en `src/app/api/carta/route.ts`.
- [ ] **Habilitar APIs y configurar IAM/variables en Cloud Run**: Verificar que `aiplatform.googleapis.com` y `firestore.googleapis.com` (base de datos en modo Native) estén activas en el proyecto y configurar `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` y `GEMINI_MODEL` en el servicio de Cloud Run.
- [ ] **Validación en servidor y seguridad**: Reforzar en `POST /api/carta` la validación de longitud máxima (`1500` caracteres), filtrado básico de contenido y limitación de tasa (*rate limiting*).
- [ ] **Limpieza de código legado**: Eliminar `src/lib/santa.ts` (ya sin uso) y los archivos de respaldo `.txt` en `src/app/` si no se necesitan.
- [ ] **Pruebas automatizadas**: Añadir tests unitarios/integración para los endpoints `GET` y `POST` de `/api/carta`.
