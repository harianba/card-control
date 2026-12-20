# v0.2.4 - Primera iteración: formulario reactivo de compras/MSI

- Extrae el formulario de compras y MSI a `CompraForm` standalone, `OnPush`.
- Usa `FormBuilder.nonNullable`, validaciones y `output()` tipado.
- El componente no accede a Dexie; emite los datos al dashboard.
- Mantiene temporalmente `Dashboard.registrar()` para preservar el motor existente.
- Próximo cambio: servicio de aplicación, formulario de tarjetas y pruebas de componentes.

## Comprobar
```bash
npm run format
npm run lint
npm run build
npm test
npm start
```

Prueba compras antes y después del corte, MSI, recarga y Toast. Esta entrega es una **iteración de 0.2.4**, no el cierre de toda la etapa.
