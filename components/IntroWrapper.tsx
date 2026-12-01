"use client";

import AsciiIntro from "@/components/AsciiIntro";

interface IntroWrapperProps {
  children: React.ReactNode;
}

export default function IntroWrapper({ children }: IntroWrapperProps) {
  return (
    <>
      <AsciiIntro />
      {children}
    </>
  );
}
