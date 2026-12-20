import { Component, type ElementRef, input, output, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideFileSpreadsheet, lucideUpload, lucideX } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAttachmentImports } from '@spartan-ng/helm/attachment';
import { HlmButton } from '@spartan-ng/helm/button';

/** Lets the user choose, replace or remove the order file. It shows the selected file name. */
@Component({
  selector: 'app-order-file-picker',
  imports: [NgIcon, HlmAlertImports, HlmAttachmentImports, HlmButton],
  providers: [provideIcons({ lucideCircleAlert, lucideFileSpreadsheet, lucideUpload, lucideX })],
  templateUrl: './order-file-picker.html',
})
export class OrderFilePicker {
  readonly orderFileName = input.required<string | null>();
  readonly isOrderFileRejected = input.required<boolean>();

  readonly orderFileSelected = output<File>();
  readonly orderFileRemoved = output();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');
  private readonly chooseButton = viewChild.required<ElementRef<HTMLButtonElement>>('chooseButton');

  protected openFileDialog(): void {
    this.fileInput().nativeElement.click();
  }

  // The remove button disappears after a removal. Keep the keyboard focus on the picker.
  protected removeOrderFile(): void {
    this.orderFileRemoved.emit();
    this.chooseButton().nativeElement.focus();
  }

  protected emitSelectedFile(fileInputChange: Event): void {
    const fileInput = fileInputChange.target as HTMLInputElement;
    const selectedFile = fileInput.files?.item(0);
    // Clear the input, so the same file gives a change event again after a removal.
    fileInput.value = '';
    if (selectedFile) {
      this.orderFileSelected.emit(selectedFile);
    }
  }
}
