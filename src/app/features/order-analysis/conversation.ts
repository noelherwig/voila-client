import { computed, Service, signal } from '@angular/core';

/**
 * Keeps the state of one conversation about an order file. The parent `OrderAnalysisBoard`
 * provides it, so each board has its own conversation.
 */
@Service({ autoProvided: false })
export class Conversation {
  private readonly selectedOrderFile = signal<File | null>(null);
  private readonly isSelectedFileRejected = signal(false);

  readonly orderFileName = computed(() => this.selectedOrderFile()?.name ?? null);
  readonly isOrderFileRejected = this.isSelectedFileRejected.asReadonly();

  /**
   * Selects the order file. The service rejects a file that does not end in ".csv". A rejected
   * file also removes the earlier order file.
   *
   * @param file The file that the user selects.
   */
  selectOrderFile(file: File): void {
    const isFileAccepted = isCsvFile(file);
    this.selectedOrderFile.set(isFileAccepted ? file : null);
    this.isSelectedFileRejected.set(!isFileAccepted);
  }

  /** Removes the order file and the message about a rejected file. */
  removeOrderFile(): void {
    this.selectedOrderFile.set(null);
    this.isSelectedFileRejected.set(false);
  }
}

function isCsvFile(file: File): boolean {
  return file.name.toLowerCase().endsWith('.csv');
}
