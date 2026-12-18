# Card Control v0.2.4.4 - PagosService

Se extrae el registro de pagos desde Dashboard a PagosService, utilizando TarjetasRepository. Se conserva la actualizacion de signals y se agrega un Toast de exito.

## Comprobaciones

```bash
npm run format
npm run lint
npm run build
npm test
```

Pruebas manuales: pago parcial, segundo pago, recarga de pagina, pago invalido y saldos por periodo.

## Limitacion pendiente

Esta iteracion conserva el comportamiento actual de pagos: no impide sobrepagos ni valida la existencia del periodo en el servicio. **No debe considerarse conciliacion bancaria completa.** La validacion de sobrepagos, saldos a favor y aplicacion a multiples periodos se abordara en el modulo financiero.
