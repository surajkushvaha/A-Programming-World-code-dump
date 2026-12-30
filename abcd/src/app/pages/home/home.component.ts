import { Component, ChangeDetectionStrategy } from '@angular/core';
import { OverlayDirective } from '../../directive/overlay.directive';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { TooltipComponent } from '../../components/tooltip/tooltip.component';
import { ContextmenuComponent, ContextmenuOptions } from '../../components/contextmenu/contextmenu.component';
import { CommonModule } from '@angular/common';
import { ListingComponent } from '../../components/listing/listing.component';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  imports: [OverlayDirective, CommonModule, ListingComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  SidebarComponent = SidebarComponent;
  TooltipComponent = TooltipComponent;
  ContextmenuComponent = ContextmenuComponent;
  HomeComponent = HomeComponent;
  menuItems: ContextmenuOptions[] = [];
  users = [
    { name: 'Alice', email: 'alice@example.com' },
    { name: 'Bob', email: 'bob@example.com' },
    { name: 'Charlie', email: 'charlie@example.com' },
    { name: 'Diana', email: 'diana@example.com' },
    { name: 'Eve', email: 'eve@example.com' },
    { name: 'Frank', email: 'frank@example.com' },
    { name: 'Grace', email: 'grace@example.com' }
  ];
  constructor() {
    this.menuItems = [
      {
        label: 'Home',
        icon: 'iconoir-home',
        onClick: () => console.log('Home clicked'),
      },
      {
        label: 'Management',
        icon: 'iconoir-briefcase',
        hasSubMenu: true,
        subItems: [
          {
            label: 'Users',
            icon: 'iconoir-user',
            onClick: () => console.log('Users clicked'),
          },
          {
            label: 'Teams',
            icon: 'iconoir-users-group',
            onClick: () => console.log('Teams clicked'),
          },
          {
            label: 'Projects',
            icon: 'iconoir-folder',
            hasSubMenu: true,
            subItems: [
              {
                label: 'Active Projects',
                icon: 'iconoir-check-circle',
                onClick: () => console.log('Active Projects clicked'),
              },
              {
                label: 'Archived Projects',
                icon: 'iconoir-archive',
                onClick: () => console.log('Archived Projects clicked'),
              },
              {
                label: 'Deep Level 4',
                hasSubMenu: true,
                subItems: [
                  {
                    label: 'Level 5 Option',
                    icon: 'iconoir-down',
                    hasSubMenu: true,
                    subItems: [
                      {
                        label: 'Level 6 Final',
                        icon: 'iconoir-rocket',
                        onClick: () => console.log('Level 6 clicked'),
                      },
                      {
                        label: 'Level 6 Extra',
                        icon: 'iconoir-bolt',
                        onClick: () => console.log('Level 6 extra clicked'),
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            label: 'Departments',
            icon: 'iconoir-building',
            onClick: () => console.log('Departments clicked'),
          },
          {
            label: 'Reports',
            icon: 'iconoir-graph-up',
            onClick: () => console.log('Reports clicked'),
          },
          {
            label: 'Resources',
            icon: 'iconoir-book',
            onClick: () => console.log('Resources clicked'),
          },
          {
            label: 'Clients',
            icon: 'iconoir-user-square',
            onClick: () => console.log('Clients clicked'),
          },
          {
            label: 'Vendors',
            icon: 'iconoir-briefcase-alt',
            onClick: () => console.log('Vendors clicked'),
          },
          {
            label: 'Inventory',
            icon: 'iconoir-box',
            onClick: () => console.log('Inventory clicked'),
          },
          {
            label: 'Logs',
            icon: 'iconoir-activity',
            onClick: () => console.log('Logs clicked'),
          },
        ],
      },
      {
        label: 'Analytics',
        // icon: 'iconoir-analytics',
        onClick: () => console.log('Analytics clicked'),
      },
      {
        label: 'Notifications',
        icon: 'iconoir-bell',
        onClick: () => console.log('Notifications clicked'),
      },
      {
        label: 'Profile',
        icon: 'iconoir-user-circle',
        onClick: () => console.log('Profile clicked'),
      },
      {
        label: 'Settings',
        icon: 'iconoir-settings',
        hasSubMenu: true,
        subItems: Array.from({ length: 20 }, (_, i) => ({
          label: `Setting ${i + 1}`,
          icon: 'iconoir-toggle',
          onClick: () => console.log(`Setting ${i + 1} clicked`),
        })),
      },
      {
        label: 'Shortcuts',
        icon: 'iconoir-flash',
        onClick: () => console.log('Shortcuts clicked'),
      },
      {
        label: 'Help',
        icon: 'iconoir-help-circle',
        onClick: () => console.log('Help clicked'),
      },
      {
        label: 'Feedback',
        icon: 'iconoir-message',
        onClick: () => console.log('Feedback clicked'),
      },
      {
        label: 'Logout',
        icon: 'iconoir-log-out',
        onClick: () => console.log('Logout clicked'),
      },
      {
        label: 'More Tools',
        icon: 'iconoir-tools',
        hasSubMenu: true,
        subItems: Array.from({ length: 20 }, (_, i) => ({
          label: `Tool ${i + 1}`,
          icon: 'iconoir-tool',
          onClick: () => console.log(`Tool ${i + 1} clicked`),
        })),
      },
    ];

  }
}
