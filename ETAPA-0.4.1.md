# Card Control v0.4.1 - Modelo de saldo inicial

Primera entrega deliberadamente aislada: modelo, calculos puros y pruebas. No cambia Dexie, Dashboard ni movimientos existentes.

## Regla principal
El saldo inicial de un estado de cuenta se captura como la parte **no representada** por compras y mensualidades que ya existen. No se suma dos veces el mismo cargo.

Ejemplo: estado de cuenta de $5,000, compras registradas $1,000 y MSI del periodo $500 => ajuste inicial $3,500. Saldo total del periodo $5,000.

Los MSI futuros **no** forman parte de ese ajuste: se mantienen como deuda futura del plan. El saldo inicial debe asociarse a un periodo concreto y registrar su procedencia bancaria.

## Validar
```bash
npm run format
npm run lint
npm run build
npm test
```

## Próxima entrega
Diseñar la persistencia y la pantalla de conciliacion; registrar el ajuste solo después de revisar los datos del periodo, con proteccion de duplicados. No introducir saldos en IndexedDB todavía.
