import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-movimientos-page',
  imports: [RouterLink],
  template: `<main class="wrap">
    <section class="panel">
      <h1>Movimientos</h1>
      <p>El registro de compras se trasladará aquí en la entrega 0.2.3.</p>
      <a routerLink="/">Volver al resumen y registrar compras</a>
    </section>
  </main>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovimientosPage {}
