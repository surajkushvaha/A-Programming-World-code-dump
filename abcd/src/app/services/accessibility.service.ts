import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AccessibilityService {

  constructor() { }

  private isRawFocusable(element: HTMLElement): boolean {
    if (!element) return false;
    const tag = element.tagName.toLowerCase();
    const focusableTags = ['input', 'select', 'textarea', 'button', 'a', 'area', 'iframe'];

    const isNative = focusableTags.includes(tag) && !element.hasAttribute('disabled');
    const tabIndex = element.getAttribute('tabindex');
    const hasTabIndex = tabIndex !== null && tabIndex !== '-1';

    const isContentEditable = element.hasAttribute('contenteditable');

    return isNative || hasTabIndex || isContentEditable;
  }

  isFocusable(element: HTMLElement): boolean {
    if (!element) return false;
    return this.isRawFocusable(element) && this.isVisible(element) && this.isEnabled(element);
  }



  /**
 * Checks if the element or any of its visible children are painted on screen.
 * Avoids false negatives from inline/zero-dimension containers.
 */
  isVisible(element: HTMLElement): boolean {
    if (!element) return false;
    const style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || (style.opacity === '0' && ((element as HTMLInputElement).type !== 'file'))) {
      return false;
    }

    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return true;
    }

    // Only shallow children
    for (const child of element.children) {
      const el = child as HTMLElement;
      const cs = window.getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0') {
        return true;
      }
    }

    return false;
  }

  /**
   * Checks if the given element is enabled.
   * @param element - The element to check.
   * @returns True if the element is enabled, false otherwise.
   */
  isEnabled(element: HTMLElement): boolean {
    if (!element) return false;
    return !element.hasAttribute('disabled') && !element.classList.contains('disabled');
  }

  /**
   * Checks if the given element is a valid click target.
   * @param element - The element to check.
   * @returns True if the element is a valid click target, false otherwise.
   */
  isValidClickTarget(element: HTMLElement): boolean {
    if (!element) return false;
    return this.isVisible(element) && this.isEnabled(element);
  }

  /**
   * Finds all focusable elements within a given container.
   * @param container - The container element to search within.
   * @returns An array of focusable elements.
   */
  findFocusableElements(container: HTMLElement): HTMLElement[] {
    if (!container) return [];
    const selector = `
      a[href], area[href], input:not([disabled]),
      select:not([disabled]), textarea:not([disabled]),
      button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"]),
      [contenteditable="true"]
    `;
    const all = Array.from(container.querySelectorAll<HTMLElement>(selector));
    return all.filter(el => this.isFocusable(el));
  }


  /**
   * Finds the first and last focusable elements within a given container.
   * @param container - The container element to search within.
   * @returns An object containing the first and last focusable elements.
   */
  findFirstAndLastFocusableElements(container: HTMLElement): { first: HTMLElement | null; last: HTMLElement | null } {
    if (!container) return { first: null, last: null };
    const focusableElements = this.findFocusableElements(container);
    const first = focusableElements[0] || null;
    const last = focusableElements[focusableElements.length - 1] || null;
    return { first, last };
  }

  /**
   * Finds the first focusable element in the DOM order.
   * @param element - The current element.
   * @returns The first focusable element or null if none exists.
   */
  focusFirstElement(container: HTMLElement): void {
    if (!container) return;
    const { first } = this.findFirstAndLastFocusableElements(container);
    if (first) {
      first.focus();
    }
  }

  /**
   * Finds the last focusable element in the DOM order.
   * @param element - The current element.
   * @returns The last focusable element or null if none exists.
   */
  focusLastElement(container: HTMLElement): void {
    if (!container) return;
    const { last } = this.findFirstAndLastFocusableElements(container);
    if (last) {
      last.focus();
    }
  }

  /**
   * Finds the next or previous sibling element that is a valid focus target.
   * @param element - The current element.
   * @param direction - 'next' or 'previous' to find the next or previous sibling.
   * @returns The next or previous focusable sibling element or null if none exists.
   */
  findNextPreviousSibling(element: HTMLElement, direction: 'next' | 'previous'): HTMLElement | null {
    if (!element) return null;
    let sibling = direction === 'next' ? element.nextElementSibling : element.previousElementSibling;
    while (sibling) {
      if (this.isFocusable(sibling as HTMLElement)) {
        return sibling as HTMLElement;
      }
      const focusable = this.findFocusableElements(sibling as HTMLElement);
      if (focusable.length > 0) {
        return focusable[0];
      }
      sibling = direction === 'next' ? sibling.nextElementSibling : sibling.previousElementSibling;
    }

    return null;
  }

  handleUPDOWNArrowKey(element: HTMLElement, keyDirection: 'up' | 'down'): void {
    if(!element) return;
    if (element.tagName === 'A' && element.parentElement?.tagName === 'LI') {
      element = element.parentElement;
    }
    const direction = keyDirection === 'up' ? 'previous' : 'next';
    const focusableElement = this.findNextPreviousSibling(element, direction);
    this.isFocusable(focusableElement  as HTMLElement) ? focusableElement?.focus() : this.focusFirstElement(focusableElement as HTMLElement);
  }
  focusTrap(container: HTMLElement): () => void {
    if (!container) return () => { };

    const handler = (event: KeyboardEvent) => {
      const { first, last } = this.findFirstAndLastFocusableElements(container);
      if (!first || !last) return;

      if (event.key === 'Tab') {
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    container.addEventListener('keydown', handler);

    // Return destroy function
    return () => container.removeEventListener('keydown', handler);
  }
}
