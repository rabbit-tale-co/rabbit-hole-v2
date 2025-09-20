"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimateChangeInHeight } from "@/components/ui/animate-change-in-height";
import { OutlineClose } from "../icons/Icons";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { ForgotForm } from "./ForgotForm";
import { useAuth } from "@/providers/AuthProvider";

type AuthTab = "login" | "register";

interface AuthModalProps {
  defaultTab?: AuthTab;
  children?: React.ReactNode;
}

export function AuthModal({ defaultTab = "login", children }: AuthModalProps) {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState<AuthTab>(defaultTab);
  const [forgotOpen, setForgotOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const { onAuthStateChange } = useAuth();

  React.useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Auto-close modal when user successfully signs in (after email confirmation)
  React.useEffect(() => {
    if (!onAuthStateChange) return;

    const unsubscribe = onAuthStateChange((user) => {
      if (user && open) {
        // Only close modal if user has a complete profile (not just auth signup)
        // This prevents closing during email confirmation flow
        const hasCompleteProfile = user.userId && user.displayName && user.username;
        if (hasCompleteProfile) {
          setOpen(false);
        }
      }
    });

    return unsubscribe;
  }, [onAuthStateChange, open]);

  const AuthContent = () => (
    <div className="grid min-h-[420px] md:grid-cols-[320px_minmax(0,1fr)]">
      {/* Left panel — minimal, monochrome (hidden on mobile) */}
      <aside className="hidden md:flex flex-col gap-4 bg-muted/40 p-6 relative h-full">
        <Image
          src="https://images.pexels.com/photos/1570264/pexels-photo-1570264.jpeg"
          alt="Social Art"
          className="absolute rounded-r-lg inset-0 w-full h-full object-cover"
          width={320}
          height={420}
          priority
        />
        <div className="absolute inset-0 bg-black/50 rounded-r-lg" />
        <div className="flex flex-col gap-2 z-10 text-white">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold">Rabbit Hole</h3>
            <p className="text-xs opacity-80">
              Sign in to share your work and follow creators.
            </p>
          </div>
        </div>
      </aside>

      {/* Right panel */}
      <section className="max-h-[80vh] overflow-y-auto p-4">
        <div className="flex justify-end mb-3">
          <DialogClose asChild className="">
            <Button variant="ghost" size="icon" aria-label="Close">
              <OutlineClose className="size-4" />
            </Button>
          </DialogClose>
        </div>

        <AnimateChangeInHeight>
          <Tabs
            value={tab}
            onValueChange={(v) => setTab(v as AuthTab)}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-3">
              <LoginForm
                onModeChange={() => setTab("register")}
                onSuccess={() => setOpen(false)}
                onForgot={() => setForgotOpen(true)}
              />
            </TabsContent>
            <TabsContent value="register" className="mt-3">
              <RegisterForm
                onModeChange={() => setTab("login")}
                onSuccess={() => setOpen(false)}
              />
            </TabsContent>
          </Tabs>
        </AnimateChangeInHeight>

        <p className="mt-3 text-[10px] text-muted-foreground">
          By continuing you agree to our{" "}
          <Link href="/legal/terms" target="_blank" className="underline cursor-pointer text-blue-600">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/legal/privacy" target="_blank" className="underline cursor-pointer text-blue-600">
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </div>
  );

  if (isMobile) {
    return (
      <>
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild>
            {children || (
              <Button size="sm" className="rounded-full">
                Sign in
              </Button>
            )}
          </DrawerTrigger>
          <DrawerContent className="max-h-[85vh]">
            <DrawerHeader className="text-center">
              <DrawerClose asChild className="absolute top-2 right-2">
                <Button variant="ghost" size="icon" aria-label="Close">
                  <OutlineClose className="size-4" />
                </Button>
              </DrawerClose>
            </DrawerHeader>
            <div className="px-4 pb-4">
              <AuthContent />
            </div>
          </DrawerContent>
        </Drawer>

        {/* Mobile forgot password drawer */}
        <Drawer open={forgotOpen} onOpenChange={setForgotOpen}>
          <DrawerContent className="max-h-[85vh]">
            <DrawerHeader className="text-center">
              <DrawerTitle>Reset your password</DrawerTitle>
            </DrawerHeader>
            <div className="px-4 pb-4">
              <ForgotForm
                onModeChange={() => {
                  setForgotOpen(false);
                  setTab("login");
                  setOpen(true);
                }}
                onSuccess={() => {
                  setForgotOpen(false);
                  setTab("login");
                  setOpen(true);
                }}
              />
            </div>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {children || (
            <Button size="sm" className="rounded-full">
              Sign in
            </Button>
          )}
        </DialogTrigger>
        <DialogTitle className="sr-only">Welcome</DialogTitle>
        <DialogContent className={`p-0 overflow-hidden ${tab === "register" ? "sm:max-w-[800px] md:max-w-3xl" : "sm:max-w-[720px] md:max-w-2xl"}`}>
          <AuthContent />
        </DialogContent>
      </Dialog>

      {/* Desktop forgot password dialog */}
      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="p-4 sm:max-w-[480px]">
          <DialogTitle className="text-base">Reset your password</DialogTitle>
          <ForgotForm
            onModeChange={() => {
              setForgotOpen(false);
              setTab("login");
              setOpen(true);
            }}
            onSuccess={() => {
              setForgotOpen(false);
              setTab("login");
              setOpen(true);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
