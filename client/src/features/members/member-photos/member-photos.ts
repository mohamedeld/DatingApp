import { Component, inject, input, resource, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MemberService } from '../../../core/services/core/services/member-service';
import { ImageUpload } from '../../../shared/image-upload/image-upload';
import { ToastService } from '../../../core/services/core/services/toast-service';
import { AccountService } from '../../../core/services/account-service';
import { Member, Photo } from '../../../shared/models/member.model';
import { User } from '../../../shared/models/auth.model';
import { DeleteButton } from '../../../shared/delete-button/delete-button';
import { StarButton } from '../../../shared/star-button/star-button';

@Component({
  imports: [ImageUpload, DeleteButton, StarButton],
  selector: 'app-member-photos',
  styleUrl: './member-photos.css',
  templateUrl: './member-photos.html',
})
export default class MemberPhotos {
  private memberService = inject(MemberService);
  protected isLoading = signal(false);
  private accountService = inject(AccountService);

  protected toast = inject(ToastService);
  id = input<string>('')

  photos = resource({
    params: () => this.id(),
    loader: ({ params: id }) => firstValueFrom(this.memberService.getMemberPhotos(id))
  })

  onUploadImage(file: File) {
    this.isLoading.set(true);
    this.memberService.uploadPhoto(file).subscribe({
      next: (res) => {
        this.memberService.editMode.set(false);
        this.isLoading.set(false);
        this.photos.update((prv) => [...prv ?? [], res])
        this.toast.success("Image added successfully")
      },
      error: (err) => {
        this.isLoading.set(false)
        this.toast.error("Failed to upload image")
      }
    })
  }
  setMainPhoto(photo: Photo) {
    this.memberService.setMainPhoto(photo).subscribe({
      next: (res) => {
        const currentUser = this.accountService.currentUser();
        if (currentUser) {
          currentUser.imageUrl = photo?.url;
        }
        this.accountService.setCurrentUser(currentUser as User);
        this.memberService.member.update(member => ({
          ...member,
          imageUrl: photo?.url
        }) as Member)
      },
      error: (err) => {

      }
    })
  }
  deletePhoto(photoId: number) {
    this.memberService.deletePhoto(photoId).subscribe({
      next: () => {
        this.photos.update(photos => (photos ?? [])?.filter(x => x.id !== photoId))
      },
      error: (err) => {
        this.toast.error("Failed to delete image")
      }
    })
  }
}
