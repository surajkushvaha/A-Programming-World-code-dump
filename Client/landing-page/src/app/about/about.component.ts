import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-about',
  standalone: true,
  imports: [],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss'
})
export class AboutComponent {
  ngAfterViewInit() {
    const swiper = new (window as any)['Swiper'](".mySwiper", {
      loop: true,
      spaceBetween: -10,
      slidesPerView: 3,
      watchSlidesProgress: true,
    });
    new (window as any)['Swiper'](".mySwiper2", {
      loop: true,
      spaceBetween: 32,
      thumbs: {
        swiper: swiper,
      },
      navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
      },
    });
    new (window as any)['Swiper'](".teamswiper", {
      slidesPerView: 1,
      spaceBetween: 32,
      centeredSlides: false,
      slidesPerGroupSkip: 1,
      grabCursor: true,
      loop: true,
      keyboard: {
        enabled: true,
      },
      breakpoints: {
        769: {
          slidesPerView: 2,
          slidesPerGroup: 1,
        },
      },
      navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
      },
      scrollbar: {
        el: ".swiper-scrollbar",
      },
      pagination: {
        el: ".swiper-pagination",
        type: "fraction",
      },
    });
  }

}
