"use client";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import Image from "next/image";
import { useEffect } from "react";

export default function Hero({ ...props }) {
    return (
        <>
            <section id={props.id} className={props.className + " w-[100vw] h-[100vh] bg-[radial-gradient(circle_at_right_center,_rgba(173,70,255,1)_0%,_rgba(0,0,0,1)_53%)]"}>

                 <div className="flex justify-center items-center w-full h-full">
                    <div className="relative w-[100vw] h-[100vh]">
                        <div
                            className="absolute inset-0 bg-size-[300px] bg-no-repeat bg-left-bottom -z-0"
                            style={{ backgroundImage: "url('/3drender.png')" }}
                        />
                        <div className="absolute inset-0 bg-purple-500 mix-blend-color opacity-60 -z-0" />
                        <div className="relative description text-white leading-14 z-100">
                            <h1 className="uppercase">Welcome to my world</h1>
                            <h1 className="text-4xl font-bold mb-4"><span>Hi, I'm</span> <span className=" text-purple-500 myname">Suraj Kushvaha</span></h1>
                            <h1 className="text-5xl font-extrabold font-sans"> <span className=" text-purple-500">Software</span> <span>Developer</span></h1>

                        </div>
                    </div>
                    <div>
                        <div>
                            <Image src="./file.svg" alt="Brand" width={500} height={500}></Image>
                        </div>
                    </div>
                 </div>
            </section>
        </>
    )
}