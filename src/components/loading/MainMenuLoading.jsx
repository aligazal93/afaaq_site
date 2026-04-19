import React from "react";

export default function MainMenuSkeleton() {
  return (
    <nav className="bg-white shadow-md hidden h-[60px] lg:flex justify-center relative">
      <ul className="flex gap-4 px-4 py-5 justify-center w-full max-w-7xl">
        {[...Array(8)].map((_, index) => (
          <li key={index} className="relative">
            {/* Menu item */}
            <div className="w-[90px] h-[14px] bg-gray-200 rounded-md animate-pulse" />
          </li>
        ))}
      </ul>
    </nav>
  );
}
