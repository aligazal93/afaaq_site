import React from 'react';

export default function FeaturedSectionSkeleton() {
  return (
    <div className="featuredSection py-6">
      <div className="max-w-7xl mx-auto px-4 space-y-10">
        {[1, 2].map((section) => (
          <div key={section}>
            {/* Section Header */}
            <div className="flex justify-between items-center mb-8">
              <div className="h-[18px] w-[180px] bg-gray-200 rounded animate-pulse" />
              <div className="h-[14px] w-[80px] bg-gray-200 rounded animate-pulse" />
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl shadow-sm p-3 animate-pulse"
                >
                  {/* Image */}
                  <div className="w-full h-[180px] bg-gray-200 rounded-lg mb-4" />

                  {/* Title */}
                  <div className="h-[14px] bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-[14px] bg-gray-200 rounded w-1/2 mb-3" />

                  {/* Price */}
                  <div className="h-[16px] bg-gray-200 rounded w-1/3" />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* All Ads Title Skeleton */}
        <div>
          <div className="h-[18px] w-[200px] bg-gray-200 rounded animate-pulse mb-6" />

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl shadow-sm p-3 animate-pulse"
              >
                <div className="w-full h-[180px] bg-gray-200 rounded-lg mb-4" />
                <div className="h-[14px] bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-[14px] bg-gray-200 rounded w-1/2 mb-3" />
                <div className="h-[16px] bg-gray-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
