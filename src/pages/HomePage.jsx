import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
import axiosApp from "../utils/AxiosConfig";
import { getLanguageFiles } from "../slices/AppLanguage";
import { getAllCategories } from "../slices/Categories";

import MainSlider from "../components/MainSlider";

import SliderSkeleton from "../components/loading/SliderLoading";
import MainMenuSkeleton from "../components/loading/MainMenuLoading";
import MainCategoriesSkeleton from "../components/loading/MainCategoryLoading";
import FeaturedSectionSkeleton from "../components/loading/FeaturedSectionLoading";

const MainMenu = React.lazy(() => import("../components/MainMenu"));
const MainCategories = React.lazy(() => import("../components/MainCategories"));
const FeaturedSection = React.lazy(() =>
  import("../components/FeaturedSection")
);

function LazySection({ children, fallback, rootMargin = "250px" }) {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const currentRef = sectionRef.current;
    if (!currentRef) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(currentRef);

    return () => observer.disconnect();
  }, [rootMargin]);

  return <div ref={sectionRef}>{visible ? children : fallback}</div>;
}

export default function HomePage() {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.settings.items);
  const categories = useSelector((state) => state.categories.items);

  const [sliders, setSliders] = useState([]);
  const [slidersLoading, setSlidersLoading] = useState(true);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    if (!categories?.length) {
      dispatch(getAllCategories());
    }
  }, [dispatch, categories?.length]);

  useEffect(() => {
    let isMounted = true;

    const fetchSliders = async () => {
      try {
        const response = await axiosApp.get("get-slider");

        if (!isMounted) return;

        setSliders(response?.data?.data || []);
      } catch (error) {
        console.error("Error fetching sliders:", error);
        if (isMounted) {
          setSliders([]);
        }
      } finally {
        if (isMounted) {
          setSlidersLoading(false);
        }
      }
    };

    fetchSliders();

    return () => {
      isMounted = false;
    };
  }, []);

  const firstSlideImage = useMemo(() => {
    return sliders?.[0]?.image || "";
  }, [sliders]);

  return (
    <>
      <Helmet>
        <title>{settings?.company_name || ""}</title>
        <meta name="description" content={settings?.company_name || ""} />
        {firstSlideImage ? (
          <link rel="preload" as="image" href={firstSlideImage} />
        ) : null}
      </Helmet>

      <Suspense fallback={<MainMenuSkeleton />}>
        <MainMenu />
      </Suspense>

      {slidersLoading ? <SliderSkeleton /> : <MainSlider sliders={sliders} />}

      <LazySection fallback={<MainCategoriesSkeleton />} rootMargin="200px">
        <Suspense fallback={<MainCategoriesSkeleton />}>
          <MainCategories />
        </Suspense>
      </LazySection>

      <Suspense fallback={<FeaturedSectionSkeleton />}>
        <FeaturedSection />
      </Suspense>
    </>
  );
}
