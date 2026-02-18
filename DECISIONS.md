# DECISIONS

## Objetivo
Construir un microservicio claro y confiable que reciba eventos de escaneo de paquetes, los normalice y entregue una decisión consistente (`accepted`, `accepted_with_warnings`, `rejected`) con sus razones.

## Principales decisiones de diseño
1. **Separación por capas (puertos/adaptadores)**: mantuve la lógica de negocio en el dominio, la orquestación en aplicación y la persistencia como detalle opcional.
2. **Idempotencia explícita**: el evento se procesa una sola vez por `eventId`.
3. **Validación tolerante**: se aceptan campos extra para no romper la ingestión.
4. **Normalización antes de decidir**: todo se expresa en `cm` y `kg` para reglas simples y consistentes.

## Patrones aplicados
Elegí patrones simples y prácticos, con límites claros para que el flujo sea fácil de seguir y mantener.
- **Use Case / Application Service**: `ProcessPackageScanUseCase` orquesta el flujo.
- **Repository**: puertos para persistencia e idempotencia (`ProcessedEventRepositoryPort`, `EventAuditRepositoryPort`).
- **Validación de DTO**: Zod con `.passthrough()` para tolerar campos extra.

## Tradeoffs
- **Memoria vs BD real**: memoria acelera la prueba; BD queda como opcional.
- **Rangos > 500cm**: se marca advertencia para no descartar eventos posiblemente válidos pero sospechosos.

## Tecnologías y por qué
- **Node.js + TypeScript**: rapidez de desarrollo con tipos para reducir errores.
- **Express**: suficiente para un endpoint simple y fácil de entender.
- **Zod**: validación clara y controlada, tolerando campos extra.
- **Vitest**: pruebas rápidas sin configuración pesada.
- **TSX**: ejecución directa de TS en desarrollo.

## 5.1 Qué pedí o definí al iniciar
Quería un servicio pequeño pero sólido, con contrato claro y reglas mínimas bien resueltas.
- Endpoint y contrato del evento conforme al documento.
- Idempotencia por `eventId`.
- Normalización de unidades a cm/kg.
- Respuesta con `status`, `reasons` y `normalizedEvent`.
- Documentación clara en README y DECISIONS.

Correcciones/ajustes aplicados durante el desarrollo:
- Alineación estricta del payload y la respuesta con el PDF.
- Ajuste del ejemplo del README para coincidir con el documento.

## 5.2 Qué decisiones quedaron definidas en la solución
El flujo quedó explícito para evitar ambigüedades y facilitar el mantenimiento.
- Flujo: validar → normalizar → decidir → auditar → marcar procesado.
- Motivos de decisión por tipo de falla/advertencia.
- Respuesta consistente con normalización o `null` si se rechaza.

## 5.3 Qué decisiones revisé o cambié
Revisé los puntos donde era fácil desviarse del documento para mantener compatibilidad.
- Revisé el contrato HTTP para garantizar compatibilidad 1:1 con el documento.
- Verifiqué que las reglas mínimas estén cubiertas en el dominio.
- Ajusté README para que cualquiera pueda ejecutar el servicio en minutos.

## 5.4 Qué NO haría así en producción real y por qué
Este diseño prioriza claridad y velocidad para la prueba; en producción haría lo siguiente:
- **Persistencia en memoria**: no es durable ni segura ante reinicios.
- **Sin control de concurrencia**: en producción usaría constraints y transacciones.
- **Sin autenticación**: el endpoint debería estar protegido.
- **Observabilidad mínima**: faltan métricas, trazas y logging estructurado.

## 5.5 Qué mejoraría con más tiempo
Hay mejoras claras que harían el servicio más robusto:
- Adaptador Postgres real y migraciones.
- Validación estricta de ISO-8601 para `timestamp`.
- Pruebas adicionales de borde y contract tests.
- Manejo explícito de eventos fuera de orden.
