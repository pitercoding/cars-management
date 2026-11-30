import { Routes } from '@angular/router';
import { loginGuard } from './auth/guards/login-guard';
import { adminGuard } from './auth/guards/role.guard';
import { authGuard } from './auth/guards/auth.guard';

// Every screen is loaded on demand, so the first visit (the login page) downloads
// only what it needs. The title is announced by screen readers on each navigation.
const APP_NAME = 'Cars Management';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    title: `Sign in - ${APP_NAME}`,
    loadComponent: () =>
      import('./components/layout/login/login.component').then((m) => m.LoginComponent),
    canActivate: [loginGuard],
  },

  {
    path: 'admin',
    loadComponent: () =>
      import('./components/layout/main-content/main-content').then((m) => m.MainContent),
    canActivate: [authGuard],
    children: [
      // /admin on its own lands on the first menu option
      { path: '', redirectTo: 'cars', pathMatch: 'full' },
      {
        path: 'cars',
        title: `Cars - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/cars/cars-list/cars-list').then((m) => m.CarsList),
      },
      {
        path: 'cars/new',
        title: `New car - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/cars/cars-details/cars-details').then((m) => m.CarsDetails),
      },
      {
        path: 'cars/edit/:id',
        title: `Edit car - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/cars/cars-details/cars-details').then((m) => m.CarsDetails),
      },

      {
        path: 'brands',
        title: `Brands - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/brands/brands-list/brands-list').then((m) => m.BrandsList),
      },
      {
        path: 'brands/new',
        title: `New brand - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/brands/brands-details/brands-details').then((m) => m.BrandsDetails),
      },
      {
        path: 'brands/edit/:id',
        title: `Edit brand - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/brands/brands-details/brands-details').then((m) => m.BrandsDetails),
      },

      {
        path: 'accessories',
        title: `Accessories - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/accessories/accessories-list/accessories-list').then(
            (m) => m.AccessoriesList,
          ),
      },
      {
        path: 'accessories/new',
        title: `New accessory - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/accessories/accessories-details/accessories-details').then(
            (m) => m.AccessoriesDetails,
          ),
      },
      {
        path: 'accessories/edit/:id',
        title: `Edit accessory - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/accessories/accessories-details/accessories-details').then(
            (m) => m.AccessoriesDetails,
          ),
      },

      // 🔒 ADMIN ONLY
      {
        path: 'users',
        title: `Users - ${APP_NAME}`,
        loadComponent: () =>
          import('./auth/components/users-list/users-list').then((m) => m.UsersList),
        canActivate: [adminGuard],
      },
      {
        path: 'users/new',
        title: `New user - ${APP_NAME}`,
        loadComponent: () =>
          import('./auth/components/users-details/users-details').then((m) => m.UsersDetails),
        canActivate: [adminGuard],
      },
      {
        path: 'users/edit/:id',
        title: `Edit user - ${APP_NAME}`,
        loadComponent: () =>
          import('./auth/components/users-details/users-details').then((m) => m.UsersDetails),
        canActivate: [adminGuard],
      },

      {
        path: 'owners',
        title: `Owners - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/owners/owners-list/owners-list').then((m) => m.OwnersList),
      },
      {
        path: 'owners/new',
        title: `New owner - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/owners/owners-details/owners-details').then((m) => m.OwnersDetails),
      },
      {
        path: 'owners/edit/:id',
        title: `Edit owner - ${APP_NAME}`,
        loadComponent: () =>
          import('./components/owners/owners-details/owners-details').then((m) => m.OwnersDetails),
      },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
