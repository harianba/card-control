# Entrega 0.2.1: arquitectura y router

## Objetivo
Separar el componente raíz de la página de trabajo y crear rutas lazy-loaded por funcionalidad, sin cambiar el comportamiento financiero existente.

## Cambios
- `app.component.ts` ahora es exclusivamente el shell de navegación.
- `app.routes.ts` define rutas lazy con `loadComponent`.
- `app.config.ts` configura `provideRouter`.
- La implementación original vive en `features/dashboard/dashboard.ts` y `dashboard.html`.
- Se agregan páginas de entrada para tarjetas, movimientos y MSI, marcadas como pendientes de migración para 0.2.3.
- Se mantienen intactos `core/calculos.ts`, modelos y Dexie.

## Ejecutar
```bash
npm install
npm start
npm test
npm run build
```

## Validación manual
1. En `/` siguen funcionando tarjetas, compras, MSI y pagos.
2. Navegar a `/tarjetas`, `/movimientos`, `/msi` y volver al resumen.
3. Refrescar directamente una ruta con el servidor de desarrollo activo.
4. Verificar que los datos previos siguen en IndexedDB del mismo origen.

## Próximas entregas
- 0.2.2: PrimeNG 21 + tema Aura.
- 0.2.3: componentes por funcionalidad, formularios reactivos, servicios y repositorios.
- 0.2.4: pruebas de integración y reglas financieras.

Convenciones: Angular 21 standalone, `input()`, `output()`, `model()`, signals, `inject()`, OnPush en componentes nuevos. No se emplean decoradores `@Input`/`@Output`.
