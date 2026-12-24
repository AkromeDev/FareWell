import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { SeoService } from 'src/services/seo.service';

@Component({
  standalone: true,
  selector: 'app-impressum',
  imports: [],
  templateUrl: './impressum.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './impressum.component.scss'
})
export class ImpressumComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.setPageSeo({
      title: 'Impressum | FareWell Nürnberg',
      description: 'Impressum von FareWell, Kosmetikstudio für permanente und dauerhafte Haarentfernung am Frauentorgraben 5 in Nürnberg, mit Kontakt und Angaben.',
      path: '/impressum',
    });
  }
}
