import { Component } from '@angular/core';
import { MemberList } from './member-list/member-list';

@Component({
  imports: [MemberList],
  selector: 'app-members',
  styleUrl: './members.css',
  templateUrl: './members.html',
})
export default class Members { }
