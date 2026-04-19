import { t } from 'i18next'
import React from 'react'

export default function HowWorking() {
    return (
        <div className='howWorkingSection'>
            <div className="container">
                <div className="row">
                    <div className="col-md-12 col-sm-12 col-xs-12">
                        <div className="labelSection">
                            <h3> {t("howWeWork")} </h3>
                            <p> {t("stepsTitle")} </p>
                        </div>

                    </div>
                    <div className="col-md-3 col-sm-3 col-xs-12">
                        <div className="one">
                            <span>
                                1
                            </span>
                            <h5>{t("makeListingEasy")}</h5>
                            <p>{t("createAdIntuitiveSteps")}</p>
                        </div>
                    </div>

                    <div className="col-md-3 col-sm-3 col-xs-12">
                        <div className="one">
                            <span>
                                2
                            </span>
                            <h5> {t("instantReach")} </h5>
                            <p>{t("connectBuyers")}</p>
                        </div>
                    </div>
                    <div className="col-md-3 col-sm-3 col-xs-12">
                        <div className="one">
                            <span>
                                3
                            </span>
                            <h5> {t("effortlessContact")}    </h5>
                            <p> {t("directInteraction")} </p>
                        </div>
                    </div>

                    <div className="col-md-3 col-sm-3 col-xs-12">
                        <div className="one">
                            <span>
                                4
                            </span>
                            <h5>  {t("enjoyBenefits")}   </h5>
                            <p> {t("gainRewards")} </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
