import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FiUpload } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Switch from "react-switch";
import LoadingCard from "../LoadingCard";
import { updateProfile } from "../../slices/Auth";
import toast from "react-hot-toast";
import Logo from "../../assets/images/noData.png";

export default function EditProfileTab() {
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.AppLanguage);

  const translate = items?.file_name;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    mobile: "",
    address: "",
    showProfileDetails: false,
  });

  if (!user) {
    return <LoadingCard />;
  }

  useEffect(() => {
    setUserData({
      name: user?.name || "",
      email: user?.email || "",
      mobile: user?.mobile || "",
      address: user?.address || "",
      showProfileDetails:
        user?.show_personal_details === "1" ||
        user?.show_personal_details === 1 ||
        user?.show_personal_details === true,
    });
  }, [user]);

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMainImageFile(file);
      setMainImagePreview(URL.createObjectURL(file));
    }
  };

  const handleShowProfileDetailsChange = (checked) => {
    setUserData((prev) => ({
      ...prev,
      showProfileDetails: checked,
    }));
  };

  const handleChange = (e) => {
    setUserData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const updatedFields = new FormData();

    for (let key in userData) {
      if (userData[key] !== user?.[key]) {
        if (key === "showProfileDetails") {
          updatedFields.append("show_personal_details", userData[key] ? 1 : 0);
        } else {
          updatedFields.append(key, userData[key]);
        }
      }
    }

    if (mainImageFile) {
      updatedFields.append("profile", mainImageFile);
    }

    if ([...updatedFields.entries()].length === 0) {
      toast.error("لم يتم تعديل أي بيانات");
      setLoading(false);
      return;
    }

    const action = await dispatch(updateProfile(updatedFields));

    if (updateProfile.fulfilled.match(action)) {
      // ✅ نجاح: نحدث userData والقيم مع الـ state
      setUserData({
        name: action.payload.user.name,
        email: action.payload.user.email,
        mobile: action.payload.user.mobile,
        address: action.payload.user.address,
        showProfileDetails:
          action.payload.user.show_personal_details === "1" ||
          action.payload.user.show_personal_details === 1 ||
          action.payload.user.show_personal_details === true,
      });
      toast.success(action.payload.message);
    } else {
      toast.error(action.payload || "فشل التحديث");
      if (action.payload?.includes("email")) {
        setUserData((prev) => ({ ...prev, email: user?.email || "" }));
      }
      if (
        action.payload?.includes("mobile") ||
        action.payload?.includes("phone")
      ) {
        setUserData((prev) => ({ ...prev, mobile: user?.mobile || "" }));
      }
    }

    setLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <div className="w-20 h-20 rounded-full overflow-hidden border">
            <SecureImage
              src={!user?.profile ? Logo : user.profile}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h4 className="font-[500] text-custom16">{user?.name || ""}</h4>
            <h5 className="text-gray-500">{user?.mobile || ""}</h5>
          </div>
        </div>

        <button
          onClick={() => navigate("/verfication")}
          className="px-5 py-2 bg-primary text-white text-custom12 rounded-lg"
        >
          {translate?.getVerified}
        </button>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-custom14 font-[700] mb-6">
          {translate?.personalInfo}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Inputs */}
            <div className="space-y-4">
              {[
                ["name", translate?.name],
                ["email", translate?.email],
                ["mobile", translate?.phone],
                ["address", translate?.address],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block mb-1 text-sm">{label}</label>
                  <input
                    type="text"
                    name={key}
                    value={userData[key]}
                    onChange={handleChange}
                    className="w-full border text-custom14 rounded-lg px-3 py-2 focus:outline-none focus:ring"
                  />
                </div>
              ))}
            </div>

            {/* Image + Switch */}
            <div className="space-y-6">
              <div className="w-full h-48 border rounded-lg py-4 overflow-hidden flex items-center justify-center">
                <SecureImage
                  src={
                    mainImagePreview || (user?.profile ? user.profile : Logo)
                  }
                  alt=""
                  className="w-full h-full object-contain"
                />
              </div>

              <label className="w-full cursor-pointer text-custom14 flex items-center justify-center gap-2 border-2 border-dashed rounded-lg py-3">
                <FiUpload />
                {translate?.editProfile}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageChange}
                  hidden
                />
              </label>

              <div className="flex flex-col gap-4 items-center justify-between">
                <label>{translate?.showContactInfo}</label>
                <Switch
                  onChange={handleShowProfileDetailsChange}
                  checked={!!userData.showProfileDetails}
                  onColor="#5A60A8"
                  offColor="#C8102E"
                  offHandleColor="#ffffff"
                />
              </div>
            </div>

            {/* Save */}
            <div className="md:col-span-2 mt-4">
              {loading ? (
                <LoadingCard />
              ) : (
                <button
                  type="submit"
                  className="px-10 py-2 bg-primary text-custom14 mx-auto text-white duration-300 rounded-lg hover:bg-blue-700"
                >
                  {translate?.saveChanges}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
