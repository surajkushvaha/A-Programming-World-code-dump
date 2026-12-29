import { Component, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer implements OnInit {
  appInfo = signal({
    name: 'SolBuilder',
    version: environment.version,
    buildDate: environment.buildDate,
    author: 'Suraj Kushvaha',
    poweredBy: 'Angular + Tauri'
  });

  ngOnInit(): void {
    this.initializeFooter();
  }

  private initializeFooter(): void {
    // Footer initialization logic
  }

  openGitHub(): void {
    // Open GitHub link
    window.open('https://github.com', '_blank');
  }
}
