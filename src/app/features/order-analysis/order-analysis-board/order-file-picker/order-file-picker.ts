import { Component, type ElementRef, input, output, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideFileSpreadsheet, lucideX } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAttachmentImports } from '@spartan-ng/helm/attachment';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

/** Lets the user choose, replace or remove the order file. It shows the selected file name. */
@Component({
  selector: 'app-order-file-picker',
  imports: [NgIcon, HlmAlertImports, HlmAttachmentImports, HlmFieldImports, HlmInputImports],
  providers: [provideIcons({ lucideCircleAlert, lucideFileSpreadsheet, lucideX })],
  templateUrl: './order-file-picker.html',
})
export class OrderFilePicker {
  readonly orderFileName = input.required<string | null>();
  readonly isOrderFileRejected = input.required<boolean>();

  readonly orderFileSelected = output<File>();
  readonly orderFileRemoved = output();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  // Clear the file input, so the same file gives a change event again after a removal.
  // The remove button disappears after a removal. Keep the keyboard focus on the picker.
  protected removeOrderFile(): void {
    this.orderFileRemoved.emit();
    const fileInput = this.fileInput().nativeElement;
    fileInput.value = '';
    fileInput.focus();
  }

  protected emitSelectedFile(fileInputChange: Event): void {
    const fileInput = fileInputChange.target as HTMLInputElement;
    const selectedFile = fileInput.files?.item(0);
    if (selectedFile) {
      this.orderFileSelected.emit(selectedFile);
    }
  }
}
