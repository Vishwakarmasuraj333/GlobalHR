import { PieChart, Star, Lightbulb } from "lucide-react";
import { DeviceMockup } from "@/components/home/DeviceMockup";

const FEATURES = [
  {
    icon: PieChart,
    title: "HR analytics",
    description:
      "Extract meaningful insight to support strategic business decisions",
  },
  {
    icon: Star,
    title: "Performance management",
    description:
      "Align objectives and nurture talent to unlock the potential within your organisation",
  },
  {
    icon: Lightbulb,
    title: "Talent management",
    description:
      "Drive your people strategy by maximising employee engagement",
  },
];

export function FeaturesSection() {
  return (
    <section
      className="w-full bg-brand-blue text-white py-16 sm:py-20"
      aria-labelledby="features-heading"
    >
      <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2
            id="features-heading"
            className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white"
          >
            All the features you want
          </h2>
          <p className="mt-2 text-xs sm:text-sm font-medium text-white/90">
            Ready to get started?
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left: Feature list */}
          <div className="space-y-8 max-w-lg mx-auto lg:mx-0">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center text-white">
                    <Icon className="h-9 w-9" strokeWidth={1.9} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white leading-snug">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm text-white/95 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Multi-device Global HR orange tile dashboard mockup */}
          <div className="flex justify-center lg:justify-end">
            <DeviceMockup variant="orange" />
          </div>
        </div>
      </div>
    </section>
  );
}
