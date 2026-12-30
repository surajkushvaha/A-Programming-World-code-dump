import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { HandleupdownkeyDirective } from '../../directive/handleupdownkey.directive';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-listing',
  imports: [CommonModule, HandleupdownkeyDirective],
  templateUrl: './listing.component.html',
  styleUrl: './listing.component.scss',
  standalone: true
})
export class ListingComponent {
  @Input() items: any[] = [];
  @Input() itemTemplate!: TemplateRef<any>;
  @Input() isDraggable: boolean = true;

  @Output() selected = new EventEmitter<any>();
  @Output() itemsReordered = new EventEmitter<any[]>(); // 🔄 Notify parent when reordered

  selectedIndex: number = -1;
  dragOverIndex: number = -1;
  draggedIndex: number = -1;

  select(index: number) {
    this.selectedIndex = index;
    this.selected.emit(this.items[index]);
  }
  onDragStart(event: DragEvent, index: number) {
    this.draggedIndex = index;

    const target = event.target as HTMLElement;
    const clone = target.cloneNode(true) as HTMLElement;
    clone.style.position = 'absolute';
    clone.style.top = '-9999px';
    clone.style.left = '-9999px';
    clone.style.opacity = '1';
    clone.style.pointerEvents = 'none';

    document.body.appendChild(clone);
    event.dataTransfer?.setDragImage(clone, 0, 0);
    (event.dataTransfer as DataTransfer).effectAllowed = 'move';

    setTimeout(() => document.body.removeChild(clone), 0);
  }

  onDragOver(event: DragEvent, index: number) {
    event.preventDefault();
    this.dragOverIndex = index;
  }

  onDrop(event: DragEvent, dropIndex: number) {
    event.preventDefault();
    if (this.draggedIndex !== dropIndex) {
      const draggedItem = this.items[this.draggedIndex];
      this.items.splice(this.draggedIndex, 1);
      this.items.splice(dropIndex, 0, draggedItem);
      this.itemsReordered.emit(this.items);
    }

    this.selectedIndex = dropIndex;
    this.draggedIndex = -1;
    this.dragOverIndex = -1;
  }

  onDragEnd(event: DragEvent) {
    this.draggedIndex = -1;
    this.dragOverIndex = -1;
  }
}
