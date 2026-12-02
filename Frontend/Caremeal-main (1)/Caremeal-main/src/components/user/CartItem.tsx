import React from "react";
import { Minus, Plus, Trash2, Store } from "lucide-react";
import type { CartItem as CartItemType } from "../CartContext";
import { getMealCategoryImage } from "../../utils/constants";

interface CartItemProps {
  item: CartItemType;
  onIncrease: (id: number) => void;
  onDecrease: (id: number) => void;
  onRemove: (id: number, name: string) => void;
}

export const CartItem: React.FC<CartItemProps> = ({
  item,
  onIncrease,
  onDecrease,
  onRemove,
}) => {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
      <img
        src={item.image || getMealCategoryImage(item.category)}
        alt={item.name}
        className="h-24 w-full rounded-xl object-cover sm:w-28"
      />

      <div className="flex w-full flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              {item.category}
            </span>
            <h3 className="text-base font-bold text-slate-900">{item.name}</h3>
            {item.kitchen_name && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <Store size={12} />
                {item.kitchen_name}
              </p>
            )}
            <p className="mt-0.5 text-xs text-slate-400">
              ₹{Number(item.price).toFixed(0)} per meal
            </p>
          </div>

          <p className="text-lg font-extrabold text-blue-700">
            ₹{(item.price * item.quantity).toFixed(0)}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1">
            <button
              onClick={() => onDecrease(item.id)}
              className="rounded-lg p-1 text-blue-700 transition hover:bg-blue-100"
              aria-label={`Decrease quantity of ${item.name}`}
            >
              <Minus size={14} />
            </button>
            <span className="min-w-6 text-center text-sm font-bold text-slate-800">
              {item.quantity}
            </span>
            <button
              onClick={() => onIncrease(item.id)}
              className="rounded-lg p-1 text-blue-700 transition hover:bg-blue-100"
              aria-label={`Increase quantity of ${item.name}`}
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            onClick={() => onRemove(item.id, item.name)}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={14} />
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;

