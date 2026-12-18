import { Routes } from '@angular/router';
import { authGuard } from '../core/guards/core/guards/auth-guard';

export const routes: Routes = [
    { path: '', loadComponent: () => import("../features/home/home") },
    {
        path: '',
        runGuardsAndResolvers: 'always',
        canActivate: [authGuard],
        children: [
            { path: 'members', loadComponent: () => import("../features/members/members") },

            { path: 'lists', loadComponent: () => import("../features/lists/lists") },
            { path: 'messages', loadComponent: () => import("../features/messages/messages") },
        ]
    },

];
