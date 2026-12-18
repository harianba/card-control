import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-tarjetas-page',
  imports: [RouterLink],
  template: `<main class="wrap">
    <section class="panel">
      <h1>Tarjetas</h1>
      <p>La administración de tarjetas se trasladará aquí en la entrega 0.2.3.</p>
      <a routerLink="/">Volver al resumen y registrar tarjetas</a>
    </section>
  </main>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetasPage {}
