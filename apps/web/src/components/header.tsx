import { Link } from "@tanstack/react-router";

import { Logo } from "./logo";
import { Button } from "@all-chat/ui/components/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@all-chat/ui/components/hover-card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@all-chat/ui/components/tooltip";

const NAV_LINKS = [
  {
    label: "Product",
    href: "",
    accent: "#A6B9EE",
    description:
      "Spin up an anonymous chat room in seconds no sign-up, no history, no traces left behind. Share the room id and password and start talking ^_^ ",
  },
  {
    label: "Support",
    href: "",
    accent: "#A7DBB5",
    description: (
      <>
        Stuck or found a bug? Reach out any time{" "}
        <a
          href="mailto:connectbalajidev@gmail.com"
          className="font-semibold text-[#2E9E5B] decoration-[#A7DBB5] decoration-2 underline-offset-2 hover:text-[#217A45]"
        >
          connectbalajidev@gmail.com
        </a>{" "}
        :)
      </>
    ),
  },
  { label: "My Rooms", href: "my-rooms", accent: undefined, description: undefined },
] as const;

export default function Header() {
  return (
    <header className="w-full">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5">
          <Logo className="size-7 text-foreground" />
          <span className="text-xl  tracking-tight text-foreground">
            all chat
          </span>
        </Link>

        {/* Primary nav */}
        <nav className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map(({ label, href, description, accent }) =>
            description ? (
              <HoverCard key={label}>
                <HoverCardTrigger
                  delay={200}
                  closeDelay={100}
                  render={
                    <Button className="rounded-2xl cursor-pointer text-base" variant="ghost" />
                  }
                >
                  {label}
                </HoverCardTrigger>
                <HoverCardContent
                  style={accent ? { borderLeftColor: accent } : undefined}
                >
                  <p className="text-[14px] font-light leading-5.5 tracking-wide text-[#1A1A1A]">
                    {description}
                  </p>
                </HoverCardContent>
              </HoverCard>
            ) : (
              <a key={label} href={href}>
                <Button className="rounded-2xl cursor-pointer text-base" variant="ghost">
                  {label}
                </Button>
              </a>
            ),
          )}
        </nav>

        {/* Account actions */}
        <TooltipProvider delay={150}>
          <div className="text-[14px] flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="default"
                    className="rounded-2xl cursor-not-allowed text-base"
                  />
                }
              >
                Log In
              </TooltipTrigger>
              <TooltipContent>Coming soon</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    className="rounded-2xl cursor-not-allowed text-base"
                  />
                }
              >
                Sign Up
              </TooltipTrigger>
              <TooltipContent>Coming soon</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </div>
    </header>
  );
}
