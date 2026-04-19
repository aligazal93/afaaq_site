import React, { useState } from 'react'
import { useTranslation } from 'react-i18next';
import { CiCircleMinus, CiCirclePlus } from 'react-icons/ci';

export default function Questions() {
    const { t } = useTranslation();
    const faqs = [
        { question: t("Example"), answer: t("Example") },
        { question: t("Example"), answer: t("Example") },
        { question: t("Example"), answer: t("Example") },
      ];
    const [activeIndex, setActiveIndex] = useState(null);

    const toggleAccordion = (index) => {
        setActiveIndex(activeIndex === index ? null : index);
    };
    return (
        <div className='questionsSection'>
            <div className="container">
                <div className="row">
                    <div className="col-md-12 col-sm-12 col-xs-12">
                        <div className="labelSection">
                            <h3> {t("faq")} </h3>
                            <p> {t("stepsTitle")} </p>
                        </div>
                    </div>

                    <div className="col-md-12 col-sm-12 col-xs-12">
                        <div className="faqSection">
                            {faqs.map((faq, index) => (
                                <div key={index} className="faq-item">
                                    <div
                                        className={`faq-question ${activeIndex === index ? 'active' : ''}`}
                                        onClick={() => toggleAccordion(index)}
                                    >
                                        {faq.question}
                                        <span className="faq-icon">{activeIndex === index ? <CiCircleMinus />  : <CiCirclePlus />   }</span>
                                    </div>
                                    {activeIndex === index && (
                                        <div className="faq-answer">
                                            {faq.answer}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
