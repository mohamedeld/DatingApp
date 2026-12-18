import { Component, inject, output, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { RegisterCreds } from '../../../shared/models/auth.model';
import { AccountService } from '../../../core/services/account-service';

@Component({
  imports: [FormField],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private accountService = inject(AccountService);

  cancelRegister = output<boolean>();

  currentStep = signal<number>(1);

  registerModel = signal<RegisterCreds>({
    email: '',
    city: '',
    country: '',
    dateOfBirth: '',
    displayName: '',
    gender: '',
    password: '',
  });

  registerForm = form(this.registerModel, (schemaPath) => {
    // Credentials
    required(schemaPath.email, { message: 'Email is required' });
    email(schemaPath.email, { message: 'Please enter a valid email' });

    required(schemaPath.password, { message: 'Password is required' });
    minLength(schemaPath.password, 8, {
      message: 'Password must be at least 8 characters',
    });

    required(schemaPath.displayName, {
      message: 'Display name is required',
    });
    minLength(schemaPath.displayName, 3, {
      message: 'Display name must be at least 3 characters',
    });
    maxLength(schemaPath.displayName, 50, {
      message: 'Display name cannot exceed 50 characters',
    });

    // Profile
    required(schemaPath.gender, { message: 'Gender is required' });
    required(schemaPath.dateOfBirth, {
      message: 'Date of birth is required',
    });
    required(schemaPath.city, { message: 'City is required' });
    required(schemaPath.country, { message: 'Country is required' });
  });

  nextStep(event: Event) {
    event.preventDefault();

    const credentialsValid =
      this.registerForm.email().valid() &&
      this.registerForm.password().valid() &&
      this.registerForm.displayName().valid();

    if (!credentialsValid) return;

    this.currentStep.set(2);
  }

  prevStep() {
    this.currentStep.set(1);
  }

  register(event: Event) {
    event.preventDefault();

    if (this.registerForm().invalid()) return;

    this.accountService.register(this.registerModel()).subscribe({
      next: (result) => {
        console.log('Registration successful:', result);
      },
      error: (err) => {
        console.log('Registration failed:', err);
      },
    });
  }

  cancel() {
    this.cancelRegister.emit(false);
  }
}