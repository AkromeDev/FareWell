import { CommonModule } from '@angular/common';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ShadowOptions, DesignTokens } from 'src/models';
import { sizeOf } from 'src/services/responsive-images';

@Component({
  selector: 'app-image-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './image-section.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./image-section.component.scss'],
})
export class ImageSectionComponent {
  @Input() backgroundImage: string = '';
  @Input() backgroundAlt: string = '';
  @Input() shadow: ShadowOptions.Type | '' = '';
  @Input() height: DesignTokens.Height = '85';

  @Input() backgroundFit: 'cover' | 'contain' = 'cover';

  @Input() backgroundPosition:
    | 'center'
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'top center'
    | 'bottom center'
    | 'center left'
    | 'center right' = 'center';

  @Input() parallax: boolean = false;
  @Input() backgroundColor: string = 'transparent';
  @Input() imagePriority: 'high' | 'auto' = 'auto';
  @Input() imageLoading: 'eager' | 'lazy' = 'lazy';

  /** Intrinsic size for width/height; the box itself is sized in CSS. */
  get dims(): { width: number; height: number } {
    return sizeOf(this.normalizedBackgroundImage);
  }

  get normalizedBackgroundImage(): string {
    if (!this.backgroundImage) {
      return '';
    }

    if (
      this.backgroundImage.startsWith('http://') ||
      this.backgroundImage.startsWith('https://') ||
      this.backgroundImage.startsWith('/')
    ) {
      return this.backgroundImage;
    }

    return `/${this.backgroundImage}`;
  }

  get backgroundPositionClass(): string {
    return this.backgroundPosition.replace(/\s+/g, '-');
  }

  get sectionStyleVars(): Record<string, string> {
    return {
      '--bg-color': this.backgroundColor,
    };
  }

  get imageDecoding(): 'sync' | 'async' {
    return this.shouldPrioritizeImage ? 'sync' : 'async';
  }

  get resolvedImageLoading(): 'eager' | 'lazy' {
    return this.shouldPrioritizeImage ? 'eager' : this.imageLoading;
  }

  get resolvedFetchPriority(): 'high' | 'auto' {
    return this.shouldPrioritizeImage ? 'high' : 'auto';
  }

  get shouldPrioritizeImage(): boolean {
    return this.imagePriority === 'high';
  }
}