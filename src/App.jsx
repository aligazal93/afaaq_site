import React, { useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import HomePage from "./pages/HomePage";
import { Layout } from "./pages/Layout";
import IntroPage from "./pages/Intro";
import CategoriesPage from "./pages/CategoriesPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProductDetails from "./components/ProductDetails";
import SellerInformationPage from "./pages/SellerInformationPage";
import AddAd from "./pages/AddAd";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import Profile from "./pages/Profile";
import SubscribePage from "./pages/SubscribePage";
import BlogsPage from "./pages/BlogsPage";
import BlogDetails from "./pages/BlogDetails";
import QuestionPage from "./pages/QuestionPage";
import { Toaster } from "react-hot-toast";
import Protected from "./utils/Protected";
import RootRedirect from "./utils/RootRedirect";
import NoInternet from "./components/NoInternet";
import VerificationForm from "./pages/VerficationPage";
import AfaaqWasata from "./pages/AfaaqWasata";
import ChooseServ from "./pages/Afaaq-Wasata/ChooseServ";
import { WasataLayout } from "./pages/WasataLayout";
import WasataRequest from "./pages/Afaaq-Wasata/WasataRequest";
import WasataAdRequest from "./pages/Afaaq-Wasata/WasataAdRequest";
import WasataOrders from "./pages/Afaaq-Wasata/WasataOrders";
import WasataQuestions from "./pages/Afaaq-Wasata/WasataQuestions";
import WasataOrderDetails from "./pages/Afaaq-Wasata/WasataOrderDetails";
import { useDispatch } from "react-redux";
import { setFcmId } from "./slices/Auth";
import MostViewd from "./components/features/MostViewd";
import MostRated from "./components/features/MostRated";
import { getLanguageFiles } from "./slices/AppLanguage";
import WasataAdNew from "./pages/Afaaq-Wasata/WasataAdNew";
import TermsPage from "./pages/Terms";
import { ShipmentLayout } from "./pages/shipments/ShipmentLayout";
import ShipmentsPage from "./pages/shipments/MainPage";
import ErrorPage from "./pages/ErrorPage";
import ShippingOffers from "./pages/Afaaq-Wasata/Afaaq-Components/ShippingOffers";
import PrivacyPage from "./pages/Privacy";

function App() {
  const dispatch = useDispatch();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const router = createBrowserRouter(
    [
      {
        path: "/",
        element: <RootRedirect />,
      },
      {
        path: "/",
        element: <Layout />,
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <HomePage /> },
          // {
          //   path: "/home",
          //   element: <IntroPage />,
          // },
          {
            path: "categories",
            element: <CategoriesPage />,
          },
          {
            path: "categories/:slug",
            element: <CategoriesPage />,
          },
          {
            path: "about-us",
            element: <AboutUs />,
          },
          {
            path: "terms",
            element: <TermsPage />,
          },
          {
            path: "most-viewd",
            element: <MostViewd />,
          },
          {
            path: "most-rated",
            element: <MostRated />,
          },
          {
            path: "contact-us",
            element: <ContactUs />,
          },
          {
            path: "verfication",
            element: <VerificationForm />,
          },
          {
            path: "product/:slug",
            element: <ProductDetails />,
          },
          {
            path: "seller-info/:id",
            element: <SellerInformationPage />,
          },
          {
            path: "create-ad",
            element: <AddAd />,
          },
          // {
          //   path: "payment/callback/:packageId/:amount",
          //   element: <PaymentCallback />
          // },
          {
            path: "profile",
            element: (
              <Protected>
                <Profile />
              </Protected>
            ),
          },
          {
            path: "subscribe",
            element: <SubscribePage />,
          },
          {
            path: "/offers/:shipmentId",
            element: <ShippingOffers />,
          },

          {
            path: "blogs",
            element: <BlogsPage />,
          },
          {
            path: "blogs/:id",
            element: <BlogDetails />,
          },
          {
            path: "questions",
            element: <QuestionPage />,
          },
          {
            path: "privacy",
            element: <PrivacyPage />,
          },
          {
            path: "*",
            element: <NotFoundPage />,
          },
        ],
      },
      {
        path: "/wasata",
        element: <WasataLayout />,
        children: [
          { index: true, element: <AfaaqWasata /> },

          {
            path: "choose-serv",
            element: <ChooseServ />,
          },
          {
            path: "wasata-request",
            element: (
              <Protected>
                <WasataRequest />
              </Protected>
            ),
          },
          {
            path: "wasata-Ad-request",
            element: (
              <Protected>
                <WasataAdRequest />,
              </Protected>
            ),
          },
          {
            path: "wasata-Ad",
            element: (
              <Protected>
                <WasataAdNew />,
              </Protected>
            ),
          },
          {
            path: "wasata/questions",
            element: <WasataQuestions />,
          },
          {
            path: "wasata-orders",
            element: (
              <Protected>
                <WasataOrders />
              </Protected>
            ),
          },
          {
            path: "order-details/:id",
            element: (
              <Protected>
                <WasataOrderDetails />
              </Protected>
            ),
          },

          {
            path: "profile",
            element: (
              <Protected>
                <Profile />
              </Protected>
            ),
          },

          {
            path: "contact-us",
            element: <ContactUs />,
          },

          {
            path: "*",
            element: <NotFoundPage />,
          },
        ],
      },

      {
        path: "/shipments",
        element: <ShipmentLayout />,
        children: [
          { index: true, element: <ShipmentsPage /> },

          {
            path: "*",
            element: <NotFoundPage />,
          },
        ],
      },
    ],
    {
      future: {
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      },
    }
  );

  return (
    <>
      {!isOnline ? (
        <NoInternet />
      ) : (
        <>
          <Toaster
            position="top-center"
            gutter={12}
            containerStyle={{
              position: "fixed",
              top: 20,
              left: 0,
              width: "100%",
              zIndex: 999999999999999999,
            }}
            toastOptions={{
              duration: 3000,
              style: {
                fontSize: "14px",
                zIndex: "9999999999999999",
                position: "relative",
              },
              success: {
                style: {
                  color: "#fff",
                  background: "#334168",
                  fontSize: "14px",
                },
              },
              error: {
                style: {
                  color: "#fff",
                  background: "#dc3545",
                  fontSize: "14px",
                },
              },
            }}
          />

          <RouterProvider router={router} />
        </>
      )}
    </>
  );
}

export default App;
