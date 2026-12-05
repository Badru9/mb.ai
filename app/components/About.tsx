"use client";

import { motion } from "motion/react";

const services = [
  {
    id: 1,
    description:
      "Building reporting dashboards and data visibility for business needs",
  },
  {
    id: 2,
    description:
      "Building responsive, production-ready web interfaces with React & Next.js",
  },
  {
    id: 3,
    description: "Integrating payment systems into transaction flows",
  },
  {
    id: 4,
    description:
      "Fixing production bugs and maintaining reliability of live systems",
  },
];

const fadeIn = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0, transition: { duration: 0.5, delay } },
  viewport: { once: true },
});

export default function About() {
  return (
    <section
      id="about"
      className="flex w-full scroll-mt-20 flex-col items-center gap-8 px-5 py-16 sm:gap-10 sm:px-10 sm:py-24"
    >
      <motion.h2
        {...fadeIn(0.1)}
        className="text-2xl font-bold uppercase tracking-tighter sm:text-3xl"
      >
        [ About Me ]
      </motion.h2>

      <div className="flex w-full max-w-5xl flex-col-reverse items-center gap-10 md:flex-row md:items-start md:gap-12">
        <div className="flex w-full flex-1 flex-col gap-6">
          <motion.div {...fadeIn(0.2)}>
            <h3 className="font-semibold">Who Am I?</h3>
            <p className="mt-2 text-sm leading-7 text-muted sm:text-base sm:leading-8">
              I&apos;m a fullstack developer with around 2 years of experience.
              On the frontend I build with React and Next.js, and on the backend
              I work with Node.js, Express, and Laravel. What I like most is
              digging into how things actually work under the hood, then writing
              code that&apos;s easy for the next person (usually future me) to
              read.
            </p>
          </motion.div>

          <div>
            <motion.h3 {...fadeIn(0.3)} className="font-semibold">
              What Can I Do?
            </motion.h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-7 text-muted sm:text-base sm:leading-8">
              {services.map((service, index) => (
                <motion.li key={service.id} {...fadeIn(0.35 + index * 0.08)}>
                  {service.description}
                </motion.li>
              ))}
            </ol>
          </div>
        </div>

        <motion.img
          {...fadeIn(0.2)}
          src="/images/badru.jpg"
          alt="Portrait of Moh Badrujaman"
          width={400}
          height={400}
          loading="lazy"
          decoding="async"
          className="aspect-square w-full max-w-xs shrink-0 rounded-2xl object-cover shadow-lg md:w-80"
        />
      </div>
    </section>
  );
}
