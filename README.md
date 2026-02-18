# Paquetes con Criterio (Node + TypeScript)

Este servicio recibe lecturas de paquetes, las normaliza y decide si pasan, pasan con advertencias o se rechazan. Está pensado para escenarios reales donde los eventos pueden llegar duplicados, incompletos o con campos extra.

## Requisitos
- Node.js 20+
- npm

## Tecnologías y por qué
- **Node.js + TypeScript**: arranque rápido, tipado estático y buen ecosistema para microservicios.
- **Express**: servidor HTTP simple y estable para un endpoint pequeño.
- **Zod**: validación declarativa con tolerancia a campos extra (`.passthrough()`).
- **Vitest + Supertest**: pruebas rápidas y simples del caso de uso y el contrato.
- **TSX**: ejecución de TypeScript en desarrollo sin build previo.

## Instalación
```bash
npm install
```

## Ejecutar en desarrollo
```bash
npm run dev
```

Servidor: `http://localhost:3000`

Healthcheck:
```bash
curl http://localhost:3000/health
```

## Endpoint principal
`POST /events/package-scan`

Ejemplo:
```bash
curl -X POST http://localhost:3000/events/package-scan \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "evt_123",
    "source": "edge-camera",
    "timestamp": "2026-01-20T10:15:00Z",
    "package": {
      "trackingId": "PKG-001",
      "dimensions": { "length": 120, "width": 80, "height": 60, "unit": "cm" },
      "weight": { "value": 25, "unit": "kg" },
      "campoExtra": "no debe romper"
    }
  }'
```

Respuesta:
- `status`: `accepted | accepted_with_warnings | rejected`
- `reasons`: lista de códigos de motivo (incluye `invalid_payload` si el JSON es inválido)
- `normalizedEvent`: evento normalizado (cm/kg) o `null` si se rechaza

## Flujo a alto nivel
- Validar estructura del evento (sin romper por campos extra).
- Normalizar unidades a cm/kg para trabajar con un único estándar.
- Aplicar reglas de negocio e idempotencia.
- Responder con decisión y motivos claros.

## Reglas implementadas
- Idempotencia por `eventId`: eventos duplicados se rechazan con `duplicate_event`.
- Payload inválido o incompleto: `invalid_payload` (rechazo).
- Dimensiones inválidas (<=0 o no numéricas): `invalid_dimensions` (rechazo).
- Dimensiones fuera de rango esperado (> 500cm): `out_of_expected_range` (advertencia).
- Campos extra: tolerados (no rompen el parseo).

## Arquitectura y patrones
Arquitectura hexagonal (puertos/adaptadores) con separación clara de responsabilidades:
- Dominio (`src/domain`): normalización, validación y decisión.
- Aplicación (`src/application`): caso de uso `ProcessPackageScanUseCase`.
- Infraestructura (`src/adapters`): repositorios en memoria y esquema SQL opcional.

Patrones aplicados en el código:
- Use Case / Application Service: orquesta el flujo de procesamiento.
- Repository (puertos): `ProcessedEventRepositoryPort`, `EventAuditRepositoryPort`.
- Validación de DTO con Zod: `.passthrough()` para tolerar campos extra.
- Idempotencia como política de dominio: evita reprocesar eventos duplicados.

## Pruebas (opcional)
```bash
npm test
```

## Docker (opcional) - Postgres para simular persistencia
```bash
docker compose up -d
```

El esquema SQL en español está en: `src/adapters/persistence/postgres/schema.sql`.
