import { Link } from "react-router-dom";
import {
  HeartPulse,
  Salad,
  Truck,
  ClipboardList,
  ChefHat,
  CheckCircle2,
  ArrowRight,
  Utensils,
  ShieldCheck,
  Hospital,
} from "lucide-react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

const services = [
  {
    icon: Salad,
    title: "Nutritious Meal Options",
    description:
      "Freshly prepared, balanced meals crafted by approved partner kitchens to support faster patient recovery.",
  },
  {
    icon: HeartPulse,
    title: "Clinical Diet Alignment",
    description:
      "Browse meals tagged for specific dietary needs and align selections with prescribed physician diet plans.",
  },
  {
    icon: Truck,
    title: "Hospital Room Delivery",
    description:
      "End-to-end delivery tracking from partner kitchens directly to the admitted patient's hospital room.",
  },
];

const steps = [
  {
    icon: ClipboardList,
    title: "Register Patient & Schedule",
    description:
      "Link the admitted patient's hospital and room details and review active clinical meal slots.",
  },
  {
    icon: Utensils,
    title: "Select Approved Meals",
    description:
      "Explore curated menus from CareMeal-approved kitchens filtered by category and dietary tags.",
  },
  {
    icon: ChefHat,
    title: "Fresh Kitchen Preparation",
    description:
      "Partner kitchens confirm your order and prepare each meal under strict hygiene standards.",
  },
  {
    icon: Truck,
    title: "Bedside Delivery",
    description:
      "Dedicated delivery partners dispatch and deliver meals safely to the patient's ward or room.",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <Navbar />

      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-sky-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-blue-700">
              <HeartPulse size={16} />
              Clinical Nutrition · Thoughtful Care
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-5xl lg:text-6xl">
              Healthy Hospital Meals,
              <span className="block bg-gradient-to-r from-blue-700 to-sky-500 bg-clip-text text-transparent">
                Delivered with Care.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
              CareMeal connects hospital patients and families with verified
              partner kitchens, physician-prescribed diet plans, and dedicated
              room-to-room meal delivery.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:from-blue-700 hover:to-blue-800"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-7 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
              >
                Explore Services
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 text-sm font-medium text-slate-600">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-blue-600" />
                Verified Partner Kitchens
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-blue-600" />
                Diet-Plan Integrated
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-blue-600" />
                Real-Time Delivery Tracking
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white p-2 shadow-xl shadow-blue-900/5">
              <img
                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=85"
                alt="Freshly prepared healthy clinical meal bowl"
                className="h-[340px] w-full rounded-2xl object-cover md:h-[460px]"
              />
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-lg md:absolute md:-bottom-6 md:-left-6 md:mt-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Hospital size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  Direct to Ward
                </p>
                <p className="text-sm font-bold text-slate-800">
                  Hygienic Bedside Fulfillment
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT PREVIEW SECTION */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=85"
              alt="Balanced nutritious ingredients"
              className="h-[340px] w-full object-cover"
            />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              About CareMeal
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
              Making Safe, Nutritious Food Accessible During Hospital Stays
            </h2>
            <p className="mt-5 leading-relaxed text-slate-600">
              Arranging proper meals during hospitalization can be stressful for
              patients and their families. CareMeal streamlines clinical meal
              ordering by uniting hospital staff diet plans, approved partner
              kitchens, and dedicated delivery coordinators in one cohesive
              platform.
            </p>
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
              <ShieldCheck size={24} className="shrink-0 text-blue-600" />
              <p className="text-sm font-medium text-slate-700">
                Every partner kitchen goes through administrative review before
                its menu becomes available to hospital patients.
              </p>
            </div>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-800"
            >
              Learn more about CareMeal <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="bg-gradient-to-b from-blue-50/70 to-white px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              What We Offer
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
              Built for Every Care Stakeholder
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">
              Seamless meal coordination across families, partner kitchens,
              delivery personnel, and hospital administrators.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="rounded-2xl border border-blue-100 bg-white p-8 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-900/5"
                >
                  <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-3.5 text-blue-600">
                    <Icon size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {service.title}
                  </h3>
                  <p className="mt-3 leading-relaxed text-slate-600">
                    {service.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Simple Workflow
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
              How CareMeal Works
            </h2>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Icon size={30} />
                  </div>
                  <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-blue-600">
                    Step 0{index + 1}
                  </p>
                  <h3 className="mt-1.5 text-lg font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 px-8 py-14 text-center shadow-xl shadow-blue-700/20">
          <Utensils size={38} className="mx-auto text-white/90" />
          <h2 className="mt-4 text-3xl font-extrabold text-white md:text-4xl">
            Good Food. Better Recovery.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-blue-100">
            Access your CareMeal portal to manage patient meals, partner
            kitchens, or hospital deliveries today.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
            >
              Sign In to Portal <ArrowRight size={18} />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Create Customer Account
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;
