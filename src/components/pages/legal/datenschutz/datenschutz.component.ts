import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { SeoService } from 'src/services/seo.service';

@Component({
  standalone: true,
  selector: 'app-datenschutz',
  imports: [],
  templateUrl: './datenschutz.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './datenschutz.component.scss'
})
export class DatenschutzComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.setPageSeo({
      title: 'Datenschutzerklärung | FareWell Nürnberg',
      description: 'Datenschutzerklärung von FareWell Nürnberg: welche Daten beim Besuch dieser Website verarbeitet werden, auf welcher Grundlage und welche Rechte du hast.',
      path: '/datenschutz',
    });
  }
}
