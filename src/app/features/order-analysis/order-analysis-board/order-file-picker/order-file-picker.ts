import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideFileSpreadsheet, lucideFileUp, lucideX } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAttachmentImports } from '@spartan-ng/helm/attachment';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';

/**
 * Lets the user choose, drop or remove the order file. It shows an empty state without a file and
 * the selected file name with a file.
 */
@Component({
  selector: 'app-order-file-picker',
  imports: [NgIcon, HlmAlertImports, HlmAttachmentImports, HlmButton, HlmEmptyImports],
  providers: [provideIcons({ lucideCircleAlert, lucideFileSpreadsheet, lucideFileUp, lucideX })],
  templateUrl: './order-file-picker.html',
})
export class OrderFilePicker {
  private readonly injector = inject(Injector);

  readonly orderFileName = input.required<string | null>();
  readonly isOrderFileRejected = input.required<boolean>();

  readonly orderFileSelected = output<File>();
  readonly orderFileRemoved = output();

  // The input is hidden: the button opens its file chooser. The unit specs find it by a test ID.
  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');
  private readonly chooseFileButton = viewChild<ElementRef<HTMLButtonElement>>('chooseFileButton');

  // A child element of the empty state also sends a dragenter and a dragleave. The depth counts
  // them, so the drop hint stays while the file moves over the children.
  private readonly dragDepth = signal(0);

  protected readonly isFileOverDropArea = computed(() => this.dragDepth() > 0);

  protected removeOrderFile(): void {
    this.orderFileRemoved.emit();
    this.fileInput().nativeElement.value = '';
    // The remove button disappears after a removal. Keep the keyboard focus on the picker.
    afterNextRender(() => this.chooseFileButton()?.nativeElement.focus(), {
      injector: this.injector,
    });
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
