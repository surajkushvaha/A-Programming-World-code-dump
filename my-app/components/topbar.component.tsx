"use client";
import { Button } from "./ui/button";
import { t } from "../translations/translation";
import { useEffect, useState } from "react";
import gsap from 'gsap';
import { SplitText } from "gsap/SplitText";

export default function Topbar({ ...props }) {
    const [currentPath, setCurrentPath] = useState("");
    gsap.registerPlugin(SplitText)


    useEffect(() => {
        const handleHashChange = () => {
            setCurrentPath(window.location.hash);
        };

        // Set initial hash
        handleHashChange();

        // Listen to hash changes
        window.addEventListener("hashchange", handleHashChange);

        animateLogo();
        // Cleanup
        return () => {
            window.removeEventListener("hashchange", handleHashChange);
            window.removeEventListener("DOMContentLoaded", animateLogo);

        };
    }, []);
    function animateLogo() {
        const split = SplitText.create(".logo", { type: "chars,words,lines" });
        gsap.from(split.chars, {
            x: 10,
            opacity: 0,
            duration: 0.7,
            ease: "power4",
            stagger: 0.04
        })
    }

    function changeLocation(hash: string) {
        location.assign(hash)
    }
    const companyInfo = {
        logo: 'https://placehold.co/600x400/EEE/31343C',
        companyName: 'Suraj Kushvaha',
        showName: true,
        showLogo: false
    }
    const navBarItems = [
        {
            name: t('home'),
            route: '',
        },
        {
            name: t('services'),
            route: '#services'
        },
        {
            name: t('myprojects'),
            route: '#projects'
        },
        {
            name: t('reviews'),
            route: '#reviews'
        },
        {
            name: t('aboutme'),
            route: '#about'
        }
    ];

    return (
        <nav className="z-[1000] flex flex-row w-full justify-between items-center max-w-[1000px] absolute top-8 left-70 bg-purple-500/30 backdrop-blur-md border border-white/20 rounded-4xl shadow-md px-6 py-2">
            <div className="flex felx-row gap-2 items-center">
                {companyInfo.showLogo && companyInfo.logo &&
                    <img src={companyInfo.logo} alt={companyInfo.companyName} />
                }
                {companyInfo.showName && companyInfo.companyName && <a tabIndex={-1} href="/" className="text-white flex w-full logo"><h1 className="flex gap-1">{companyInfo.companyName}</h1></a>}
            </div>
            <ul className="flex flex-row gap-4">
                {navBarItems
                    .map((item, index) => (
                        <li key={index}>
                            <Button onClick={() => changeLocation(item.route)} className={(currentPath == item.route ? "border-b-4 border-b-purple-500 " : "") + "hover:bg-purple-500 focus-visible:bg-purple-500 bg-transparent shadow-none rounded"} >{item.name}</Button>
                        </li>
                    ))
                }
            </ul>
            <div>
                <Button className="rounded-2xl bg-purple-500" title={t('contactus')}>{t('contactus')}</Button>
            </div>
        </nav>
    );
}
