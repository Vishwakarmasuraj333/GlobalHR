import Image from "next/image";
import { LayoutGrid, Lock, Route } from "lucide-react";
import { DeviceMockup } from "@/components/home/DeviceMockup";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const HIGHLIGHTS = [
  {
    icon: LayoutGrid,
    title: "Full reporting and visibility",
    description:
      "All the analysis tools you'll need to better nurture and align talent with business needs.",
  },
  {
    icon: Lock,
    title: "Secure and reliable",
    description:
      "Gain total peace of mind with a single, secure storage place for all your HR documents.",
  },
  {
    icon: Route,
    title: "Your HR, your way",
    description: "The perfect fit for your growing organisation.",
  },
];

export function PowerfulSection() {
  return (
    <section
      className="relative w-full overflow-hidden py-24 sm:py-28 lg:py-32 text-white"
      aria-labelledby="powerful-heading"
    >
      {/* Dark corporate office background */}
      <Image
        src="/images/powerful-bg.jpg"
        alt="Modern corporate workspace backdrop"
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-[#2E353A]/85"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="down" className="text-center">
          <h2
            id="powerful-heading"
            className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white"
          >
            Powerful yet simple
          </h2>
        </ScrollReveal>

        <div className="mt-14 lg:mt-16 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left: Multi-device Global HR blue analytics mockup */}
          <ScrollReveal direction="left" delay={140} className="order-2 lg:order-1 flex justify-center lg:justify-start">
            <div className="w-full animate-float-slow">
              <DeviceMockup variant="blue" />
            </div>
          </ScrollReveal>

          {/* Right: Feature descriptions */}
          <div className="order-1 lg:order-2 space-y-9 max-w-lg mx-auto lg:mx-0">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} direction="right" delay={idx * 100}>
                  <div className="group flex items-start gap-4 rounded-xl p-2 -m-2 transition-colors duration-200 hover:bg-white/10">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <Icon className="h-9 w-9" strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-200 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
