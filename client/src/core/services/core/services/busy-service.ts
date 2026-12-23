import { Service, signal } from '@angular/core';

@Service()
export class BusyService {
    busyRequestCount = signal(0);

    busy() {
        this.busyRequestCount.update(curr => curr + 1);
    }
    idle() {
        this.busyRequestCount.update(curr => Math.max(0, curr - 1))
    }
}
