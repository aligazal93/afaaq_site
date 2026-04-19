import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";

const Protected = ({ children }) => {
      const { items } = useSelector((state) => state.AppLanguage);
       const translate = items?.file_name;
    const { t } = useTranslation()
    const token = useSelector((state) => state.auth.token); 
    return token ? children : (
        toast.error(translate?.not_allow),
        <Navigate to="/" replace />
    );
};

export default Protected;