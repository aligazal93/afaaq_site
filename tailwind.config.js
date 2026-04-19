const rtl = require("tailwindcss-rtl");

module.exports = {
    mode: "jit",
    content: ["./src/**/*.{html,js,jsx,ts,tsx}"],
    theme: {
        container: {
            center: true,
            padding: "15px",
        },
        screens: {
            sm: "540px",
            md: "720px",
            lg: "960px",
            xl: "1200px",
        },
        extend: {
            fontFamily: {
                myfont: ["IBMPlexSansArabic", "sans-serif"],
            },
            fontSize: {
                custom24: "24px",
                custom22: "22px",
                custom20: "20px",
                custom18: "18px",
                custom16: "16px",
                custom14: "14px",
                custom12: "12px",
                custom10: "10px",
            },
            colors: {
                primary: "#5A60A8",
                secondary: "#212529",
                black: "#000000",
                white: "#FFFFFF",
            },
        },
    },
    plugins: [rtl],
    safelist: [
        "bg-primary",
        "text-secondary",
        "text-custom16",
        "text-custom12",
    ],
};