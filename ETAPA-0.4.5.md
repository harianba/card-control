# Card Control v0.4.5a: conciliación de pagos previos

Se añade un cálculo puro y pruebas, sin modificar todavía la pantalla ni IndexedDB.

Dos interpretaciones del importe bancario:

1. `ESTADO_CUENTA_ORIGINAL`: saldo antes de los pagos registrados.
2. `SALDO_RESTANTE`: saldo bancario ya reducido por los pagos registrados.

Ejemplo: estado original $5,000, pagos $2,000, compras registradas $1,000, MSI del periodo $500. El ajuste es $3,500 y el pendiente es $3,000. Si se captura saldo restante $3,000, primero se reconstruye $5,000 sumando los pagos, para no descontarlos dos veces.

## Validación

```bash
npm run format
npm run lint
npm run build
npm test
```

## Pendiente antes de integrar en el formulario

- Capturar el tipo de saldo bancario en la UI y leer los pagos del periodo.
- Comprobar que los pagos se aplicaron al mismo estado de cuenta.
- Proteger contra sobrepagos y distinguir saldos a favor.
- No recalcular saldos iniciales históricos ya guardados sin conciliación explícita.
