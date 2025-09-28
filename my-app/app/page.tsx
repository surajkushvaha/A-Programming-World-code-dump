"use client";
import Hero from "@/components/hero.component";
import Topbar from "@/components/topbar.component";
import VideoPlayer from 'react-pro-video-player'
export default function Page() {
  return (
    <>
      {/* <Topbar />
      <Hero /> */}
      <VideoPlayer videoId={1} title="ok"/>
    </>
  );
}
