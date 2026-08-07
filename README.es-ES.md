

# 🤖 Qwen Code CLI Wrapper

Convierte el Qwen Code CLI en endpoints compatibles con OpenAI utilizando Hono. Accede a capacidades avanzadas de IA a través de una interfaz API estandarizada, impulsada por autenticación OAuth2 y una integración perfecta con el ecosistema de Qwen Code.

## ✨ Características

- 🔐 **Autenticación OAuth2** - Utiliza las credenciales de tu Qwen Code CLI de forma transparente
- 🎯 **API Compatible con OpenAI** - Sustitución directa para endpoints de OpenAI
- 📚 **Soporte para SDK de OpenAI** - Funciona con los SDK y bibliotecas oficiales de OpenAI
- 🌐 **Integración de Terceros** - Compatible con Open WebUI, Cline y más
- 🛡️ **Seguridad de Clave API** - Capa de autenticación opcional para el acceso a los endpoints
- ⚡ **Servidor Independiente** - Se ejecuta de forma independiente con el framework Hono
- 🔄 **Gestión Inteligente de Tokens** - Actualización automática de tokens con almacenamiento en memoria
- 📡 **Transmisión en Tiempo Real** - Eventos enviados por el servidor para respuestas en vivo
- 🏗️ **Arquitectura Limpia** - Código bien estructurado y mantenible
- 📊 **Registro de Depuración** - Registro exhaustivo para solucionar problemas

## 🚀 Inicio Rápido

### Requisitos Previos

1. **Cuenta de Qwen** con acceso a Code CLI
2. **Node.js** (v18 o superior)
3. **npm** o **yarn** como gestor de paquetes

### Paso 1: Obtener Credenciales OAuth2

Necesitas credenciales OAuth2 del Qwen Code CLI oficial.

#### Usando Qwen Code CLI

1. **Instalar Qwen Code CLI**:
   ```bash
   npm install -g @qwen-code/qwen-code@latest
   ```

2. **Iniciar Qwen Code y autenticarse**:
   ```bash
   qwen
   ```

   Selecciona tu método de autenticación preferido cuando se te solicite.

3. **Ubicar el archivo de credenciales**:

   **Windows:**
   ```
   C:\Users\USERNAME\.qwen\oauth_creds.json
   ```

   **macOS/Linux:**
   ```
   ~/.qwen/oauth_creds.json
   ```

4. **Copiar las credenciales**:
   El archivo contiene JSON en este formato:
   ```json
   {
     "access_token": "your_access_token_here",
     "refresh_token": "your_refresh_token_here",
     "expiry_date": 1700000000000,
     "resource_url": "https://your-endpoint.com/v1",
     "token_type": "Bearer"
   }
   ```

### Paso 2: Configuración del Entorno

Crea un archivo `.env` (o usa variables de entorno):
```bash
# Obligatorio: JSON de autenticación de Qwen Code CLI
QWEN_CLI_AUTH={"access_token":"your_access_token","refresh_token":"your_refresh_token","expiry_date":1700000000000,"resource_url":"https://your-endpoint.com/v1","token_type":"Bearer"}

# Opcional: Clave API para autenticación de cliente (si se establece, los usuarios deben proporcionarla en el encabezado Authorization)
# OPENAI_API_KEY=sk-your-secret-key-here

# Opcional: Anulación del modelo predeterminado
# OPENAI_MODEL=qwen3-coder-plus

# Opcional: URL base personalizada (utilizará resource_url de OAuth si está disponible)
# OPENAI_BASE_URL=https://api-inference.modelscope.cn/v1

# Opcional: Puerto para ejecutar el servidor (predeterminado: 8787)
# PORT=8787
```

### Paso 3: Ejecutar el Servidor

```bash
# Instalar dependencias
npm install

# Iniciar el servidor
npm start

# O ejecutar en modo desarrollo
npm run dev
```

El servicio estará disponible en `http://localhost:8787` (o en el PORT que hayas especificado)

## 🔧 Configuración

### Variables de Entorno

#### Configuración Principal

| Variable | Obligatorio | Descripción |
|----------|-------------|-------------|
| `QWEN_CLI_AUTH` | ✅ | JSON de credenciales OAuth2 del Qwen Code CLI |
| `OPENAI_API_KEY` | ❌ | Clave API para autenticación de cliente |
| `OPENAI_MODEL` | ❌ | Anulación del modelo predeterminado |
| `OPENAI_BASE_URL` | ❌ | URL base personalizada (usa resource_url de OAuth si está disponible) |

#### Seguridad de Autenticación

- Cuando `OPENAI_API_KEY` está establecida, todos los endpoints `/v1/*` requieren autenticación
- Los clientes deben incluir el encabezado: `Authorization: Bearer <tu-clave-api>`
- Formato recomendado: `sk-` seguido de una cadena aleatoria
- Sin esta variable, los endpoints son accesibles públicamente (no recomendado para producción)

#### Gestión de Tokens OAuth

- **Actualización Automática**: Los tokens se actualizan automáticamente cuando expiran
- **Almacenamiento en Memoria**: Los tokens actualizados se guardan en memoria (persistente durante la ejecución)
- **Lógica de Respaldo**: Caché en memoria → entorno → actualización → reintento
- **Registro de Depuración**: Seguimiento exhaustivo del origen del token

## 🎯 Endpoints de API

### URL Base
```
http://localhost:8787  # Puerto predeterminado, configurable mediante la variable de entorno PORT
```

### Endpoints Compatibles con OpenAI

#### Completado de Chat
```http
POST /v1/chat/completions
Authorization: Bearer sk-your-api-key-here (si OPENAI_API_KEY está establecida)
Content-Type: application/json

{
  "model": "qwen3-coder-plus",
  "messages": [
    {
      "role": "system",
      "content": "You are a helpful coding assistant."
    },
    {
      "role": "user",
      "content": "Write a Python function to calculate fibonacci numbers"
    }
  ],
  "stream": true,
  "temperature": 0.7,
  "max_tokens": 1000
}
```

#### Lista de Modelos
```http
GET /v1/models
Authorization: Bearer sk-your-api-key-here (si OPENAI_API_KEY está establecida)
```

**Respuesta:**
```json
{
  "object": "list",
  "data": [
    {
      "id": "qwen3-coder-plus",
      "object": "model",
      "created": 1700000000,
      "owned_by": "qwen"
    },
    {
      "id": "qwen3-coder-flash",
      "object": "model",
      "created": 1700000000,
      "owned_by": "qwen"
    }
  ]
}
```

### Endpoints de Utilidad

#### Comprobación de Estado
```http
GET /health
```
*Sin autenticación requerida*

**Respuesta:**
```json
{
  "status": "ok",
  "uptime": 1700000000,
  "version": "qwen-standalone-1.0.0"
}
```

## 💻 Ejemplos de Uso

### SDK de OpenAI (Python)
```python
from openai import OpenAI

# Inicializar con el endpoint de tu servidor local
client = OpenAI(
    base_url="http://localhost:8787/v1",  # Puerto predeterminado, configurable mediante la variable de entorno PORT
    api_key="sk-your-secret-api-key-here"  # Solo si OPENAI_API_KEY está establecida
)

# Completado de chat
response = client.chat.completions.create(
    model="qwen3-coder-plus",
    messages=[
        {"role": "system", "content": "You are a helpful coding assistant."},
        {"role": "user", "content": "Write a binary search algorithm in Python"}
    ],
    temperature=0.2,
    max_tokens=500,
    stream=True
)

for chunk in response:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="")
```

### SDK de OpenAI (JavaScript/TypeScript)
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'http://localhost:8787/v1',  # Puerto predeterminado, configurable mediante la variable de entorno PORT
  apiKey: 'sk-your-secret-api-key-here', // Solo si OPENAI_API_KEY está establecida
});

const stream = await openai.chat.completions.create({
  model: 'qwen3-coder-plus',
  messages: [
    { role: 'user', content: 'Explain async/await in JavaScript' }
  ],
  stream: true,
  temperature: 0.7,
});

for await (const chunk of stream) {
  const content = chunk.choices[0]?.delta?.content || '';
  process.stdout.write(content);
}
```

### Ejemplos con cURL
```bash
# Completado de chat (sin transmisión)
curl -X POST http://localhost:8787/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-your-secret-api-key-here" \
  -d '{
    "model": "qwen3-coder-plus",
    "messages": [
      {"role": "user", "content": "Hello! How are you?"}
    ],
    "temperature": 0.7
  }'

# Completado de chat (con transmisión)
curl -N -X POST http://localhost:8787/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-your-secret-api-key-here" \
  -d '{
    "model": "qwen3-coder-flash",
    "messages": [
      {"role": "user", "content": "Write a TypeScript hello world"}
    ],
    "stream": true
  }'

# Lista de modelos disponibles
curl http://localhost:8787/v1/models \
  -H "Authorization: Bearer sk-your-secret-api-key-here"

# Comprobación de estado
curl http://localhost:8787/health
```

### Integración con Open WebUI

1. **Agregar como endpoint compatible con OpenAI**:
   - URL Base: `http://localhost:8787/v1`
   - Clave API: `sk-your-secret-api-key-here` (solo si `OPENAI_API_KEY` está establecida)

2. **Descubrimiento Automático**:
   Open WebUI descubrirá automáticamente los modelos disponibles a través del endpoint `/v1/models`.

## 🏗️ Cómo Funciona

```mermaid
graph TD
    A[Client Request] --> B[Hono Server]
    B --> C[API Key Validation]
    C --> D{Valid API Key?}
    D -->|No| E[401 Unauthorized]
    D -->|Yes| F{Token in Memory Cache?}
    F -->|Yes| G[Use Cached Token]
    F -->|No| H[Check Environment Token]
    H --> I{Token Valid?}
    I -->|Yes| J[Cache & Use Token]
    I -->|No| K[Refresh Token via Qwen API]
    K --> L[Cache New Token]
    G --> M[Call Qwen API]
    J --> M
    L --> M
    M --> N{Streaming?}
    N -->|Yes| O[Forward SSE Stream]
    N -->|No| P[Return JSON Response]
    O --> Q[Client Receives Stream]
    P --> Q
```

El wrapper actúa como una capa de traducción segura, gestionando automáticamente la autenticación OAuth2 mientras proporciona respuestas compatibles con OpenAI.

## 🚨 Solución de Problemas

### Problemas Comunes

**Error de Autenticación 401**
- Verifica que tu `OPENAI_API_KEY` esté correctamente establecida (si usas autenticación por clave API)
- Verifica si el cliente está enviando el encabezado `Authorization: Bearer <clave>`
- Asegúrate de que el formato de la clave API sea válido

**Problemas con el Token OAuth**
- Verifica si las credenciales de `QWEN_CLI_AUTH` son válidas
- Asegúrate de que el token de actualización no haya expirado
- Verifica que el formato JSON coincida con la estructura esperada

**Problemas con el Almacenamiento KV**
- Confirma que el espacio de nombres KV esté correctamente configurado en `wrangler.toml`
- Revisa los permisos del espacio de nombres KV en el panel de Cloudflare
- Verifica que el nombre de la vinculación coincida (`QWEN_KV`)

**Problemas de Transmisión**
- Revisa los registros del worker para errores relacionados con la transmisión
- Asegúrate de que la API de Qwen upstream admita la transmisión para el modelo solicitado
- Verifica la resource_url en tus credenciales OAuth

### Registro de Depuración

El worker proporciona un registro de depuración exhaustivo:

```bash
# Ejecutar localmente para ver los registros
npm run dev
```

Busca estos patrones de registro:
```
=== New chat completion request ===
Environment loaded: { hasKv: true, hasCliAuth: true, ... }
Authentication passed
loadInitialCredentials called with json: present
Token validity check: { hasAccessToken: true, expiryDate: ..., tokenValid: true }
Base URL resolved: https://your-endpoint.com/v1
Making upstream request...
Captured usage in stream: {...}
```

### Endpoints de Depuración

```bash
# Comprobación de estado con información detallada
curl https://your-worker.workers.dev/health

# Verificar si las credenciales KV están cargadas (los registros lo mostrarán)
curl https://your-worker.workers.dev/v1/models
```

## 🧠 Arquitectura

### Estructura del Proyecto
```
src/
├── types/                 # TypeScript type definitions
│   ├── bindings.ts       # Cloudflare bindings
│   ├── openai.ts         # OpenAI API types
│   ├── qwen.ts           # Qwen-specific types
│   └── common.ts         # Shared utilities
├── config/               # Configuration management
│   ├── constants.ts      # App constants
│   ├── validation.ts     # Request validation
│   └── index.ts          # Config exports
├── services/             # Business logic services
│   ├── qwenOAuthKvClient.ts    # OAuth client with KV storage
│   ├── qwenProxy.ts            # HTTP proxy to Qwen API
│   ├── openaiMapper.ts         # Request/response mapping
│   ├── auth.ts                 # API key authentication
│   └── credentials.ts          # Legacy (can be removed)
├── routes/               # HTTP route handlers
│   ├── chat.ts          # Chat completions endpoint
│   ├── health.ts        # Health check endpoint
│   └── models.ts        # Models listing endpoint
└── index.ts             # Hono bootstrap
```

### Componentes Clave

1. **Cliente OAuth** (`services/qwenOAuthKvClient.ts`)
   - Gestiona los tokens OAuth de Qwen con persistencia KV
   - Actualización automática de tokens al expirar
   - Inicialización desde credenciales de entorno

2. **Mapeo de Solicitudes** (`services/openaiMapper.ts`)
   - Transforma las solicitudes de OpenAI a un formato compatible con Qwen
   - Mapea los parámetros de muestreo (temperature, top_p, etc.)
   - Valida la estructura de la solicitud

3. **Proxy HTTP** (`services/qwenProxy.ts`)
   - Llama a la API de Qwen con la autenticación adecuada
   - Resuelve la URL base a partir de resource_url de OAuth
   - Maneja tanto respuestas en streaming como sin streaming

4. **Autenticación** (`services/auth.ts`)
   - Validación opcional de clave API para el acceso a endpoints
   - Validación del formato de token Bearer

## 🤝 Contribución

1. Bifurcar el repositorio: `https://github.com/gewoonjaap/qwen-code-cli-wrapper`
2. Crear una rama de función: `git checkout -b feature-name`
3. Realizar tus cambios y agregar pruebas
4. Ejecutar linting: `npm run lint`
5. Probar exhaustivamente: `npm test`
6. Confirmar tus cambios: `git commit -am 'Add feature'`
7. Subir a la rama: `git push origin feature-name`
8. Enviar una solicitud de cambios (pull request)

### Configuración de Desarrollo

```bash
git clone https://github.com/gewoonjaap/qwen-code-cli-wrapper.git
cd qwen-code-cli-wrapper
npm install
cp .dev.vars.example .env  # or set environment variables directly
# Edita .env con tus credenciales OAuth de Qwen
npm run dev
```

### Scripts Disponibles

```bash
npm start          # Start the standalone Hono server
npm run dev        # Start development server with hot reload
npm run lint       # Run ESLint and TypeScript checks
npm run format     # Format code with Prettier
npm test           # Run test suite
npm run build      # Build the project
```

## 📄 Licencia

Esta base de código se proporciona únicamente para uso personal y autoalojamiento.

No se permite la redistribución de la base de código, ya sea en su forma original o modificada, sin el consentimiento previo por escrito del autor.

Puedes bifurcar y modificar el repositorio únicamente con el propósito de ejecutar y autoalojar tu propia instancia.

Cualquier otra forma de distribución, sublicenciamiento o uso comercial está estrictamente prohibida a menos que se autorice explícitamente.

## 🙏 Agradecimientos

- Construido con el framework web [Hono](https://hono.dev/)
- Inspirado por el [Qwen Code CLI](https://github.com/QwenLM/qwen-code) oficial
- Patrones OAuth adaptados de la implementación de Qwen Code CLI

---

**⚠️ Importante**: Este proyecto utiliza la API de Qwen, la cual puede tener límites de uso y términos de servicio. Por favor, asegúrate de cumplir con las políticas de Qwen al usar este wrapper.

[![Star History Chart](https://api.star-history.com/svg?repos=gewoonjaap/qwen-code-cli-wrapper&type=Date)](https://www.star-history.com/#gewoonjaap/qwen-code-cli-wrapper&Date)
