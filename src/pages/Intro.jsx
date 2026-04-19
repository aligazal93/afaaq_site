import React from 'react'
import IntroSection from './Home-intro/IntroSection'
import HowWorking from './Home-intro/HowWorking'
import BlogsIntro from './Home-intro/BlogsIntro'
import Questions from './Home-intro/Questions'
import BannerApp from '../components/BannerApp'


export default function IntroPage() {

    return (
        <>
            <IntroSection />
            <HowWorking />
            <BlogsIntro />
            <Questions />
            <BannerApp />

        </>
    )
}
