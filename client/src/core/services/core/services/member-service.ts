import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { EditableMember, Member, Photo } from '../../../../shared/models/member.model';
import { PaginatedResult } from '../../../../shared/models/pagination.model';
import { tap } from 'rxjs';

@Service()
export class MemberService {
    private http = inject(HttpClient);
    private baseUrl = environment.baseUrl;
    editMode = signal(false);
    member = signal<Member | null>(null)
    getMembers() {
        return this.http.get<PaginatedResult<Member>>(this.baseUrl + 'members')
    }
    getMember(id: string) {
        return this.http.get<Member>(this.baseUrl + 'members/' + id).pipe(
            tap((member) => {
                this.member.set(member);
            })
        );
    }

    getMemberPhotos(id: string) {
        return this.http.get<Photo[]>(this.baseUrl + 'members/' + id + '/photos')
    }
    updateMember(member: EditableMember) {
        return this.http.put(this.baseUrl + 'members', member);
    }
}
