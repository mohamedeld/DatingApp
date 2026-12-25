import { Routes } from '@angular/router';
import { authGuard } from '../core/guards/core/guards/auth-guard';
import { memberResolver } from '../features/members/member-resolver';
import { preventUnsavedChangesGuard } from '../core/guards/core/guards/prevent-unsaved-changes-guard';
import { adminGuard } from '../core/guards/admin-guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('../features/home/home') },
  {
    path: '',
    runGuardsAndResolvers: 'always',
    canActivate: [authGuard],
    children: [
      { path: 'members', loadComponent: () => import('../features/members/members') },
      {
        path: 'members/:id',
        resolve: { member: memberResolver },
        runGuardsAndResolvers: 'always',
        loadComponent: () => import('../features/members/member-detailed/member-detailed'),
        children: [
          { path: '', redirectTo: 'profile', pathMatch: 'full' },
          {
            path: 'profile',
            loadComponent: () => import('../features/members/member-profile/member-profile'),
            title: 'Profile',
            canDeactivate: [preventUnsavedChangesGuard],
          },
          {
            path: 'photos',
            loadComponent: () => import('../features/members/member-photos/member-photos'),
            title: 'Photos',
          },
          {
            path: 'messages',
            loadComponent: () => import('../features/members/member-messages/member-messages'),
            title: 'Messages',
          },
        ],
      },

      { path: 'lists', loadComponent: () => import('../features/lists/lists') },
      { path: 'messages', loadComponent: () => import('../features/messages/messages') },
      {
        path: 'admin',
        loadComponent: () => import('../features/admin/admin'),
        canActivate: [adminGuard],
      },
    ],
  },
  { path: 'errors', loadComponent: () => import('../features/test-errors/test-errors') },
  {
    path: 'server-error',
    loadComponent: () => import('../shared/errors/server-errors/server-errors'),
  },
  { path: '**', loadComponent: () => import('../shared/errors/not-found/not-found') },
];
