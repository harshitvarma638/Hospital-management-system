"use client";

import { useState } from "react";
import { Menu, Bell, Search, LogOut, User } from "lucide-react";
import { signOut } from "next-auth/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Avatar from "@radix-ui/react-avatar";
import { Button } from "@/components/ui/button";
import type { Session } from "next-auth";

interface HeaderProps {
  session: Session | null;
  onMenuClick: () => void;
}

export function Header({ session, onMenuClick }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-4 lg:px-6 gap-4">
      {/* Left side */}
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-md hover:bg-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="relative hidden sm:flex items-center max-w-sm flex-1">
          <Search className="absolute left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search patients, doctors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-full hover:bg-slate-100 relative">
          <Bell className="h-5 w-5 text-slate-600" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-500" />
        </button>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="flex items-center gap-2 rounded-full p-1 hover:bg-slate-100">
              <Avatar.Root className="h-8 w-8 rounded-full overflow-hidden border-2 border-cyan-500">
                <Avatar.Image src={session?.user?.image ?? ""} alt="Avatar" />
                <Avatar.Fallback className="flex items-center justify-center h-full w-full bg-cyan-100 text-cyan-700 text-sm font-semibold">
                  {session?.user?.name?.charAt(0) ?? "U"}
                </Avatar.Fallback>
              </Avatar.Root>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-slate-900 leading-none">
                  {session?.user?.name ?? "User"}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 capitalize">
                  {session?.user?.role?.toLowerCase() ?? "staff"}
                </p>
              </div>
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-50 min-w-[160px] overflow-hidden rounded-md border bg-white p-1 shadow-md"
              align="end"
              sideOffset={8}
            >
              <DropdownMenu.Item className="flex items-center gap-2 px-3 py-2 text-sm cursor-pointer rounded hover:bg-slate-100">
                <User className="h-4 w-4" />
                Profile
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="h-px bg-slate-200 my-1" />
              <DropdownMenu.Item
                className="flex items-center gap-2 px-3 py-2 text-sm cursor-pointer rounded text-red-600 hover:bg-red-50"
                onClick={() => signOut({ callbackUrl: "/auth/login" })}
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
