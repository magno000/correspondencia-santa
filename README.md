# 🎅 La Correspondencia de Santa

Aplicación web navideña interactiva donde cualquier persona puede escribir su carta a Santa Claus y recibir una respuesta personalizada en formato de postal del Polo Norte, impulsada por **Google Gemini en Vertex AI**, con historial persistente en **Google Cloud Firestore** y lista para desplegar en **Google Cloud Run**.

🌐 **Demo en vivo:** https://correspondencia-santa-472235428935.europe-southwest1.run.app

---

## ✨ Funcionalidades

- **Formulario de envío interactivo**:
  - Campos de nombre, ciudad y carta (hasta **1500 caracteres** con contador en vivo).
  - Chips de sugerencias rápidas (*App con Gemini*, *Deseo navideño*, *Write in English*).
  - Estado de carga animado mientras Santa redacta la respuesta.
- **Postal de Santa**:
  - Respuesta generada por **Gemini (`gemini-3.8-flash`)** en el mismo idioma en el que esté escrita la carta.
  - Diseño en formato de correo aéreo del Polo Norte con sello navideño, firma y fecha.
- **Cartas recientes (Firestore)**:
  - Consulta y muestra las últimas **20 cartas** guardadas de forma permanente en la colección `cartas` de **Cloud Firestore**, junto con la respuesta de Santa.

---

## 🛠️ Stack técnico

- **Framework**: Next.js 15 (App Router, `output: "standalone"`)
- **Lenguaje**: TypeScript (`strict: true`)
- **UI y estilos**: React 19 + Tailwind CSS v4
- **IA Generativa**: `@google/genai` sobre **Vertex AI** (autenticación vía ADC / IAM, sin API keys)
- **Base de datos**: `@google-cloud/firestore` (**Google Cloud Firestore**)
- **Despliegue**: Docker multi-etapa en **Google Cloud Run** (Node.js 22, puerto `8080`)

---

## 📁 Estructura del proyecto

```text
correspondencia-santa/
├── src/
│   └── app/
│       ├── api/carta/route.ts   # Endpoints GET (Firestore) y POST (Vertex AI + Firestore)
│       ├── globals.css          # Estilos Tailwind v4, fondos y glassmorphism
│       ├── layout.tsx           # Metadatos, idioma "es" y fuentes Google Fonts
│       └── page.tsx             # Interfaz en dos paneles (Client Component)
├── Dockerfile                   # Build multi-etapa para Cloud Run (0.0.0.0:8080)
├── next.config.ts               # output: "standalone"
├── SPEC.md                      # Especificación técnica del proyecto
└── package.json
```

---

## 🚀 Cómo ejecutarlo en local

### Requisitos previos

- **Node.js 22+**
- Cuenta de Google Cloud con **Vertex AI** y **Firestore** (modo Native) habilitados, y autenticación local con ADC:

```powershell
gcloud auth application-default login
```

### Variables de entorno (opcionales)

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `GOOGLE_CLOUD_PROJECT` | ID del proyecto de Google Cloud | `dias-de-gemini-517112` |
| `GOOGLE_CLOUD_LOCATION` | Región de Vertex AI | `global` |
| `GEMINI_MODEL` | Modelo de Gemini a utilizar | `gemini-3.8-flash` |

### Desarrollo

```powershell
npm install
npm run dev
```

Abre `http://localhost:3000` en tu navegador.

### Producción (`standalone`)

```powershell
npm run build
$env:PORT="8080"
$env:HOSTNAME="127.0.0.1"
node .next\standalone\server.js
```

---

## ☁️ Despliegue en Google Cloud Run

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region europe-southwest1 \
  --allow-unauthenticated
```

---

## 📄 Documentación adicional

Consulta [SPEC.md](./SPEC.md) para ver el detalle completo de arquitectura, decisiones de diseño y próximos pasos.
