import { FOOTERMENU } from './../../data/components/footermenu';

export interface CardDescriptionData {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    shadow: boolean;
    btn: boolean;
    reverse: boolean;
    btnName?: string;
    btnUrl?: string;
}

export interface FaqData {
    title: string;
    description: string;
    questions: {
        question: string;
        answer: string;
    }[];
}

export interface StaticsData{
    title: string;
    description: string;
    cards: {
        title: string;
        description: string;
        icon: string;
    } [];
}

export interface HeadeMenu {
    name: string;
    url: string;
    class?: string;
}

export interface FooterMenu {
    title: string;
    items: {
        title: string;
        url: string;
    }[];
}
export interface Socials {
    title: string;
    url: string;
    icon: string;
}

export interface Footer {
    title: string;
    description: string;
    btnName: string;
    btnUrl: string;
    currentYear: number;
    copyright: string;
    socials: Socials[];
    menus: FooterMenu[];
}

export interface FeautureTabData {
    title: string;
    tabs: {
        icon?: string;
        title: string;
        showtitle: boolean;
        description: string;
    }[];
}