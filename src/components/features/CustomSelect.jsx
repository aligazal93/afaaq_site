import React, { useState, useRef, useEffect } from "react";
import { FaChevronDown } from "react-icons/fa6";

export default function CustomSelect({ options, placeholder }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div className="relative w-[150px] text-black" ref={ref}>
      <div
        className="flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-custom12">{selected?.label || placeholder}</span>
        <FaChevronDown className="ml-2 text-gray-500" />
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-white border rounded-lg shadow-lg z-10 max-h-60 overflow-auto">
          {options.map((opt) => (
            <div
              key={opt.value}
              className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-custom12"
              onClick={() => {
                setSelected(opt);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
