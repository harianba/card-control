# Pruebas de integración de cortes vigentes

Se añade `cortes-vigentes.repository.spec.ts` con `fake-indexeddb` y carga dinámica de Dexie, siguiendo la corrección validada previamente. Prueba persistencia, conservación del día original, protección ante compras, cuotas MSI, pagos y vencimientos.

Ejecutar:

```bash
npm run format
npm run lint
npm run build
npm test
```

Las pruebas limpian la base simulada y no usan el IndexedDB del navegador. Si otros archivos de pruebas comparten la instancia global `db` en ejecución paralela, convendrá inyectar una base aislada por suite.

**Pendiente para cierre:** validar reprogramación de reglas existentes, solapamientos de vigencias y comportamiento cuando se generan cuotas MSI después de programar un corte. No hacer merge hasta cubrir esos casos.
