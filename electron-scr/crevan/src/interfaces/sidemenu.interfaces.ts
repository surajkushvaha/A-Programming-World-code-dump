export interface ISideMenu {
    title: string;
    link: string;
    icon: string;
    children?: ISideMenu[];
    active?: boolean;
    disabled?: boolean;
    visible?: boolean;
    order?: number;
    id?: string;
    class?: string;
    target?: string;
    external?: boolean;
    targetBlank?: boolean;
    click?: Function;
    badge?: string;
    badgeClass?: string;
    badgeText?: string;
}