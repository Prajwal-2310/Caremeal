import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

function PromoBanner() {
  const navigate = useNavigate();

  return (
    <section className="relative flex min-h-[220px] flex-col items-center justify-between overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 p-6 text-white shadow-lg shadow-blue-700/20 md:flex-row md:px-10 md:py-8">
      {/* Subtle decorative circles */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-12 left-1/3 h-36 w-36 rounded-full bg-sky-300/15" />

      <div className="z-10 max-w-xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
          <Sparkles size={13} />
          Clinical Nutrition Made Simple
        </span>

        <h2 className="mt-3 text-2xl font-extrabold tracking-tight md:text-3xl">
          Fresh, Diet-Approved Hospital Meals
        </h2>

        <p className="mt-2 max-w-md text-sm leading-relaxed text-blue-100">
          Browse menus from verified partner kitchens tailored to your
          patient's clinical diet plan and schedule direct room delivery.
        </p>

        <button
          onClick={() => navigate("/user/food-menu")}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
        >
          Browse Meal Menu
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="z-10 mt-6 flex justify-center md:mt-0 md:mr-2">
        <div className="h-36 w-36 overflow-hidden rounded-full border-4 border-white/80 bg-white shadow-xl md:h-44 md:w-44">
          <img
            src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80"
            alt="Healthy fresh meal bowl"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}

export default PromoBanner;
