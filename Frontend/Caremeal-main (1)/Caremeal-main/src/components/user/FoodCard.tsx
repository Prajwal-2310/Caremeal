import React from "react";
import { Plus, Check, Eye, Ban, Store } from "lucide-react";
import type { MealRecord } from "../../types/meal.types";
import { getMealCategoryImage } from "../../utils/constants";

interface FoodCardProps {
  meal: MealRecord;
  kitchenName?: string;
  quantityInCart?: number;
  onAddToCart: (meal: MealRecord) => void;
  onViewDetails?: (meal: MealRecord) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  meal,
  kitchenName,
  quantityInCart = 0,
  onAddToCart,
  onViewDetails,
}) => {
  const isAvailable = meal.availability === 1;
  const imgUrl = getMealCategoryImage(meal.category);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5">
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <img
          src={imgUrl}
          alt={meal.meal_name}
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
            !isAvailable ? "grayscale opacity-65" : ""
          }`}
        />

        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700 shadow-sm backdrop-blur-sm">
          {meal.category}
        </span>

        {meal.dietary_tags && (
          <span className="absolute right-3 top-3 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
            {meal.dietary_tags}
          </span>
        )}

        {!isAvailable && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            <Ban size={12} />
            Unavailable
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 line-clamp-1">
            {meal.meal_name}
          </h3>
        </div>

        {kitchenName && (
          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-blue-600">
            <Store size={13} className="shrink-0" />
            <span className="truncate">{kitchenName}</span>
          </p>
        )}

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {meal.description ||
            "Freshly prepared hospital-grade clinical diet meal."}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <div>
            <span className="block text-[11px] font-medium text-slate-400">
              Price
            </span>
            <span className="text-xl font-extrabold text-blue-700">
              ₹{Number(meal.price).toFixed(0)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onViewDetails && (
              <button
                onClick={() => onViewDetails(meal)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                title="View meal details"
                aria-label={`View details for ${meal.meal_name}`}
              >
                <Eye size={16} />
              </button>
            )}

            <button
              disabled={!isAvailable}
              onClick={() => onAddToCart(meal)}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                !isAvailable
                  ? "cursor-not-allowed bg-slate-100 text-slate-400"
                  : quantityInCart > 0
                  ? "bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
                  : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
              }`}
            >
              {quantityInCart > 0 ? (
                <>
                  <Check size={15} />
                  In Cart ({quantityInCart})
                </>
              ) : (
                <>
                  <Plus size={15} />
                  Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodCard;

