import { Link } from "react-router-dom";
import {
  HeartPulse,
  Hospital,
  ShieldCheck,
  Users,
  Utensils,
  Truck,
  ArrowRight,
} from "lucide-react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

const pillars = [
  {
    icon: ShieldCheck,
    title: "Clinical Safety & Hygiene",
    description:
      "Partner kitchens undergo strict administrative verification before serving meals to hospital wards.",
  },
  {
    icon: Hospital,
    title: "Hospital-First Coordination",
    description:
      "Integrated hospital, ward, and room mapping ensures every meal reaches the right bedside on time.",
  },
  {
    icon: Users,
    title: "Family-Friendly Ordering",
    description:
      "Caregivers and family members can manage patient profiles, inspect diet plans, and schedule meals remotely.",
  },
  {
    icon: Truck,
    title: "Dedicated Delivery Network",
    description:
      "Verified delivery staff pick up freshly packed diet meals and update fulfillment status at every step.",
  },
];

function About() {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-sky-50 px-6 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-blue-700">
            <HeartPulse size={16} />
            Our Mission
          </span>
          <h1 className="mt-6 text-4xl font-extrabold text-slate-900 md:text-5xl">
            Nourishing Recovery with{" "}
            <span className="text-blue-600">CareMeal</span>
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">
            CareMeal was built to bridge the gap between hospital nutritional
            care and reliable, hygienic meal delivery — helping patients focus on
            healing while families enjoy peace of mind.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Why CareMeal Exists
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
              Transforming Hospital Meal Logistics
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              During a hospital admission, sourcing appropriate food that
              matches medical dietary restrictions — such as low-sodium,
              diabetic, or renal-friendly diets — is often chaotic for
              attendants and families.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              CareMeal unifies patient profiles, prescribed diet plans, meal
              schedules, approved culinary kitchens, and hospital-trained
              delivery staff into one streamlined web application.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                Explore Services <ArrowRight size={16} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-6 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
              >
                Contact Team
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-blue-100 shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85"
              alt="Nutritious freshly prepared meal"
              className="h-[360px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Core Principles
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              What Sets CareMeal Apart
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-r from-blue-700 to-blue-600 p-10 text-center text-white shadow-lg">
          <Utensils size={34} className="mx-auto mb-3 text-blue-100" />
          <h2 className="text-2xl font-extrabold md:text-3xl">
            Ready to Get Started with CareMeal?
          </h2>
          <p className="mt-2 text-sm text-blue-100">
            Choose your portal to sign in or register as a customer, kitchen, or
            delivery partner.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Go to Portals <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default About;
