import React from "react";
import { Link } from "react-router-dom";
import { HeartPulse, Mail, Phone, MapPin } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-blue-100 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <HeartPulse size={20} />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                CareMeal
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              A clinical nutrition and hospital meal delivery platform connecting
              patients, families, certified partner kitchens, and dedicated delivery
              personnel for safe, timely bedside nourishment.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition hover:text-blue-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition hover:text-blue-400">
                  Our Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-blue-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-blue-400">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-blue-400">
                  Portal Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Support
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail size={15} className="text-blue-400 shrink-0" />
                <span>support@caremeal.health</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={15} className="text-blue-400 shrink-0" />
                <span>+91 1800-227-3632</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={15} className="text-blue-400 shrink-0 mt-0.5" />
                <span>CareMeal Clinical Operations Center, Pune</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} CareMeal — Hospital Food & Clinical Diet
            Delivery System. All rights reserved.
          </p>
          <p className="text-blue-400 font-medium">
            Healthy Meals · Thoughtful Care
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
