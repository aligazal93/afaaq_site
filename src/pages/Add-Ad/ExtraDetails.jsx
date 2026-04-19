import React, {
  useEffect,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

const ExtraDetails = forwardRef(
  ({ customFields, productCustomFields, onNext }, ref) => {
    const [fieldsData, setFieldsData] = useState({});
    const { items: languageItems } = useSelector((state) => state.AppLanguage);
    const translate = languageItems?.file_name;

    // =====================
    // Handlers
    // =====================
    const handleChange = (fieldId, value) => {
      setFieldsData((prev) => ({ ...prev, [fieldId]: value }));
    };

    const handleCheckboxChange = (fieldId, value) => {
      setFieldsData((prev) => {
        const currentValues = prev[fieldId] || [];
        if (currentValues.includes(value)) {
          return {
            ...prev,
            [fieldId]: currentValues.filter((v) => v !== value),
          };
        } else {
          return { ...prev, [fieldId]: [...currentValues, value] };
        }
      });
    };

    // =====================
    // Submit from parent
    // =====================
    useImperativeHandle(ref, () => ({
      submitFields: () => {
        let valid = true;

        customFields.forEach((field) => {
          const value = fieldsData[field.id];

          if (field.required) {
            if (
              (field.type === 'checkbox' && value.length === 0) ||
              (field.type !== 'checkbox' && !value?.toString().trim())
            ) {
              toast.error(
                `الرجاء إدخال ${field.translated_name || field.name}`,
              );
              valid = false;
            }
          }
        });

        if (!valid) return;

        onNext?.(fieldsData);
      },
    }));

    // =====================
    // Initialize fields with product values if exist
    // =====================
    useEffect(() => {
      if (!customFields?.length) return;

      const initialData = {};
      const productFieldsMap = {};

      // تحويل productCustomFields لـ key-value
      productCustomFields?.forEach((f) => {
        productFieldsMap[f.id] = f.custom_field_value?.value ?? '';
      });

      customFields.forEach((field) => {
        if (productFieldsMap[field.id] !== undefined) {
          if (field.type === 'checkbox') {
            // لو القيمة وحدة حوّلها لمصفوفة
            const val = productFieldsMap[field.id];
            initialData[field.id] = Array.isArray(val) ? val : val ? [val] : [];
          } else {
            initialData[field.id] = productFieldsMap[field.id];
          }
        } else if (field.type === 'checkbox') {
          initialData[field.id] = [];
        } else {
          initialData[field.id] = '';
        }
      });

      setFieldsData(initialData);
    }, [customFields, productCustomFields]);

    if (!customFields?.length) return null;

    return (
      <div className="p-4">
        <div className="grid grid-cols-12 gap-4">
          {customFields.map((field) => (
            <div
              key={field.id}
              className="col-span-12 md:col-span-6 flex flex-col"
            >
              <label className="flex items-center gap-2 mb-3 font-[500] text-custom14 text-secondary">
                <img
                  className="w-[25px] h-[25px] object-fill"
                  src={field.image}
                  alt=""
                />
                {field.translated_name || field.name || ''}
                {field.required === 1 && (
                  <span className="text-red-600 font-[700]"> *</span>
                )}
              </label>

              {/* TEXT / TEXTBOX */}
              {(field.type === 'text' || field.type === 'textbox') && (
                <input
                  type="text"
                  className="border p-2 rounded"
                  value={fieldsData[field.id] || ''}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                />
              )}

              {/* NUMBER */}
              {field.type === 'number' && (
                <input
                  type="number"
                  min={field.min_length || undefined}
                  max={field.max_length || undefined}
                  className="border p-2 rounded"
                  value={fieldsData[field.id] || ''}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                />
              )}

              {/* DROPDOWN */}
              {field.type === 'dropdown' && (
                <select
                  className="border p-2 rounded"
                  value={fieldsData[field.id] || ''}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                >
                  <option value="">اختر...</option>
                  {field.translated_value?.map((val, i) => (
                    <option key={i} value={val}>
                      {val}
                    </option>
                  ))}
                </select>
              )}

              {/* CHECKBOX */}
              {field.type === 'checkbox' && (
                <div className="flex flex-col gap-3">
                  {field.translated_value?.map((val, i) => (
                    <label
                      key={i}
                      className="flex items-center gap-3 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        className="peer hidden"
                        checked={(fieldsData[field.id] || []).includes(val)}
                        onChange={() => handleCheckboxChange(field.id, val)}
                      />
                      <span className="w-5 h-5 border-2 border-gray-400 rounded flex items-center justify-center peer-checked:bg-primary peer-checked:border-primary transition">
                        <svg
                          className="hidden peer-checked:block w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </span>
                      <span className="text-sm text-gray-700">{val || ''}</span>
                    </label>
                  ))}
                </div>
              )}

              {/* RADIO */}
              {field.type === 'radio' && (
                <div className="flex flex-col gap-2">
                  {field.translated_value?.map((val, i) => (
                    <label
                      key={i}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={`radio_${field.id}`}
                        value={val}
                        checked={fieldsData[field.id] === val}
                        onChange={() => handleChange(field.id, val)}
                      />
                      <span>{val ?? ''}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  },
);

export default ExtraDetails;
