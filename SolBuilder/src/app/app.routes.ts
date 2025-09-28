import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Apps } from './pages/apps/apps';
import { Workflows } from './pages/workflows/workflows';
import { Logs } from './pages/logs/logs';
import { Settings } from './pages/settings/settings';
import { AppForm } from './components/app-form/app-form';

export const routes: Routes = [
    {
      path: '',
      redirectTo: 'home',
      pathMatch: 'full'
    },
    {
        path: 'home',
        component: Home,
    },
    {
        path: 'apps',
        component: Apps,
        children: [
          {
            path: 'add',
            component: AppForm
          },
          {
            path: 'edit/:id',
            component: AppForm
          }
        ]
    },
    {
        path: 'workflows',
        component: Workflows
    },
    {
        path: 'logs',
        component: Logs
    },
    {
        path: 'settings',
        component: Settings
    }
];
