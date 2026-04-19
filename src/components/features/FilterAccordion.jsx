import React, { useEffect, useState } from "react";
import { FaChevronDown, FaChevronUp, FaPlus, FaMinus } from "react-icons/fa";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axiosApp from "../../utils/AxiosConfig";

/* ---------------- Category Item ---------------- */
const CategoryItem = ({ category, onSelect }) => {
  const [open, setOpen] = useState(false);
  const hasSub = category.subcategories?.length > 0;

  return (
    <div className="border-b">
      <div className="flex items-center justify-between p-2">
        <span
          onClick={() => onSelect(category.slug)}
          className="flex items-center gap-4 cursor-pointer text-custom12 text-secondary"
        >
          <img
            className="w-[20px] object-fill h-[20px]"
            src={category.image}
            alt=""
          />
          {category.translated_name || category.name}
        </span>

        {hasSub && (
          <button onClick={() => setOpen(!open)}>
            {open ? <FaMinus size={12} /> : <FaPlus size={12} />}
          </button>
        )}
      </div>

      {hasSub && open && (
        <div className="pl-5">
          {category.subcategories.map((sub) => (
            <CategoryItem key={sub.id} category={sub} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------------- Country Item ---------------- */
const CountryItem = ({ country, onSelect }) => {
  const [open, setOpen] = useState(false);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(false);

  const hasStates = country.states_count > 0;

  const toggleStates = async () => {
    if (!hasStates) return;

    if (!open && states.length === 0) {
      try {
        setLoading(true);
        const res = await axiosApp.get("states", {
          params: { country_id: country.id },
        });
        setStates(res.data.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }

    setOpen(!open);
  };

  return (
    <div className="border-b">
      <div className="flex justify-between items-center p-2">
        <span
          onClick={() =>
            onSelect({
              country_name: country.name, // بدل country_id
              state_name: "",
            })
          }
          className="cursor-pointer text-custom12 text-secondary"
        >
          {country.name}
        </span>

        {hasStates && (
          <button onClick={toggleStates}>
            {open ? <FaMinus size={12} /> : <FaPlus size={12} />}
          </button>
        )}
      </div>

      {open && (
        <div className="pl-5 text-custom11">
          {loading ? (
            <p className="text-gray-600"> {translate?.loading} </p>
          ) : (
            states.map((state) => (
              <div
                key={state.id}
                onClick={() =>
                  onSelect({
                    country_name: country.name,
                    state_name: state.name,
                  })
                }
                className="cursor-pointer mb-1 text-custom12 text-gray-800 "
              >
                {state.name}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

/* ---------------- Accordion Section ---------------- */
const AccordionSection = ({ title, open, onToggle, children }) => (
  <div className="border-b">
    <button
      onClick={onToggle}
      className="w-full flex justify-between items-center p-2 text-custom12 font-semibold"
    >
      {title}
      {open ? <FaChevronUp /> : <FaChevronDown />}
    </button>
    {open && <div className="mt-2">{children}</div>}
  </div>
);

/* ---------------- Main Component ---------------- */
export default function FiltersAccordion({
  categories,
  onFilterChange,
  selectedPostedSince,
}) {
  const navigate = useNavigate();
  const [openSection, setOpenSection] = useState(null);
  const [countries, setCountries] = useState([]);
  const [budget, setBudget] = useState({ min: "", max: "" });
  const [postedSince, setPostedSince] = useState("");
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  useEffect(() => {
    axiosApp.get("countries").then((res) => {
      setCountries(res.data.data.data);
    });
  }, []);

  const handleCategorySelect = (slug) => {
    onFilterChange?.({ category_slug: slug });
    navigate(`/categories/${slug}`);
    window.scrollTo(0, 0);
  };

  const handleBudgetChange = (e) => {
    const { name, value } = e.target;
    setBudget((prev) => ({ ...prev, [name]: value }));
  };

  const handlePostedSinceChange = (value) => {
    setPostedSince(value);
    onFilterChange?.({ posted_since: value });
  };

  return (
    <div className="border p-3 rounded-sm space-y-3">
      <h4 className="border-b pb-2 text-custom16 font-[700] text-primary">
        {translate?.filters}
      </h4>
      <AccordionSection
        title={translate?.category}
        open={openSection === "category"}
        onToggle={() =>
          setOpenSection(openSection === "category" ? null : "category")
        }
      >
        {categories.map((cat) => (
          <CategoryItem
            key={cat.id}
            category={cat}
            onSelect={handleCategorySelect}
          />
        ))}
      </AccordionSection>
      <AccordionSection
        title={translate?.location}
        open={openSection === "location"}
        onToggle={() =>
          setOpenSection(openSection === "location" ? null : "location")
        }
      >
        {countries.map((country) => (
          <CountryItem
            key={country.id}
            country={country}
            onSelect={onFilterChange}
          />
        ))}
      </AccordionSection>
      <AccordionSection
        title={translate?.budget}
        open={openSection === "budget"}
        onToggle={() =>
          setOpenSection(openSection === "budget" ? null : "budget")
        }
      >
        <div className="flex items-center gap-4">
          <input
            type="number"
            name="min"
            placeholder={translate?.from}
            className="border p-2 w-full mb-2 rounded-sm text-custom12 outline-none"
            value={budget.min}
            onChange={handleBudgetChange}
          />
          <input
            type="number"
            name="max"
            placeholder={translate?.to}
            className="border p-2 w-full mb-2 rounded-sm text-custom12 outline-none"
            value={budget.max}
            onChange={handleBudgetChange}
          />
        </div>

        <button
          className="mt-2 bg-primary text-white p-2 text-custom14 w-full rounded"
          onClick={() => {
            onFilterChange?.({
              min_price: budget.min,
              max_price: budget.max,
            });
          }}
        >
          {translate?.apply}
        </button>
      </AccordionSection>
      <AccordionSection
        title={translate?.datePosted}
        open={true}
        onToggle={() => {}}
      >
        <div className="flex flex-col gap-2 mt-2">
          {[
            { label: translate?.allTime, value: "all-time" },
            { label: translate?.today, value: "today" },
            { label: translate?.within1Week, value: "within-1-week" },
            { label: translate?.within2Weeks, value: "within-2-week" },
            { label: translate?.within1Month, value: "within-1-month" },
            { label: translate?.within3Months, value: "within-3-month" },
          ].map((item) => (
            <label
              key={item.value}
              className="flex items-center gap-3 cursor-pointer select-none"
            >
              <div
                className={`w-5 h-5 flex justify-center items-center border-2  rounded-md transition-all
      ${
        item.value === selectedPostedSince
          ? "bg-primary border-primary"
          : "border-gray-300"
      }
    `}
              >
                {item.value === selectedPostedSince && (
                  <svg
                    className="w-2 h-2 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
              <input
                type="checkbox"
                className="hidden"
                checked={item.value === selectedPostedSince}
                onChange={() => onFilterChange({ posted_since: item.value })}
              />
              <span className="text-custom12">{item.label}</span>
            </label>
          ))}
        </div>
      </AccordionSection>
    </div>
  );
}
