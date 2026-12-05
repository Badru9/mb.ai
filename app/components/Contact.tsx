"use client";

import { buttonVariants, cn, toast } from "@heroui/react";
import {
  CopyIcon,
  EnvelopeSimpleIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
} from "@phosphor-icons/react";
import { motion } from "motion/react";
import { ReactNode } from "react";

const EMAIL = "mohbadru.dev@gmail.com";

interface SocialTypes {
  id: number;
  name: string;
  href: string;
  icon: ReactNode;
}

const socials: SocialTypes[] = [
  {
    id: 1,
    name: "GitHub",
    href: "https://github.com/Badru9",
    icon: <GithubLogoIcon size={22} weight="bold" aria-hidden />,
  },
  {
    id: 2,
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/mohammad-badrujaman-784278259/",
    icon: <LinkedinLogoIcon size={22} weight="bold" aria-hidden />,
  },
];

const fadeIn = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0, transition: { duration: 0.5, delay } },
  viewport: { once: true },
});

export default function Contact() {
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      toast("Email copied to clipboard!", { variant: "success" });
    } catch {
      toast("Couldn't copy automatically. Please copy the address manually.", {
        variant: "danger",
      });
    }
  };

  return (
    <section
      id="contact"
      className="flex w-full scroll-mt-20 flex-col items-center gap-8 px-5 py-16 sm:px-10 sm:py-24"
    >
      <motion.h2
        {...fadeIn(0.1)}
        className="text-2xl font-bold uppercase tracking-tighter sm:text-3xl"
      >
        [ Contact Me ]
      </motion.h2>

      <motion.div
        {...fadeIn(0.2)}
        className="flex w-full max-w-xl flex-col items-center gap-4 text-center"
      >
        <p className="text-pretty text-sm leading-7 text-muted sm:text-base">
          Have a project or opportunity in mind? Send me an email and let&apos;s
          talk about what you need.
        </p>

        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          <a
            href={`mailto:${EMAIL}`}
            className={cn(
              buttonVariants({ size: "lg", variant: "primary" }),
              "w-full min-w-0 sm:w-auto",
            )}
          >
            <EnvelopeSimpleIcon size={20} weight="bold" aria-hidden />
            <span className="truncate">{EMAIL}</span>
          </a>
          <button
            type="button"
            onClick={copyEmail}
            className={cn(
              buttonVariants({ size: "lg", variant: "outline" }),
              "w-full sm:w-auto",
            )}
          >
            <CopyIcon size={20} aria-hidden />
            Copy email
          </button>
        </div>
      </motion.div>

      <motion.div
        {...fadeIn(0.3)}
        className="flex flex-col items-center gap-3"
      >
        <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
          Find me on
        </h3>
        <ul className="flex flex-wrap items-center justify-center gap-3">
          {socials.map((social) => (
            <li key={social.id}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                {social.icon}
                {social.name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
