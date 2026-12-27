import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { SeoService } from 'src/services/seo.service';

@Component({
  standalone: true,
  selector: 'app-agb',
  imports: [],
  templateUrl: './agb.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './agb.component.scss'
})
export class AgbComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.setPageSeo({
      title: 'AGB | FareWell Nürnberg',
      description: 'Allgemeine Geschäftsbedingungen von FareWell, Kosmetikstudio am Frauentorgraben 5 in Nürnberg: Termine, Absagen, Zahlung und Gutscheine.',
      path: '/agb',
    });
  }
}
