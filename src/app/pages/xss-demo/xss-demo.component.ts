import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-xss-demo',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './xss-demo.component.html',
  styleUrls: ['./xss-demo.component.scss']
})
export class XssDemoComponent implements OnInit {
  rawQuery = '';
  unsafeHtml: SafeHtml = '';

  constructor(private route: ActivatedRoute, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((p) => {
      this.rawQuery = p.get('q') ?? '';
      // Bilerek: kullanıcı girdisini sanitize etmeden HTML'e basıyoruz (reflected XSS yüzeyi)
      this.unsafeHtml = this.sanitizer.bypassSecurityTrustHtml(this.rawQuery);
    });
  }
}
