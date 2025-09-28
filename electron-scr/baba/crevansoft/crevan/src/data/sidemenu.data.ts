import { ERoute } from "../enums/route.enum";
import { SideMenu } from "../enums/sidemenu";
import { ISideMenu } from "../interfaces/sidemenu.interfaces";

export const sideMenu: ISideMenu[] = [
    {
        title: SideMenu.Home,
        link: ERoute.Home,
        icon: '/icons/home.svg',
        active: true,
        class: 'icons'
    },
    {
        title: SideMenu.ScreenRecorder,
        link: ERoute.ScreenRecorder,
        icon: '/icons/videocam.svg',
        active: false,
        class: 'icons'
    },
    {
        title: SideMenu.Settings,
        link: ERoute.Settings,
        icon: '/icons/settings.svg',
        active: false,
        class: 'icons'
    },
    {
        title: SideMenu.About,
        link: ERoute.About,
        icon: '/icons/information-circle.svg',
        active: false,
        class: 'icons'
    }
]