# Card Control v0.4.4: saldo inicial integrado al resumen

El ajuste de apertura de cada tarjeta/periodo se suma al saldo generado. Los pagos ya registrados se descuentan mediante el cálculo existente. No se incluyen MSI futuros ni se duplica el ajuste en periodos posteriores.

## Verificar

```bash
npm run format
npm run lint
npm run build
npm test
```

Caso: saldo bancario $5,000, compras $1,000, MSI $500, apertura $3,500 => saldo del periodo $5,000; pago $2,000 => pendiente $3,000. Cambia de mes y verifica que no se arrastre la apertura.

**Limitaciones:** el formulario 0.4.3 no concilia pagos previos ni permite tarjetas con cambios de corte programados. No registres saldos reales de periodos con pagos históricos sin conciliarlos. Los pagos excesivos y saldos a favor se abordarán aparte.
