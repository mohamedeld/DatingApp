
import {
  Component,
  ElementRef,
  output,
  signal,
  viewChild,
} from '@angular/core';

import {
  FormField,
  form,
  min,
  max,
  validate,
} from '@angular/forms/signals';

import { MemberParams } from '../../../shared/models/member.model';



@Component({
  imports: [FormField],
  selector: 'app-filter-modal',
  styleUrl: './filter-modal.css',
  templateUrl: './filter-modal.html',
})
export class FilterModal {
  private modalRef =
    viewChild.required<ElementRef<HTMLDialogElement>>('modal');

  // Temporary form model
  protected filterModel = signal(new MemberParams());

  // Signal Forms with validation
  protected filterForm = form(this.filterModel, (path) => {
    min(path.minAge, 18, {
      message: 'Minimum age must be at least 18',
    });

    max(path.minAge, 100, {
      message: 'Minimum age cannot exceed 100',
    });

    min(path.maxAge, 18, {
      message: 'Maximum age must be at least 18',
    });

    max(path.maxAge, 100, {
      message: 'Maximum age cannot exceed 100',
    });

    validate(path.maxAge, ({ value, valueOf }) => {
      if (value() < valueOf(path.minAge)) {
        return {
          kind: 'ageRange',
          message: 'Maximum age must be greater than or equal to minimum age',
        };
      }

      return null;
    });
  });

  // Emit filters to parent
  filtersChanged = output<MemberParams>();

  open(currentParams: MemberParams) {
    this.filterModel.set({ ...currentParams });
    this.modalRef().nativeElement.showModal();
  }

  close() {
    this.modalRef().nativeElement.close();
  }

  resetGender() {
    this.filterModel.update(params => ({
      ...params,
      gender: '',
    }));
  }

  submit() {
    if (this.filterForm().invalid()) {
      this.filterForm().markAsTouched();
      return;
    }

    this.filtersChanged.emit({
      ...this.filterModel(),
      pageNumber: 1,
    });

    this.close();
  }
}
