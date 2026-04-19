import React from "react";

export default function SliderSkeleton() {
  return (
    <div className="relative w-full bg-[#f6f5fa] px-2 py-[10px] lg:py-[25px] xl:px-8 xl:py-[40px]">
      <div className="flex gap-4 overflow-hidden">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="w-full sm:w-[85%] lg:w-[70%] xl:w-[65%]
             aspect-[16/9]
             bg-gray-200 rounded-xl animate-pulse relative"
          >
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              <span className="w-2 h-2 bg-gray-300 rounded-full"></span>
              <span className="w-2 h-2 bg-gray-300 rounded-full"></span>
              <span className="w-2 h-2 bg-gray-300 rounded-full"></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
