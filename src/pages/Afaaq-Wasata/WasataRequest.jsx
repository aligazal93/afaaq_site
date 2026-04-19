import React, { useEffect } from "react";

import WasataRequestForm from "./Afaaq-Components/WasataRequestForm";
import BankAccount from "./Afaaq-Components/BankAccount";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { getLanguageFiles } from "../../slices/AppLanguage";
import MainBreadcrumb from "../../components/MainBreadcrumb";
import ExplainationTamid from "./Afaaq-Components/ExplainationsTamid";

export default function WasataRequest() {
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();
  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  return (
    <>
      <MainBreadcrumb />
      <div className="WasataRequest">
        <div className="container">
          <div className="row">
            <div className="col-md-12 col-sm-12 col-xs-12">
              <WasataRequestForm />
            </div>
            <div className="col-md-12 col-sm-12 col-xs-12">
              <BankAccount />
            </div>
            <div className="container grid grid-cols-1 gap-4">
              <ExplainationTamid />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
