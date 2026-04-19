import React, { useRef, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaGlobeAfrica, FaSearch } from "react-icons/fa";
import { IoSearch } from "react-icons/io5";
import { useNavigate, useLocation } from "react-router-dom";
import axiosApp from "../../utils/AxiosConfig";
import { getLanguageFiles } from "../../slices/AppLanguage";

export default function MainSearch() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const debounceRef = useRef(null);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const resetSearch = () => {
    setSearchText("");
    setSuggestions([]);
    setShowSuggestions(false);
  };

  useEffect(() => {
    resetSearch();
  }, [location.pathname]);

  const handleSearch = async () => {
    const trimmedValue = searchText.trim();

    if (!trimmedValue) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await axiosApp.get("get-item", {
        params: {
          search: trimmedValue,
        },
      });

      const result = response.data?.data?.data || response.data?.data || [];

      if (Array.isArray(result) && result.length > 0) {
        const firstProduct = result[0];

        if (firstProduct?.slug) {
          navigate(`/product/${firstProduct.slug}`);
          resetSearch();
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error("Error fetching items:", error);
    }
  };

  const fetchSuggestions = async (value) => {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await axiosApp.get("get-item", {
        params: {
          search: trimmedValue,
        },
      });

      const data = response.data?.data?.data || response.data?.data || [];

      const mappedSuggestions = Array.isArray(data)
        ? data
            .slice(0, 8)
            .filter((it) => it?.slug)
            .map((it) => ({
              id: it.id,
              name: it.translated_name || it.name,
              slug: it.slug,
            }))
        : [];

      setSuggestions(mappedSuggestions);
      setShowSuggestions(mappedSuggestions.length > 0);
    } catch (err) {
      console.error("Autocomplete error:", err);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchText(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);
  };

  const handleSuggestionClick = (suggestion) => {
    navigate(`/product/${suggestion.slug}`);
    resetSearch();
  };

  return (
    <div className="relative w-full">
      <div
        className="
          flex items-center gap-3
          w-full h-[48px]
          rounded-2xl 
          bg-white px-3
          mt-0
          md:mt-[15px]
          shadow-[0_8px_30px_rgba(0,0,0,0.06)]
          transition-all duration-300
          
        "
      >
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#F3F4F6] shrink-0">
          <FaSearch className="text-[#595B6C] text-[15px]" />
        </div>

        <input
          type="text"
          placeholder={translate?.searchAd || "ابحث عن المنتج"}
          className="
            flex-1 bg-transparent border-none outline-none
            text-custom12 font-[700] text-[#111827]
          "
          value={searchText}
          onChange={handleInputChange}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch();
            }
          }}
          onFocus={() => setShowSuggestions(suggestions.length > 0)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
        />

        <button
          onClick={handleSearch}
          className="
             w-[100px] p-2 
            rounded-[4px] bg-primary text-white
            text-[14px] font-[700]
            flex items-center justify-center gap-1
            transition-all duration-300
          "
          aria-label={translate?.search || "Search"}
        >
          <IoSearch className="text-[16px]" aria-hidden="true" />
          <span>{translate?.search || "Search"}</span>
        </button>
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <ul
          className="
            absolute top-full left-0 mt-3 w-full
            bg-white border border-[#E5E7EB]
            rounded-2xl
            shadow-[0_20px_40px_rgba(0,0,0,0.10)]
            z-[999]
            max-h-[320px] overflow-y-auto
            p-2
          "
        >
          {suggestions.map((s) => (
            <li
              key={s.id}
              className="
                flex items-center justify-between
                px-4 py-3 rounded-xl
                cursor-pointer
                text-[14px] font-[500] text-[#1F2937]
                transition-all duration-200
                hover:bg-[#F9FAFB]
                hover:text-primary
              "
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSuggestionClick(s)}
            >
              <span className="truncate">{s.name}</span>
              <IoSearch className="text-[15px] opacity-60" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
