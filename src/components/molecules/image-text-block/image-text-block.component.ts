import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TitleComponent } from 'src/components/atoms/title/title.component';
import { ParagraphComponent } from 'src/components/atoms/paragraph/paragraph.component';
import { RevealOnScrollDirective } from 'src/directives/reveal.directive';
import { DesignTokens, ParagraphOptions } from 'src/models';
import { sizeOf } from 'src/services/responsive-images';

@Component({
  selector: 'app-image-text-block',
  standalone: true,
  imports: [CommonModule, TitleComponent, ParagraphComponent, RevealOnScrollDirective],
  templateUrl: './image-text-block.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./image-text-block.component.scss']
})
export class ImageTextBlockComponent {
  @Input() theme: DesignTokens.Theme = 'dark';
  @Input() title: string = '';
  @Input() backgroundImage: string = '';
  @Input() imagePosition: 'left' | 'right' = 'right';

  @Input() resize: boolean = false;

  /** Intrinsic size for width/height; the box itself is sized in CSS. */
  get dims(): { width: number; height: number } {
    return sizeOf(this.backgroundImage);
  }

  get inverseTextColor(): ParagraphOptions.Color {
    return this.theme === 'dark' ? 'light' : 'dark';
  }
}
