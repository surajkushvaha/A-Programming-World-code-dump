import { Injectable } from '@nestjs/common';
import * as DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

@Injectable()
export class SanitizationService {
  private window = new JSDOM('').window;
  private DOMPurify = DOMPurify(this.window);

  sanitize(html: string): string {
    return this.DOMPurify.sanitize(html);
  }
}
