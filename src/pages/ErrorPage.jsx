import { useSelector } from "react-redux";
import { Link, useRouteError } from "react-router-dom";

export default function ErrorPage() {
  const error = useRouteError();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  return (
    <div className="flex flex-col items-center justify-center h-screen text-center bg-gray-100">
      <h1 className="text-7xl font-bold text-red-500">Oops!</h1>
      <p className="text-custom20 font-[700] mt-4">
        {translate?.internalError}{" "}
      </p>

      <pre className="mt-4 text-sm text-gray-500">{error?.message}</pre>

      <Link to="/" className="mt-6 px-6 py-2 bg-primary text-white rounded">
        العودة للصفحة الرئيسية
      </Link>
    </div>
  );
}
