import { Routes } from '@angular/router';

import { permissionGuard } from '@tetra/guards/permission.guard';

// Each page is loaded when first visited, keeping it out of the app's initial bundle.
export const TETRA_ROUTES: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('@tetra/pages/home/home.page').then(m => m.HomePageComponent), title: 'Home' },
  { path: 'install', loadComponent: () => import('@tetra/pages/install/install.page').then(m => m.InstallPageComponent), title: 'Install' },
  { path: 'login', loadComponent: () => import('@tetra/pages/login/login.page').then(m => m.LoginPageComponent), title: 'Login' },
  { path: 'cookies', loadComponent: () => import('@tetra/pages/cookies/cookies.page').then(m => m.CookiesPageComponent), title: 'Cookies' },
  { path: 'forgot-password', loadComponent: () => import('@tetra/pages/forgot-password/forgot-password.page').then(m => m.ForgotPasswordPageComponent), title: 'Forgot password' },
  { path: 'password-reset/:id/:token', loadComponent: () => import('@tetra/pages/password-reset/password-reset.page').then(m => m.PasswordResetPage), title: 'Password Reset'},
  { path: 'my', children: [
    { path: '', redirectTo: 'account', pathMatch: 'full' },
    { path: 'account', loadComponent: () => import('@tetra/pages/my/account/account.page').then(m => m.MyAccountPageComponent), title: 'My Account' },
    { path: 'api-keys', loadComponent: () => import('@tetra/pages/my/api-keys/api-keys.page').then(m => m.MyApiKeysPageComponent), title: 'API keys', canActivate: [permissionGuard('api_keys', 'VIEW')] },
    { path: 'api-keys/:id', loadComponent: () => import('@tetra/pages/my/api-key/api-key.page').then(m => m.MyApiKeyPageComponent), title: 'API key', canActivate: [permissionGuard('api_keys', 'VIEW')] }
  ]},
  { path: 'admin', children: [
    { path: '', redirectTo: 'config', pathMatch: 'full' },
    { path: 'config', loadComponent: () => import('@tetra/pages/admin/configuration/config.page').then(m => m.ConfigPageComponent), title: 'Configuration', canActivate: [permissionGuard('config', 'EDIT')] },
    { path: 'people', loadComponent: () => import('@tetra/pages/admin/people/people.page').then(m => m.AdminPeoplePageComponent), title: 'People', canActivate: [permissionGuard('users', 'VIEW')] },
    { path: 'people/new', loadComponent: () => import('@tetra/pages/admin/person/person.page').then(m => m.AdminPersonPageComponent), title: 'Add user', canActivate: [permissionGuard('users', 'CREATE')] },
    { path: 'people/:id', loadComponent: () => import('@tetra/pages/admin/person/person.page').then(m => m.AdminPersonPageComponent), title: 'User', canActivate: [permissionGuard('users', 'VIEW')] },
    { path: 'roles', loadComponent: () => import('@tetra/pages/admin/roles/roles.page').then(m => m.AdminRolesPageComponent), title: 'Roles', canActivate: [permissionGuard('roles', 'VIEW')] },
    { path: 'roles/:id', loadComponent: () => import('@tetra/pages/admin/role/role.page').then(m => m.AdminRolePageComponent), title: 'Role', canActivate: [permissionGuard('roles', 'VIEW')] },
    { path: 'permissions', loadComponent: () => import('@tetra/pages/admin/permissions/permissions.page').then(m => m.AdminPermissionsPageComponent), title: 'Permissions', canActivate: [permissionGuard('permissions', 'VIEW')] },
    { path: 'permissions/:roleId', loadComponent: () => import('@tetra/pages/admin/permissions/permissions.page').then(m => m.AdminPermissionsPageComponent), title: 'Permissions', canActivate: [permissionGuard('permissions', 'VIEW')] }
  ]},
  { path: 'error',children: [
    {path: '401', loadComponent: () => import('@tetra/pages/error/401/401.page').then(m => m.AccessDeniedPageComponent), title: 'Access Denied'},
    {path: '404', loadComponent: () => import('@tetra/pages/error/404/404.page').then(m => m.ErrorPageComponent), title: 'Error'}
  ]}
];
