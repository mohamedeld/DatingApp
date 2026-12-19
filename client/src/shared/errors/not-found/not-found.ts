import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-not-found',
  styleUrl: './not-found.css',
  templateUrl: './not-found.html',
})
export default class NotFound {
  private location = inject(Location);

  goBack() {
    this.location.back();
  }
}
