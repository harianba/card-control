# Card Control: instrucciones para asistentes

## Fuente de verdad

- El repositorio y sus pruebas prevalecen sobre ejemplos de chats y scripts anteriores.
- Antes de modificar un archivo, leer su versión actual y verificar rutas, tipos y exports.
- No asumir que una entrega fue integrada solo porque se generó un script.
- Los documentos de `docs/` registran decisiones; ante discrepancias, actualizar la documentación junto con el código.

## Stack y convenciones

- Angular, TypeScript, PrimeNG, Signals, `computed()`, `OnPush`, formularios reactivos.
- Dexie/IndexedDB para persistencia; Vitest para pruebas; Prettier y ESLint.
- Reutilizar `src/app/core/models.ts` como modelo persistido; evitar duplicar `Suscripcion`.
- Usar constantes tipadas como `FRECUENCIA_MENSUAL`, no comparaciones literales dispersas.
- Importes monetarios en centavos enteros; fechas persistidas `DD-MM-YYYY`.
- En formularios DatePicker usar `Date | null` y convertir a fecha local sin `toISOString()`.

## Protocolo obligatorio de entrega

1. Confirmar rama y estado: `git status`; crear commit de respaldo si hay cambios funcionales.
2. Definir alcance, archivos afectados y pruebas antes de editar.
3. Preferir parches sobre la versión exacta o archivos nuevos. Evitar sustituciones textuales frágiles ante Prettier.
4. Si un script no reconoce el código, detenerse sin modificar archivos; nunca forzar coincidencias.
5. No sobrescribir ni borrar datos de IndexedDB. Migraciones Dexie incrementales y probadas.
6. Ejecutar `npm run format:check`, `npm run lint`, `npm run build`, `npm test` (ajustar scripts según package.json).
7. Revisar `git diff --check`, `git diff` y `git status`; excluir archivos `.bak` y temporales.
8. Commit de cada incremento validado. PR y merge solo tras revisión y pruebas funcionales.

## Reglas de seguridad financiera

- No sumar cobros proyectados al saldo real.
- Una ocurrencia confirmada no debe generar más de un movimiento; confirmación y movimiento deben persistirse atómicamente.
- Asignar cargos al periodo de facturación vigente, no simplemente al mes calendario.
- No reescribir históricos, MSI, pagos ni saldos iniciales silenciosamente.

## Al iniciar una conversación nueva

Indicar rama, último commit, entrega validada, cambios locales, archivos relevantes y objetivo. No exponer datos financieros reales.

## Convenciones de implementación

1. Revisar los archivos actuales antes de proponer cambios.
2. Indicar siempre las rutas completas de los archivos.
3. Identificar qué archivos deben permanecer intactos.
4. Evitar inventar propiedades o contratos.
5. Proporcionar archivos completos cuando los cambios parciales resulten confusos.
6. Trabajar mediante incrementos pequeños.
7. Ejecutar pruebas antes de avanzar.
8. Realizar commits en puntos funcionales estables.

## Convenciones financieras

- Importes persistidos en centavos.
- Fechas locales en formato DD-MM-YYYY.
- Periodos calculados mediante cortes vigentes.
- Proyecciones independientes de movimientos reales.
- Confirmaciones transaccionales.
- Historial financiero protegido frente a modificaciones retroactivas.

## Convenciones de pruebas

- Vitest.
- fake-indexeddb.
- Configuración global en src/test-setup.ts.
- Locale es-MX registrado para pruebas de componentes.
- TestBed cuando se prueban componentes Angular.

## Convenciones específicas de MSI

- Reutilizar PlanMSI y MensualidadMSI desde core/models.ts.
- No crear modelos persistidos duplicados.
- Mantener los importes en centavos enteros.
- Utilizar periodo-msi.ts para validar identificadores.
- No extraer periodos mediante split('-') sobre UUID.
- Validar pertenencia de periodos a tarjetas.
- Reutilizar resumirPlanMSI() antes de introducir nuevas validaciones.
- No redistribuir mensualidades durante consultas.
- No interpretar cuotas anteriores como pagadas.
- No interpretar FINALIZADO como deuda liquidada.
- Mantener el detalle MSI como presentación de registros existentes.
- Evitar consultas directas a Dexie desde componentes.
- Crear pruebas Vitest para funciones puras.
- Utilizar TestBed para componentes Angular.
- No modificar cálculos financieros al agregar vistas informativas.
