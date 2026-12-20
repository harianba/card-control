# v0.2.4: TarjetaForm y TarjetasService

Formulario reactivo tipado, OnPush, `output()`, mensajes por campo y limpieza solo tras persistencia exitosa. El servicio encapsula las validaciones de negocio y utiliza el repositorio Dexie.

```bash
npm run format
npm run lint
npm run build
npm test
```

Prueba registrar tarjeta, recargar, validar día 0/32 y días de pago negativos, registrar otra tarjeta y comprobar que no se duplique con doble clic.

No hagas merge hasta completar pruebas y extraer PagosService.
