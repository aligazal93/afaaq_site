import React, { useEffect, useState } from "react";
import axiosApp from "../utils/AxiosConfig";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import MainMenu from "../components/MainMenu";
import toast from "react-hot-toast";
import LoadingCard from "../components/LoadingCard";
import { getLanguageFiles } from "../slices/AppLanguage";
import { useTranslation } from "react-i18next";

export default function VerificationForm() {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formValues, setFormValues] = useState({});
  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const { t } = useTranslation();

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    const fetchFields = async () => {
      try {
        const res = await axiosApp.get("verification-fields", {
          headers: { Authorization: `Bearer ${token}`, "API-TOKEN": token },
        });
        if (!res.data.error) {
          setFields(res.data.data);
        }
      } catch (error) {
        console.error("خطأ في جلب بيانات التوثيق:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFields();
  }, [token]);

  const handleChange = (id, value) => {
    setFormValues((prev) => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (id, file) => {
    setFormValues((prev) => ({ ...prev, [`file_${id}`]: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();

    fields.forEach((field) => {
      if (field.type === "fileinput" && formValues[`file_${field.id}`]) {
        formData.append(
          `verification_field_files[${field.id}]`,
          formValues[`file_${field.id}`],
        );
      } else if (formValues[field.id]) {
        formData.append(
          `verification_field[${field.id}]`,
          formValues[field.id],
        );
      }
    });

    try {
      const res = await axiosApp.post("send-verification-request", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (!res.data.error) {
        toast.success(res.data.message);
        setTimeout(() => navigate("/profile"), 2000);
      } else {
        toast.error("❌ حدث خطأ: " + res.data.message);
      }
    } catch (err) {
      console.error("خطأ في الإرسال:", err);
      toast.error("❌ حدث خطأ أثناء إرسال الطلب");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingCard />;

  return (
    <>
      <MainMenu />
      {/* Breadcrumb */}
      <div className="w-full bg-white py-4">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 text-gray-600 text-sm">
          <span>{translate?.home}</span>
          <span>/</span>
          <span>{translate?.userVerification}</span>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          <h1 className="text-2xl font-bold mb-6">
            {translate?.userVerification}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fields.map((field) => (
              <div key={field.id} className="flex flex-col">
                <label className="mb-2 font-medium text-gray-700">
                  {items.code === "en"
                    ? field.name
                    : field.translations?.[0]?.name || field.name}{" "}
                  {field.is_required && <span className="text-red-500">*</span>}
                </label>

                {/* Input Types */}
                {field.type === "number" && (
                  <input
                    type="number"
                    minLength={field.min_length || undefined}
                    maxLength={field.max_length || undefined}
                    required={!!field.is_required}
                    className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none"
                    onChange={(e) => handleChange(field.id, e.target.value)}
                  />
                )}

                {field.type === "textbox" && (
                  <input
                    type="text"
                    minLength={field.min_length || undefined}
                    maxLength={field.max_length || undefined}
                    required={!!field.is_required}
                    className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none"
                    onChange={(e) => handleChange(field.id, e.target.value)}
                  />
                )}

                {field.type === "fileinput" && (
                  <input
                    type="file"
                    required={!!field.is_required}
                    className="border border-gray-300 rounded-lg p-2"
                    onChange={(e) =>
                      handleFileChange(field.id, e.target.files[0])
                    }
                  />
                )}

                {field.type === "radio" && (
                  <div className="flex flex-col gap-2 mt-1">
                    {field.values?.map((val, idx) => (
                      <label
                        key={idx}
                        className="inline-flex items-center gap-2"
                      >
                        <input
                          type="radio"
                          name={`field_${field.id}`}
                          value={val}
                          className="form-radio"
                          onChange={(e) =>
                            handleChange(field.id, e.target.value)
                          }
                        />
                        <span>{val}</span>
                      </label>
                    ))}
                  </div>
                )}

                {field.type === "dropdown" && (
                  <select
                    className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none"
                    required={!!field.is_required}
                    onChange={(e) => handleChange(field.id, e.target.value)}
                  >
                    <option value="">اختر...</option>
                    {field.values?.map((val, idx) => (
                      <option key={idx} value={val}>
                        {val}
                      </option>
                    ))}
                  </select>
                )}

                {field.type === "checkbox" && (
                  <div className="flex flex-col gap-2 mt-1">
                    {field.values?.map((val, idx) => (
                      <label
                        key={idx}
                        className="inline-flex items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          className="form-checkbox"
                          value={val}
                          onChange={(e) => {
                            let current = formValues[field.id] || [];
                            if (e.target.checked) {
                              current = [...current, val];
                            } else {
                              current = current.filter((v) => v !== val);
                            }
                            handleChange(field.id, current);
                          }}
                        />
                        <span>{val}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <button
              type="submit"
              disabled={loading}
              className="bg-primary text-white font-medium px-6 py-2 rounded-lg hover:bg-primary/90 transition duration-200"
            >
              {loading ? translate?.sending : translate?.userVerification}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
