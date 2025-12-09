
'use client'
import Link from "next/link"
import { Autoplay, Navigation, Pagination } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"
import { useAuth } from "@/contexts/AuthContext"
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { defaultBannerSlides } from '@/lib/siteSettingsDefaults'

const swiperOptions = {
    modules: [Autoplay, Pagination, Navigation],
    slidesPerView: 1,
    loop: true,
    effect: "fade",
    pagination: {
    el: "#main-slider-pagination",
    type: "bullets",
    clickable: true
    },
    navigation: {
    nextEl: "#main-slider__swiper-button-next",
    prevEl: "#main-slider__swiper-button-prev"
    },
    autoplay: {
        delay: 8000
    }
}

export default function Banner() {
    const { isAuthenticated } = useAuth()
    const { getSetting } = useSiteSettings()
    const bannerSlidesSetting = getSetting('home_banner_slides', defaultBannerSlides)
    const slides = Array.isArray(bannerSlidesSetting) ? bannerSlidesSetting : defaultBannerSlides
    
    return (
       
        <>
        {/* banner-one */}
        <section className="main-slider-two">
            <Swiper {...swiperOptions} className="swiper-container thm-swiper__slider">
            <div className="swiper-wrapper">
            {slides.map((slide, index) => (
              <SwiperSlide className="swiper-slide" key={index}>
                  <div className="container">
                      <div className="row">
                      <div className="col-xl-6">
                          <div className="main-slider-two__content">
                          <p className="main-slider-two__sub-title">{slide.subtitle || 'The Events'}</p>
                          <h2 className="main-slider-two__title">
                              {(slide.titleLine1 || 'Celebrate')} <br />
                              <span className="color-text">{slide.highlightLine || "Life's Special"}</span>
                              <br />
                              {(slide.titleLine2 || 'Moments')}
                          </h2>
                          {slide.description && <p className="main-slider-two__text">{slide.description}</p>}
                          <div className="main-slider-two__btn-box">
                              <Link href={slide.ctaLink || (isAuthenticated ? '/tickets' : '/login')} className="main-slider-two__btn thm-btn">
                                  {(slide.ctaLabel || (isAuthenticated ? 'Purchase Ticket' : 'Login to Purchase'))} <span className="icon-arrow-right"></span>
                              </Link>
                          </div>
                          </div>
                      </div>
                      <div className="col-xl-6">
                          <div className="main-slider-two__img-box">
                          <div className="main-slider-two__img">
                              <img src={slide.image || '/assets/images/resources/main-slider-two-img-1-1.jpg'} alt="Main Slider Image" />
                          </div>
                          {(slide.shapes || []).slice(0,3).map((shape, shapeIndex) => (
                            <div key={shapeIndex} className={`main-slider-two__shape-${shapeIndex + 1} ${shapeIndex === 2 ? 'float-bob-x' : ''}`}>
                                <img src={shape} alt={`Shape ${shapeIndex + 1}`} />
                            </div>
                          ))}
                          </div>
                      </div>
                      </div>
                  </div>
              </SwiperSlide>
            ))}


            </div>
          </Swiper>
          <div className="swiper-pagination" id="main-slider-pagination" />

        </section>
        {/* banner-one */}
      </>
    )
}
