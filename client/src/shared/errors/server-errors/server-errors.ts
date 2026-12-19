import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiError } from '../../models/error.model';

@Component({
  imports: [],
  selector: 'app-server-errors',
  styleUrl: './server-errors.css',
  templateUrl: './server-errors.html',
})
export default class ServerErrors {
  protected error: ApiError;
  private router = inject(Router);
  protected showDetails = false;

  constructor() {
    const navigation = this.router.getCurrentNavigation();
    this.error = navigation?.extras?.state?.['error']
  }

  detailsToggle() {
    this.showDetails = !this.showDetails;
  }
}
