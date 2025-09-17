"use client";

import { useState } from "react";

type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
};

const CATEGORIES: Category[] = [
  { id: "all", name: "All Categories", icon: "🏢", color: "from-purple-500 to-pink-500", description: "Browse all businesses" },
  { id: "beauty", name: "Beauty & Salon", icon: "💄", color: "from-pink-500 to-rose-500", description: "Hair, nails & makeup" },
  { id: "spa", name: "Spa & Wellness", icon: "🧖‍♀️", color: "from-purple-500 to-indigo-500", description: "Massage, spa treatments" },
  { id: "tattoo", name: "Tattoo & Piercing", icon: "🎨", color: "from-violet-500 to-purple-500", description: "Tattoo artists & piercing" },
  { id: "photography", name: "Photography", icon: "📸", color: "from-blue-500 to-cyan-500", description: "Portrait & event photos" },
  { id: "tutoring", name: "Education", icon: "📚", color: "from-green-500 to-emerald-500", description: "Tutoring & classes" },
  { id: "consulting", name: "Consulting", icon: "💼", color: "from-gray-500 to-slate-500", description: "Business & legal services" },
  { id: "repair", name: "Repair Services", icon: "🔧", color: "from-orange-500 to-red-500", description: "Appliance & tech repair" },
  { id: "pet", name: "Pet Services", icon: "🐕", color: "from-yellow-500 to-orange-500", description: "Grooming & pet care" },
];

interface CategorySelectorProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function CategorySelector({ selectedCategory, onCategoryChange }: CategorySelectorProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
      {CATEGORIES.map((category) => {
        const isSelected = selectedCategory === category.id;
        const isHovered = hoveredCategory === category.id;
        
        return (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            onMouseEnter={() => setHoveredCategory(category.id)}
            onMouseLeave={() => setHoveredCategory(null)}
            className={`group relative p-3 rounded-lg border transition-all duration-300 ${
              isSelected
                ? `bg-gradient-to-br ${category.color} border-transparent shadow-lg shadow-purple-500/25`
                : "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20"
            }`}
          >
            <div className="flex flex-col items-center text-center">
              <div className={`text-xl mb-1 transition-transform duration-300 ${
                isHovered || isSelected ? "scale-110" : "scale-100"
              }`}>
                {category.icon}
              </div>
              <div className="text-xs font-medium text-white mb-0.5">
                {category.name}
              </div>
              <div className={`text-xs transition-colors ${
                isSelected ? "text-white/90" : "text-white/60"
              }`}>
                {category.description}
              </div>
            </div>
            
            {/* Animated border effect */}
            {isSelected && (
              <div className="absolute inset-0 rounded-lg bg-gradient-to-br opacity-20 animate-pulse" style={{
                background: `linear-gradient(135deg, ${category.color.split(' ')[0].replace('from-', '')}, ${category.color.split(' ')[1].replace('to-', '')})`
              }} />
            )}
          </button>
        );
      })}
    </div>
  );
} 