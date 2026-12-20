import { computed, Service, signal } from '@angular/core';

/** State of the order file: no file, a selected CSV file or a rejected file. */
type OrderFileState =
  { status: 'none' } | { status: 'selected'; file: File } | { status: 'rejected' };

/**
 * Keeps the state of one conversation about an order file. The parent `OrderAnalysisBoard`
 * provides it, so each board has its own conversation.
 */
@Service({ autoProvided: false })
export class Conversation {
  private readonly orderFileState = signal<OrderFileState>({ status: 'none' });

  readonly orderFileName = computed(() => {
    const orderFileState = this.orderFileState();
    return orderFileState.status === 'selected' ? orderFileState.file.name : null;
  });

  readonly isOrderFileRejected = computed(() => this.orderFileState().status === 'rejected');

  /**
   * Selects the order file. The service rejects a file that does not end in ".csv". A rejected
   * file also removes the earlier order file.
   *
   * @param file The file that the user selects.
   */
  selectOrderFile(file: File): void {
    this.orderFileState.set(
      isCsvFile(file) ? { status: 'selected', file } : { status: 'rejected' },
    );
  }

  /** Removes the order file and the message about a rejected file. */
  removeOrderFile(): void {
    this.orderFileState.set({ status: 'none' });
  }
}

function isCsvFile(file: File): boolean {
  return file.name.toLowerCase().endsWith('.csv');
}
