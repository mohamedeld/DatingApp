import { Component, inject, input, resource } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MemberService } from '../../../core/services/core/services/member-service';

@Component({
  imports: [],
  selector: 'app-member-photos',
  styleUrl: './member-photos.css',
  templateUrl: './member-photos.html',
})
export default class MemberPhotos {
  private memberService = inject(MemberService);
  id = input<string>('')

  photos = resource({
    params: () => this.id(),
    loader: ({ params: id }) => firstValueFrom(this.memberService.getMemberPhotos(id))
  })
}
