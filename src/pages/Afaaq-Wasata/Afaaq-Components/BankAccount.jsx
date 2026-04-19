import React, { useEffect, useState } from "react";
import { CiBank } from "react-icons/ci";
import { IoCopyOutline } from "react-icons/io5";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { getLanguageFiles } from "../../../slices/AppLanguage";
import axiosApp from "../../../utils/AxiosConfig";

export default function BankAccount() {
  const { items } = useSelector((state) => state.AppLanguage);
  const token = useSelector((state) => state.auth.token);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();

  const [banks, setBanks] = useState([]);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success(translate?.copyToClipboard || "تم نسخ رقم الحساب");
  };

  const getBanksList = async () => {
    try {
      const response = await axiosApp.get("get-payment-settings", {
        headers: {
          Authorization: `Bearer ${token}`,
          "API-TOKEN": token,
        },
      });

      const data = response?.data?.data;
      if (!data) return;

      const banksList = [];

      if (data.bankTransfer && data.bankTransfer.status === "1") {
        banksList.push(data.bankTransfer);
      }

      if (Array.isArray(data.extraBankTransfers)) {
        const activeExtras = data.extraBankTransfers.filter(
          (bank) => bank.status === 1 || bank.status === "1"
        );
        banksList.push(...activeExtras);
      }

      setBanks(banksList);
    } catch (error) {
      console.error("حدث خطأ أثناء جلب بيانات البنوك:", error);
    }
  };

  useEffect(() => {
    getBanksList();
  }, [token]);

  return (
    <div className="mx-auto mt-6 flex flex-wrap gap-4">
      {banks.length === 0 ? (
        <p className="w-full text-center text-gray-500">
          {t("noBanksFound") || "لا توجد حسابات بنكية متاحة حالياً"}
        </p>
      ) : (
        banks.map((bank, index) => (
          <div
            key={index}
            className="flex-1 min-w-[250px] flex flex-col gap-2 rounded-xl border bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <h4 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
              <CiBank className="text-xl text-primary" />
              {bank.bank_name}
            </h4>

            <h6 className="text-sm text-gray-600">
              {bank.account_holder_name}
            </h6>

            <div className="flex items-center justify-between rounded-md bg-gray-50 px-4 py-2">
              <span className="font-mono text-sm text-gray-800">
                {bank.account_number}
              </span>

              <IoCopyOutline
                onClick={() => handleCopy(bank.account_number)}
                className="cursor-pointer text-lg text-gray-500 transition hover:text-primary"
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}
