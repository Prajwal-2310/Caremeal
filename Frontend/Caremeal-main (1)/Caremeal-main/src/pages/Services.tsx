import { Link } from "react-router-dom";
import {
  Salad,
  HeartPulse,
  Truck,
  ChefHat,
  ClipboardList,
  Clock,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

const services = [
  {
    icon: Salad,
    title: "Healthy Meal Options",
    description:
      "Explore a wide variety of nutritious meals prepared by verified partner kitchens for hospital patients.",
    features: [
      "Breakfast, lunch, dinner & snacks",
      "Freshly cooked hygienic preparation",
      "Clear pricing & availability status",
    ],
  },
  {
    icon: HeartPulse,
    title: "Diet-Conscious Meals",
    description:
      "Review prescribed patient diet plans and select menu items aligned with dietary guidelines.",
    features: [
      "Dietary tags (Diabetic, Renal, Low Fat)",
      "Physician restriction visibility",
      "Informed clinical food choices",
    ],
  },
  {
    icon: ChefHat,
    title: "Partner Kitchen Network",
    description:
      "Admin-approved kitchens manage menus, pricing, availability, and incoming meal orders in real time.",
    features: [
      "Quality-verified partner kitchens",
      "Live menu & stock management",
      "Streamlined order fulfillment",
    ],
  },
  {
    icon: Truck,
    title: "Hospital Room Delivery",
    description:
      "Get ordered meals delivered directly to the patient's hospital room or ward by assigned drivers.",
    features: [
      "Hospital & ward-level routing",
      "Assigned delivery staff tracking",
      "Live fulfillment status updates",
    ],
  },
  {
    icon: ClipboardList,
    title: "Easy Order Management",
    description:
      "Place orders linked to scheduled meal slots and track every stage from confirmation to delivery.",
    features: [
      "Step-by-step status timeline",
      "Itemized meal breakdowns",
      "Order cancellation support",
    ],
  },
  {
    icon: Clock,
    title: "Scheduled Meal Slots",
    description:
      "Coordinate daily nutrition effortlessly with structured breakfast, lunch, and dinner meal schedules.",
    features: [
      "Linked to patient admissions",
      "Clear date & time slot visibility",
      "Prevents missed or duplicate meals",
    ],
  },
];

const processSteps = [
  {
    number: "01",
    title: "Register Patient",
    description: "Add patient hospital and room details under your account.",
  },
  {
    number: "02",
    title: "Browse Meals",
    description: "Choose diet-friendly dishes from approved partner kitchens.",
  },
  {
    number: "03",
    title: "Kitchen Prepares",
    description: "The partner kitchen confirms and prepares the order fresh.",
  },
  {
    number: "04",
    title: "Room Delivery",
    description: "Assigned delivery personnel bring the meal right to the room.",
  },
];

function Services() {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <Navbar />

      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-sky-50 px-6 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-blue-700">
            <HeartPulse size={16} />
            What We Provide
          </span>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900 md:text-5xl">
            Our Clinical Meal <span className="text-blue-600">Services</span>
          </h1>

          <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">
            CareMeal brings patients, partner kitchens, hospitals, and delivery
            staff together to make hospital meal ordering safe, reliable, and
            stress-free.
          </p>

          <Link
            to="/login"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:from-blue-700 hover:to-blue-800"
          >
            Get Started
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* SERVICES CARDS */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Our Offerings
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
              Everything You Need in One Platform
            </h2>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="group rounded-2xl border border-blue-100 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <div className="mb-5 inline-flex rounded-2xl bg-blue-50 p-4 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon size={28} />
                  </div>

                  <h3 className="text-xl font-bold text-slate-900">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>

                  <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                    {service.features.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-start gap-2 text-sm text-slate-600"
                      >
                        <CheckCircle2
                          size={16}
                          className="mt-0.5 shrink-0 text-blue-600"
                        />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-gradient-to-b from-blue-50/70 to-white px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Easy Process
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
              How CareMeal Works
            </h2>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-xl font-extrabold text-white shadow-md shadow-blue-600/20">
                  {step.number}
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PATIENT CARE NOTE */}
      <section className="px-6 py-12">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-5 rounded-2xl border border-blue-100 bg-blue-50/60 p-8 text-center md:flex-row md:text-left">
          <div className="rounded-2xl bg-blue-600 p-4 text-white">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Clinical Guidance Comes First
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Patients and families should always follow dietary restrictions
              and instructions prescribed by their treating physician or
              clinical dietitian. CareMeal displays active diet plans directly
              in your dashboard to support safe meal selection.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Services;
