import { MdWifiTetheringErrorRounded } from "react-icons/md";
import { Link } from "react-router-dom";

const ErrorMessage = () => {
  return (
    <div className="w-full h-screen py-0 flex flex-col justify-center items-center text-red-600">
      <MdWifiTetheringErrorRounded
        className="animate-shake text-red-600"
        size={200}
      />
      <p className="text-lg font-semibold text-center">
        حدث عطل فني .. برجاء المحاولة في وقت لاحق
      </p>
      <Link
        to="/"
        className="mt-[40px] block w-[160px] bg-primary text-center p-[10px] text-white rounded-lg"
      >
        اعد المحاولة
      </Link>
    </div>
  );
};

export default ErrorMessage;
