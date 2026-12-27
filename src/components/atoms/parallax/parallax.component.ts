import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TitleComponent } from '../title/title.component';
import { RevealOnScrollDirective } from 'src/directives/reveal.directive';

@Component({
    selector: 'app-parallax',
    standalone: true,
    imports: [CommonModule, TitleComponent, RevealOnScrollDirective],
    templateUrl: './parallax.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./parallax.component.scss']
})
export class ParallaxComponent implements OnInit {
 @Input() imageSrc: string = "";
 @Input() title: string = "";

  constructor() { }

  ngOnInit(): void { }

  getUrl() {
      return "url(" + this.imageSrc + ")";
    }
}