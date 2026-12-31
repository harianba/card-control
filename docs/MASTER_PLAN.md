# Card Control: Plan Maestro del Proyecto

**Proyecto**: Card Control
**Tipo**: Aplicación web progresiva (PWA) de administración financiera personal
**Plataforma principal**: Web y Android mediante PWA
**Estado de referencia**: Desarrollo v0.7.2.3
**Última actualización documental**: 29 de diciembre de 2026

---

## 1. Propósito del documento

Este documento establece la visión integral, el alcance funcional, las prioridades estratégicas y las fases de evolución de Card Control.
Su objetivo es servir como referencia permanente para tomar decisiones de desarrollo y evitar que las nuevas funcionalidades comprometan la coherencia financiera, arquitectónica o funcional de la aplicación.

### Relación con otros documentos

| Documento         | Responsabilidad                                |
| ----------------- | ---------------------------------------------- |
| PROJECT.md        | Descripción y propósito del proyecto           |
| MASTER_PLAN.md    | Visión integral y planificación estratégica    |
| ROADMAP.md        | Incrementos, prioridades y estado de ejecución |
| ARCHITECTURE.md   | Arquitectura y decisiones técnicas             |
| BUSINESS_RULES.md | Reglas financieras y de negocio                |
| CHANGELOG.md      | Historial de cambios implementados             |
| AGENT.md          | Convenciones de desarrollo y colaboración      |

### Regla documental

`MASTER_PLAN.md`: define qué queremos construir.
`ROADMAP.md`: establece qué desarrollaremos a continuación.
`CHANGELOG.md`: registra lo que efectivamente se implementó.

El repositorio Git y las pruebas prevalecen sobre cualquier afirmación documental acerca del estado real del código.

---

## 2. Visión del producto

Card Control busca convertirse en una herramienta personal para administrar tarjetas de crédito y comprender las obligaciones financieras presentes y futuras.

La aplicación debe permitir responder preguntas como:

- ¿Cuánto debo actualmente?
- ¿Cuánto debo por cada tarjeta?
- ¿Qué compras pertenecen a cada periodo de facturación?
- ¿Cuándo debo realizar el próximo pago?
- ¿Cuánto debo pagar para liquidar un periodo?
- ¿Cuántas mensualidades MSI tengo pendientes?
- ¿Qué suscripciones están activas?
- ¿Qué cargos recurrentes podrían realizarse próximamente?
- ¿Qué movimientos ya fueron confirmados?
- ¿Qué compromisos financieros tendré durante los siguientes meses?

### 2.1 Objetivo principal

Proporcionar una visión clara y confiable de las obligaciones asociadas a las tarjetas de crédito.

### 2.2 Objetivos secundarios

1. Facilitar el registro de operaciones.
2. Reducir errores de captura y duplicación.
3. Mantener trazabilidad histórica.
4. Anticipar compromisos financieros.
5. Facilitar la conciliación con estados de cuenta bancarios.
6. Ofrecer una experiencia móvil cómoda.
7. Proteger los datos financieros almacenados localmente.

### 2.3 Principio fundamental

Card Control debe distinguir siempre entre operaciones reales, compromisos programados y estimaciones financieras.
Ninguna proyección debe incorporarse automáticamente a la deuda real.

---

## 3. Alcance del producto

Card Control se organiza en los siguientes módulos:

1. Inicio y resumen financiero.
2. Tarjetas de crédito.
3. Compras y movimientos.
4. Meses sin intereses.
5. Suscripciones recurrentes.
6. Pagos y vencimientos.
7. Saldos iniciales y conciliación.
8. Proyecciones y planificación financiera.
9. Navegación y experiencia móvil.
10. Respaldo, restauración y protección de datos.

Cada módulo debe mantener responsabilidades claramente definidas.

---

## 4. Principios de diseño

### 4.1 Simplicidad

Evitar introducir abstracciones, servicios o componentes que no resuelvan una necesidad real.
Preferir soluciones compatibles con la arquitectura existente.

### 4.2 Separación de responsabilidades

Mantener diferenciadas:

- Presentación.
- Captura.
- Casos de uso.
- Reglas de dominio.
- Persistencia.
- Cálculos financieros.

### 4.3 Integridad financiera

Las operaciones deben preservar:

- Importes exactos.
- Periodos correctos.
- Identidad de movimientos.
- Historial de operaciones.
- Prevención de duplicados.
- Consistencia transaccional.

### 4.4 Desarrollo incremental

Cada incremento debe:

1. Tener alcance definido.
2. Identificar los archivos afectados.
3. Conservar las funcionalidades existentes.
4. Incorporar pruebas cuando corresponda.
5. Superar las validaciones técnicas.
6. Ser comprobado funcionalmente.
7. Finalizar con un commit estable.
   ###4.5 Experiencia móvil
   Priorizar operaciones frecuentes mediante una interfaz cómoda en Android.
   Evitar pantallas sobrecargadas y navegación innecesaria.

---

## 5. Arquitectura tecnológica

### 5.1 Tecnologías principales

| Tecnología      | Uso                     |
| --------------- | ----------------------- |
| Angular         | Framework de aplicación |
| TypeScript      | Lenguaje principal      |
| PrimeNG         | Componentes de interfaz |
| PrimeIcons      | Iconografía             |
| Angular Signals | Estado reactivo         |
| Reactive Forms  | Formularios             |
| Dexie           | Acceso a IndexedDB      |
| IndexedDB       | Persistencia local      |
| Vitest          | Pruebas automatizadas   |
| fake-indexeddb  | Pruebas de persistencia |
| ESLint          | Calidad de código       |
| Prettier        | Formato                 |
| Git/GitHub      | Control de versiones    |

### 5.2 Organización arquitectónica

```plaintext
src/app/
├── core/
│ ├── models.ts
│ ├── database.ts
│ ├── calculos.ts
│ ├── cortes-vigentes.ts
│ └── repositories/
│
├── features/
│ ├── dashboard/
│ ├── tarjetas/
│ ├── movimientos/
│ ├── meses-sin-intereses/
│ ├── suscripciones/
│ ├── pagos/
│ └── saldos-iniciales/
│
├── shared/
│ ├── pipes/
│ └── utils/
│
├── app.ts
├── app.html
└── app.routes.ts
```

Esta estructura es conceptual y debe contrastarse con las rutas reales antes de crear o modificar archivos.

### 5.3 Patrones establecidos

- Componentes standalone.
- ChangeDetectionStrategy.OnPush.
- input() y output().
- Signals y computed().
- Inyección mediante inject().
- Funciones puras para reglas de dominio.
- Repositorios para persistencia.
- Servicios para casos de uso.
- Transacciones Dexie para operaciones relacionadas.

### 5.4 Persistencia

Card Control utiliza una base IndexedDB administrada mediante Dexie.

Migraciones relevantes:

| Versión | Funcionalidad                  |
| ------- | ------------------------------ |
| v5      | Confirmaciones de cobros       |
| v6      | Estados de suscripciones       |
| v7      | Programaciones históricas      |
| v8      | Vigencias históricas de estado |

Las futuras migraciones deben preservar los datos existentes y contar con pruebas de actualización desde esquemas anteriores.

---

## 6. Módulo Inicio

### 6.1 Objetivo

Proporcionar una visión financiera consolidada de las tarjetas del usuario.

### 6.2 Funcionalidades existentes

- Consulta por año y mes.
- Resumen por tarjeta.
- Periodos de facturación.
- Saldos.
- Pagos.
- Saldos pendientes.
- Saldos a favor.
- Compras del periodo.
- Mensualidades MSI.
- Identificación del origen de movimientos.

### 6.3 Evolución propuesta

#### Indicadores financieros

Incorporar progresivamente:

- Deuda total registrada.
- Próximos vencimientos.
- Importe pendiente por tarjeta.
- Compromisos MSI futuros.
- Suscripciones proyectadas.
- Resumen de gastos del periodo.

#### Alertas informativas

- Evaluar:
- Pagos próximos a vencer.
- Periodos vencidos.
- Cobros recurrentes pendientes de confirmar.
- Tarjetas próximas a su fecha de corte.

#### Criterios de aceptación

- Los saldos deben coincidir con las operaciones persistidas.
- Los pagos deben descontarse una sola vez.
- Las proyecciones no deben alterar la deuda real.
- El resumen debe respetar los cortes vigentes.
- La información debe actualizarse al consultar nuevamente los datos.

#### Restricción

Inicio no debe convertirse nuevamente en una pantalla que concentre todos los formularios de captura.

---

## 7. Módulo Tarjetas

### 7.1 Objetivo

Administrar las tarjetas de crédito utilizadas por el usuario.

### 7.2 Funcionalidades existentes

- Registro.
- Listado.
- Edición.
- Activación y desactivación.
- Configuración de cortes.
- Cambios programados de corte.
- Configuración de vencimientos.
- Conservación del historial financiero.

### 7.3 Evolución propuesta

#### Información ampliada

Evaluar la incorporación de:

- Límite de crédito.
- Crédito disponible.
- Porcentaje de utilización.
- Fecha del próximo corte.
- Fecha límite de pago.
- Estado general de la tarjeta.

Estas propiedades no deben agregarse al modelo persistido hasta - definir sus reglas y validar su necesidad.

#### Experiencia de usuario

- Tarjetas visuales responsive.
- Acceso contextual a administración.
- Identificación clara de tarjetas activas.
- Presentación de fechas relevantes.

#### Criterios de aceptación

- Desactivar una tarjeta no elimina movimientos.
- Los cambios de corte no reasignan operaciones históricas.
- La edición conserva las relaciones existentes.
- Los periodos se calculan con la configuración aplicable.

---

## 8. Módulo Compras y movimientos

### 8.1 Objetivo

Registrar y consultar compras reales realizadas con tarjetas de crédito.

### 8.2 Funcionalidades existentes

- Registro manual.
- Selección de tarjeta.
- Fecha y establecimiento.
- Importe en centavos.
- Asignación al periodo correspondiente.
- Historial de compras.
- Filtros por tarjeta, periodo y origen.
- Clasificación de movimientos.
- Total de movimientos filtrados.

### 8.3 Origen de movimientos

Los movimientos pueden clasificarse como:

- Manual.
- Suscripción confirmada.
- Suscripción vinculada.
- Las mensualidades MSI se administran mediante sus propios modelos.

### 8.4 Funcionalidades pendientes

#### A. Pruebas de integración de MovimientosPage

Validar:

1. Carga inicial.
2. Consulta de movimientos.
3. Consulta de confirmaciones.
4. Registro exitoso.
5. Actualización del historial.
6. Errores de persistencia.
7. Prevención de operaciones simultáneas.

#### B. Conciliación bidireccional

Actualmente se pueden detectar compras manuales al confirmar suscripciones.
Se propone completar el flujo inverso:

1. El usuario captura una compra.
2. Card Control identifica posibles ocurrencias coincidentes.
3. Se presenta una advertencia.
4. El usuario decide cómo registrar la operación.
5. Se evita generar una duplicación accidental.
6. La coincidencia no debe interpretarse automáticamente como duplicado definitivo.

#### C. Consulta avanzada

Evaluar:

- Búsqueda por establecimiento.
- Intervalos de fechas.
- Ordenamiento.
- Exportación de movimientos.
- Consulta de movimientos asociados a una suscripción.
- Criterios de aceptación
- Cada movimiento debe aparecer una sola vez.
- Los filtros no deben modificar datos persistidos.
- El total filtrado no debe confundirse con deuda pendiente.
- La conciliación debe conservar la identidad del movimiento original.

---

## 9. Módulo Meses sin intereses

### 9.1 Objetivo

Administrar compras financiadas mediante planes MSI y conocer sus compromisos futuros.

### 9.2 Funcionalidades existentes

Registro de planes.
Número de mensualidades.
Distribución de importes.
Asociación de cuotas a periodos.
Consulta de mensualidades en Inicio.

### 9.3 Funcionalidades pendientes

#### A. Historial de planes

Mostrar:

- Tarjeta.
- Establecimiento.
- Fecha de compra.
- Importe original.
- Plazo.
- Mensualidades.
- Periodo inicial.

#### B. Seguimiento de planes

Calcular:

- Cuotas correspondientes a periodos anteriores.
- Cuotas del periodo seleccionado.
- Cuotas futuras.
- Importe pendiente programado.
- Último periodo del plan.

#### C. Estados derivados

Evaluar estados informativos:

- Programado.
- En curso.
- Finalizado.

Estos estados deben derivarse de las reglas definidas, sin introducir persistencia adicional innecesaria.

#### D. Resumen de compromisos

Mostrar el importe MSI previsto para los siguientes periodos.

#### Criterios de aceptación

- La suma de mensualidades debe coincidir exactamente con el importe original.
- No deben perderse centavos por redondeo.
- Cada mensualidad pertenece a un periodo.
- No se debe registrar dos veces el importe completo y sus mensualidades.
- Los compromisos futuros deben distinguirse de la deuda ya facturada.

---

## 10. Módulo Suscripciones

### 10.1 Objetivo

Administrar servicios recurrentes y sus cobros sin confundir programación con deuda real.

### 10.2 Estados

Una suscripción puede estar:

- `PENDIENTE`
- `ACTIVA`
- `SUSPENDIDA`
- `CANCELADA`

#### Reglas

- Las nuevas suscripciones comienzan pendientes.
- Activar no registra un movimiento.
- Suspender excluye nuevas proyecciones.
- Reactivar permite retomar la programación.
- Cancelar conserva el historial.
- Cancelar dentro de Card Control no cancela el contrato con el proveedor.

### 10.3 Funcionalidades existentes

- Registro y edición.
- Administración de estados.
- Programaciones históricas.
- Vigencias históricas de estado.
- Proyecciones resumidas.
- Horizontes de 2, 6 y 12 meses.
- Cobros pendientes.
- Confirmación manual.
- Conciliación con compras existentes.
- Prevención de confirmaciones duplicadas.

### 10.4 Proyecciones

Las proyecciones:

- Son informativas.
- Se calculan dinámicamente.
- No crean movimientos.
- No modifican saldos.
- Incluyen únicamente suscripciones activas.
- Conservan una fila resumida por suscripción.

### 10.5 Confirmaciones

Cada ocurrencia se identifica mediante:

```typescript
idOcurrencia(suscripcionId, fechaProgramada);
```

La confirmación debe:

1. Validar la programación.
2. Verificar la vigencia histórica.
3. Conservar el importe correspondiente.
4. Determinar el periodo.
5. Crear o vincular un movimiento.
6. Registrar la confirmación.
7. Evitar duplicados.

### 10.6 Funcionalidades pendientes

#### A. Revisión de programaciones históricas

Validar escenarios complejos:

- Cambios de importe.
- Cambios de frecuencia.
- Modificación del próximo cobro.
- Suspensiones.
- Reactivaciones.
- Cancelaciones.
- Pendientes anteriores.

#### B. Reparación de historiales incompletos

Definir un procedimiento controlado para registros creados antes de las migraciones y correcciones correspondientes.
No reconstruir información histórica sin evidencia.

#### C. Conciliación inversa

Integrar la detección de suscripciones durante el registro manual de compras.

#### D. Mejoras de trazabilidad

Mostrar claramente cuándo una compra manual está vinculada a una suscripción.

#### Criterios de aceptación

- Una ocurrencia no puede confirmarse dos veces.
- La vinculación no crea movimientos adicionales.
- Los importes históricos no cambian silenciosamente.
- Las confirmaciones sobreviven a suspensiones y cancelaciones.
- Las proyecciones nunca se incorporan directamente al saldo real.

---

## 11. Módulo Pagos y vencimientos

### 11.1 Objetivo

Permitir registrar pagos y conocer las obligaciones correspondientes a cada periodo.

### 11.2 Funcionalidades existentes

- Registro de pagos.
- Asociación a tarjeta y periodo.
- Fechas límite de pago.
- Estados de pago.
- Saldos pendientes.
- Saldos a favor.

### 11.3 Evolución propuesta

- Historial de pagos por tarjeta.
- Filtros por periodo.
- Consulta de pagos parciales.
- Próximos vencimientos.
- Indicadores de pagos vencidos.
- Alertas informativas.

### 11.4 Criterios de aceptación

- Un pago debe aplicarse al periodo correcto.
- Los pagos no deben duplicarse.
- El saldo pendiente no debe ser negativo.
- Los excedentes deben mostrarse como saldo a favor.
- Los saldos a favor no se transfieren automáticamente entre periodos.

---

## 12. Módulo Saldos iniciales

### 12.1 Objetivo

Permitir incorporar deuda existente que no fue registrada originalmente mediante compras o MSI.

### 12.2 Funcionalidades existentes

- Registro de saldos iniciales.
- Asociación por tarjeta y periodo.
- Validaciones de duplicidad.
- Integración con el dashboard.
- Conciliación de pagos anteriores.
- Cálculo de saldos a favor.

### 12.3 Evolución propuesta

- Mejorar la explicación del proceso de conciliación.
- Mostrar claramente el saldo inicial registrado.
- Diferenciar deuda original y deuda restante.
- Revisar compatibilidad con configuraciones históricas de corte.
- Incorporar pruebas adicionales de periodos especiales.

### 12.4 Criterios de aceptación

- No duplicar saldos iniciales.
- No sumar deuda previamente registrada.
- No trasladar ajustes automáticamente.
- Mantener trazabilidad de las correcciones.

---

## 13. Planificación financiera

### 13.1 Objetivo

Permitir anticipar compromisos futuros sin alterar los registros reales.

### 13.2 Fuentes de información

- Compras registradas.
- Mensualidades MSI.
- Suscripciones proyectadas.
- Fechas de corte.
- Vencimientos.
- Pagos.
- Saldos iniciales.

### 13.3 Funcionalidades propuestas

#### A. Compromisos futuros

Mostrar los importes programados para los siguientes periodos.

#### B. Proyección mensual

Calcular:

- MSI previstos.
- Suscripciones estimadas.
- Compromisos conocidos.
- Total estimado por periodo.

#### C. Comparación financiera

Presentar por separado:

- Saldo real.
- Compromisos futuros.
- Estimación financiera.

#### D. Indicadores

Evaluar:

- Evolución de deuda.
- Gastos por tarjeta.
- Compromisos recurrentes.
- Utilización de crédito.
- Variación entre periodos.

### 13.4 Restricción fundamental

No presentar una estimación como si fuera una obligación bancaria confirmada.
Las proyecciones deben tener etiquetas y cálculos independientes.

---

## 14. Navegación y experiencia de usuario

### 14.1 Objetivo

Permitir que las operaciones frecuentes sean accesibles y comprensibles, especialmente desde Android.

### 14.2 Navegación actual

#### Móvil

Bottom Navigation Bar:

- Inicio.
- Compras.
- Suscripciones.
- MSI.

##### Navegación secundaria

Drawer PrimeNG:

- Tarjetas.
- Saldos iniciales.

#### Escritorio

Navegación superior con accesos principales.

### 14.3 Mejoras propuestas

- Revisar tamaños táctiles.
- Mejorar tablas responsive.
- Optimizar formularios.
- Mantener estados activos accesibles.
- Mejorar mensajes de confirmación y error.
- Evitar desplazamiento horizontal de página completa.
- Revisar contraste y navegación mediante teclado.

### 14.4 Criterios de aceptación

- Todas las rutas deben ser accesibles.
- La navegación no debe recargar la aplicación.
- Los controles deben funcionar en Android.
- La barra inferior no debe ocultar contenido.
- El Drawer debe cerrarse correctamente.
- Las operaciones sensibles deben comunicar sus consecuencias.

---

## 15. Seguridad y protección de datos

#### 15.1 Objetivo

Proteger la información financiera almacenada localmente.

#### 15.2 Riesgos actuales

IndexedDB depende del almacenamiento disponible en el navegador.
Entre los riesgos se encuentran:

- Eliminación de datos del navegador.
- Restablecimiento del dispositivo.
- Pérdida del perfil.
- Cambios de navegador.
- Errores de migración.
- Importaciones incorrectas.

### 15.3 Funcionalidades prioritarias

#### A. Exportación de respaldo

Propuesta:

- Exportación JSON.
- Inclusión de las entidades persistidas necesarias.
- Identificación de versión del respaldo.
- Validación de integridad.

#### B. Restauración

Propuesta:

1. Seleccionar archivo.
2. Validar estructura.
3. Identificar versión.
4. Detectar incompatibilidades.
5. Presentar resumen.
6. Solicitar confirmación.
7. Restaurar mediante una operación controlada.
8. Verificar integridad.

#### C. Migraciones

Mantener pruebas que comprueben:

- Conservación de registros.
- Compatibilidad entre versiones.
- Ausencia de duplicados.
- Integridad de relaciones.
- Comportamiento ante errores.

### 15.4 Criterios de aceptación

Una restauración inválida no debe sobrescribir datos.
Las migraciones no deben borrar información silenciosamente.
Los respaldos deben permitir recuperar relaciones entre entidades.
Las operaciones destructivas deben requerir confirmación explícita.

---

## 16. Estrategia de pruebas

### 16.1 Pruebas de dominio

Validar funciones puras:

- Periodos.
- Cortes.
- MSI.
- Saldos.
- Proyecciones.
- Recurrencias.
- Estados.
- Filtros.
- Clasificación de movimientos.

### 16.2 Pruebas de persistencia

Utilizar Dexie y fake-indexeddb.
Cubrir:

- Transacciones.
- Rollback.
- Duplicados.
- Concurrencia.
- Migraciones.
- Integridad de relaciones.

### 16.3 Pruebas de servicios

Utilizar TestBed y dependencias controladas.

Validar:

- Registro.
- Consultas.
- Errores.
- Actualización de información.
- Reglas de negocio.

### 16.4 Pruebas de componentes

Validar:

- Inputs.
- Outputs.
- Formularios.
- Filtros.
- Estados visuales.
- Eventos.
- Totales.
- Navegación.

### 16.5 Pruebas funcionales

Verificar los flujos completos desde la interfaz.

Ejemplos:

- Registrar tarjeta.
- Registrar compra.
- Registrar MSI.
- Confirmar suscripción.
- Vincular compra.
- Registrar pago.
- Consultar historial.
- Cambiar periodo.
- Recargar aplicación.

### 16.6 Validación obligatoria

Antes de cerrar una entrega:

```shell
npm run format:check
npm run lint
npm run build
npm test

```

Después:

```shell
git diff --check
git diff
git status
```

## 17. Estrategia de desarrollo

### 17.1 Incrementos pequeños

Cada entrega debe modificar únicamente los archivos necesarios.

### 17.2 Fuente de verdad

Antes de implementar:

- Revisar código actual.
- Verificar contratos.
- Identificar consumidores.
- Revisar pruebas existentes.
- Definir el alcance.

### 17.3 Cambios de persistencia

Antes de modificar Dexie:

- Revisar el esquema.
- Preparar migración.
- Crear pruebas.
- Verificar conservación de datos.
- Evitar operaciones destructivas.

### 17.4 Control de versiones

Utilizar ramas de funcionalidad para cambios relevantes.
Realizar commits en estados funcionales.
Preparar Pull Requests antes de integrar cambios importantes a main.

### 17.5 Documentación

Actualizar:

- ROADMAP.md al cambiar prioridades.
- CHANGELOG.md al cerrar entregas.
- ARCHITECTURE.md ante decisiones técnicas.
- BUSINESS_RULES.md cuando cambien reglas financieras.
- PROJECT.md cuando evolucione el alcance.
- MASTER_PLAN.md cuando cambie la visión estratégica.

---

## 18. Fases de evolución

Las siguientes fases representan una propuesta estratégica, no versiones publicadas ni compromisos de fecha.

| Fase | Objetivo                                   | Estado                          |
| ---- | ------------------------------------------ | ------------------------------- |
| 1    | Fundamentos financieros                    | Validada                        |
| 2    | Suscripciones recurrentes                  | Validada con mejoras pendientes |
| 3    | Navegación y separación funcional          | Validada                        |
| 4    | Historial y administración de movimientos  | En desarrollo                   |
| 5    | Administración avanzada de MSI             | Pendiente                       |
| 6    | Planificación financiera                   | Propuesta                       |
| 7    | Consolidación de PWA y protección de datos | Propuesta                       |

## Avance de administración avanzada MSI

Estado: En desarrollo.

### Capacidades validadas

- Registro de planes.
- Generación de mensualidades.
- Consulta del historial.
- Resumen temporal de planes.
- Estados PROGRAMADO, EN_CURSO y FINALIZADO.
- Cálculo de cuotas anteriores, actuales y futuras.
- Cálculo de compromisos programados.
- Validación compartida de periodos.
- Dominio de detalle de mensualidades.
- Pruebas de dominio e integración.

### Próximo incremento

v0.7.3.3-C: DetalleMsiDialog.

Objetivo:
Presentar el calendario completo de mensualidades
del plan seleccionado.

### Entregas posteriores

1. Integración del diálogo con PlanesMsiTabla.
2. Coordinación de selección desde MsiPage.
3. Pruebas de componentes e integración.
4. Validación responsive.
5. Filtros por tarjeta y estado.
6. Revisión integral del módulo MSI.

### Criterios de aceptación

- Las cuotas mostradas corresponden al plan seleccionado.
- Los importes coinciden con los registros persistidos.
- Los periodos se presentan de manera comprensible.
- La consulta no modifica información financiera.
- Las posiciones temporales no se confunden con pagos.

---

## 19. Priorización estratégica

Prioridad P0: integridad financiera
Incluye:

- Corrección de cálculos.
- Prevención de duplicados.
- Protección de históricos.
- Integridad de migraciones.
- Conservación de datos.

Los defectos de integridad financiera deben atenderse antes de introducir nuevas funcionalidades.

### Prioridad P1: completar operaciones principales

Incluye:

- Historial de compras.
- Pruebas de MovimientosPage.
- Administración de MSI.
- Conciliación bidireccional.
- Consultas de pagos.

### Prioridad P2: planificación financiera

Incluye:

- Compromisos futuros.
- Próximos vencimientos.
- Indicadores financieros.
- Comparaciones entre periodos.

### Prioridad P3: mejoras avanzadas

Incluye:

- Exportaciones adicionales.
- Personalización.
- Informes avanzados.
- Automatizaciones opcionales.

#### Consideración especial

Aunque la exportación y restauración aparecen en la fase de consolidación, un respaldo básico de IndexedDB debe considerarse prioritario antes de depender de Card Control para información financiera difícil de reconstruir.

---

## 20. Decisiones pendientes

| Tema                      | Decisión pendiente                                                     |
| ------------------------- | ---------------------------------------------------------------------- |
| Conciliación inversa      | Definir flujo desde compras manuales                                   |
| MSI                       | Definir estados y resumen de compromisos                               |
| Saldos estimados          | Establecer fórmula y presentación                                      |
| Respaldo                  | Definir formato JSON y versión                                         |
| Restauración              | Definir validación y estrategia transaccional                          |
| Programaciones históricas | Revisar cambios retroactivos y pendientes                              |
| Periodos                  | Fortalecer validación transaccional de `periodoId`                     |
| Historial de pagos        | Definir filtros y presentación                                         |
| Alertas                   | Definir condiciones y comportamiento                                   |
| Automatización            | Mantener confirmación manual mientras no exista una decisión explícita |

Ninguna decisión pendiente debe interpretarse como una funcionalidad aprobada para implementación inmediata.

---

## 21. Riesgos técnicos y financieros

### 21.1 Pérdida de datos locales

**Riesgo**: eliminación o corrupción del almacenamiento del navegador.
**Mitigación**: respaldos, restauración validada y pruebas de migración.

### 21.2 Duplicación de movimientos

**Riesgo**: registrar una compra manual y posteriormente confirmar la misma suscripción.
**Mitigación**: conciliación asistida y validaciones transaccionales.

### 21.3 Periodos incorrectos

**Riesgo**: asignar cargos a meses calendario en lugar de periodos de facturación.
**Mitigación**: reutilizar las reglas de cortes vigentes.

### 21.4 Modificación de históricos

**Riesgo**: alterar importes o fechas correspondientes a operaciones anteriores.
**Mitigación**: versionado de programaciones y validaciones de integridad.

### 21.5 Complejidad arquitectónica

**Riesgo**: introducir múltiples servicios, modelos o componentes con responsabilidades duplicadas.
**Mitigación**: reutilizar contratos existentes y justificar cada abstracción.

### 21.6 Experiencia móvil

**Riesgo**: formularios y tablas difíciles de utilizar en Android.
**Mitigación**: diseño responsive, pruebas táctiles y navegación compacta.

---

## 22. Criterios para considerar Card Control estable

Una versión estable debe cumplir:

#### Funcionalidad

- Las operaciones principales funcionan.
- Los datos persisten correctamente.
- Las rutas son accesibles.
- Los formularios validan sus entradas.

#### Integridad financiera

- Los saldos son consistentes.
- Los periodos son correctos.
- No existen duplicados accidentales.
- Las proyecciones están separadas de los cargos reales.
- Los históricos permanecen protegidos.

#### Calidad técnica

- Compilación correcta.
- ESLint sin errores.
- Prettier validado.
- Pruebas automatizadas satisfactorias.
- Migraciones verificadas.

#### Experiencia de usuario

- Navegación móvil funcional.
- Tablas legibles.
- Mensajes comprensibles.
- Operaciones sensibles confirmadas.
- Estados visuales consistentes.

#### Protección de datos

- Migraciones seguras.
- Respaldo y recuperación definidos.
- Ausencia de operaciones destructivas silenciosas.

---

## 23. Estado actual y siguiente incremento

### Estado de referencia

El desarrollo reportado alcanza:
**Card Control v0.7.2.3-A: pruebas del componente `MovimientosTabla` validadas**

Esto no implica que exista una versión publicada con ese número.

### Siguiente incremento

v0.7.2.3-B: pruebas de `MovimientosPage`.

#### Objetivo

Validar la integración entre la pantalla Compras, sus dependencias y el historial de movimientos.

#### Archivo principal

```plaintext
src/app/features/movimientos/movimientos-page.spec.ts
```

#### Escenarios

1. Carga inicial de tarjetas.
2. Carga de movimientos.
3. Carga de confirmaciones.
4. Registro exitoso.
5. Actualización del historial.
6. Manejo de errores.
7. Prevención de registros simultáneos.
8. Conservación de filtros cuando corresponda.

#### Restricciones

- No modificar modelos financieros.
- No introducir migraciones Dexie.
- No duplicar lógica de filtrado.
- Utilizar TestBed y mocks controlados.
- Respetar la configuración existente de Vitest.

#### Criterio de cierre

Todas las pruebas correspondientes deben pasar y la pantalla debe conservar su comportamiento funcional.

---

## 24. Mantenimiento del plan maestro

Este documento debe actualizarse cuando:

1. Cambie la visión del producto.
2. Se incorpore un módulo importante.
3. Se apruebe una nueva capacidad estratégica.
4. Cambien las prioridades generales.
5. Se identifique un riesgo relevante.
6. Se modifique una decisión arquitectónica fundamental.

No debe actualizarse por cada cambio menor de código.
Para esos casos se utilizarán ROADMAP.md y CHANGELOG.md.

---

## 25. Principio rector

> Card Control debe ayudar al usuario a comprender, administrar y anticipar sus obligaciones financieras sin comprometer la integridad de sus datos.

Toda nueva funcionalidad debe contribuir a ese propósito.

La prioridad no es agregar más características, sino construir una aplicación confiable, clara, mantenible y útil en el uso cotidiano.

## Nota de mantenimiento

Este plan representa la visión acordada y el avance reportado hasta la fecha de referencia.

Antes de implementar cualquier incremento, deben revisarse el código, las pruebas y el estado real del repositorio.
