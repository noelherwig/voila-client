import {
  Component,
  computed,
  type ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideFileUp } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

/**
 * Lets the user choose or drop the order file. It shows an empty state with a drop area, and a
 * message for a rejected file.
 */
@Component({
  selector: 'app-order-file-picker',
  imports: [NgIcon, HlmAlertImports, HlmButton, HlmEmptyImports],
  providers: [provideIcons({ lucideCircleAlert, lucideFileUp })],
  templateUrl: './order-file-picker.html',
})
export class OrderFilePicker {
  readonly isOrderFileRejected = input.required<boolean>();

  readonly orderFileSelected = output<File>();

  private readonly chooseFileButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('chooseFileButton');

  // A child element of the empty state also sends a dragenter and a dragleave. The depth counts
  // them, so the drop hint stays while the file moves over the children.
  private readonly dragDepth = signal(0);

  protected readonly isFileOverDropArea = computed(() => this.dragDepth() > 0);

  /** Moves the keyboard focus to the button "CSV-bestand kiezen". */
  focusChooseFileButton(): void {
    this.chooseFileButton().nativeElement.focus();
  }

  protected emitSelectedFile(selectedFiles: FileList | null | undefined): void {
    const selectedFile = selectedFiles?.item(0);
    if (selectedFile) {
      this.orderFileSelected.emit(selectedFile);
    }
  }

  protected trackDragEnter(): void {
    this.dragDepth.update((dragDepth) => dragDepth + 1);
  }

  protected trackDragLeave(): void {
    this.dragDepth.update((dragDepth) => dragDepth - 1);
  }

  protected allowDrop(event: DragEvent): void {
    event.preventDefault();
  }

  protected emitDroppedFile(event: DragEvent): void {
    // Without this call, the browser opens the dropped file in place of the app.
    event.preventDefault();
    this.dragDepth.set(0);
    this.emitSelectedFile(event.dataTransfer?.files);
  }
}
