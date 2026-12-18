import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-msi-page',
  imports: [RouterLink],
  template: `<main class="wrap">
    <section class="panel">
      <h1>Meses sin intereses</h1>
      <p>La gestión de planes MSI se trasladará aquí en la entrega 0.2.3.</p>
      <a routerLink="/">Volver al resumen y registrar MSI</a>
    </section>
  </main>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MsiPage {}
