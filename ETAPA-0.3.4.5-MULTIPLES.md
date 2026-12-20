# Card Control: validacion de multiples cortes futuros

Se agrega una suite de pruebas puras sin cambiar los datos ni la logica de produccion.

```bash
npm run format
npm run lint
npm run build
npm test
```

Prueba cambios en febrero y junio, continuidad de periodos, asignacion de compras, aislamiento entre tarjetas y febrero bisiesto.

**Pendiente antes de merge:** la operacion `programarCorte` permite actualizar una regla del mismo periodo mediante `put`. Se debe decidir y probar la politica de reprogramacion, incluyendo conflictos con reglas posteriores, antes de considerarla cerrada.
