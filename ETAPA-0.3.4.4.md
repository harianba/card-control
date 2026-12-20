# Card Control v0.3.4.4: guardado administrativo atómico

- Nombre, banco, color y estado activo se actualizan en una sola transacción Dexie.
- La página de administración invoca únicamente `TarjetasService.guardarAdministracion`.
- Si falla el guardado, el formulario conserva los datos y no se marca como guardado.
- Se agregan pruebas unitarias del servicio.

## Validación

```bash
npm run format
npm run lint
npm run build
npm test
```

## Pruebas manuales

1. Modifica nombre, banco, color y estado en un solo guardado.
2. Recarga y confirma persistencia de todos los campos.
3. Cancela cambios y verifica que no se guardan.
4. Verifica que los movimientos y MSI existentes no cambian.

## Pendiente

- Prueba de integración Dexie de la transacción con fake-indexeddb.
- Advertencia al salir con cambios sin guardar.
- Cambios de corte con vigencia.

No hagas merge hasta completar la validación.
