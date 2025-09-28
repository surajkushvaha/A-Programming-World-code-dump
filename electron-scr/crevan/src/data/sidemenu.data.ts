import { ERoute } from "../enums/route.enum";
import { SideMenu } from "../enums/sidemenu";
import { ISideMenu } from "../interfaces/sidemenu.interfaces";

export const sideMenu: ISideMenu[] = [
    {
        title: SideMenu.Home,
        link: ERoute.Home,
        icon: 'home',
        active: true
    },
    {
        title: SideMenu.Settings,
        link: ERoute.Settings,
        icon: 'settings',
        active: false
    },
    {
        title: SideMenu.About,
        link: ERoute.About,
        icon: 'info',
        active: false
    }
]