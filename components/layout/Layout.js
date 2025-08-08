'use client'
import { useEffect, useState } from "react"
import BackToTop from '../elements/BackToTop'
import DataBg from "../elements/DataBg"
import Breadcrumb from './Breadcrumb'
import Footer2 from './footer/Footer2'
import Header2 from './header/Header2'

export default function Layout({ children, breadcrumbTitle, wrapperCls }) {
    const [scroll, setScroll] = useState(0)

    const [isMobileMenu, setMobileMenu] = useState(false)
    const handleMobileMenu = () => {
        setMobileMenu(!isMobileMenu)
        !isMobileMenu ? document.body.classList.add("mobile-menu-visible") : document.body.classList.remove("mobile-menu-visible")
    }
    const [isSidebar, setSidebar] = useState(false)
    const handleSidebar = () => setSidebar(!isSidebar)
    const [isPopup, setPopup] = useState(false)
    const handlePopup = () => setPopup(!isPopup)

    useEffect(() => {
        const WOW = require('wowjs')
        window.wow = new WOW.WOW({
            live: false
        })
        window.wow.init()

        const onScroll = () => setScroll(window.scrollY > 100)
        document.addEventListener("scroll", onScroll)
        return () => document.removeEventListener("scroll", onScroll)
    }, [])

    return (
        <>
            <DataBg />
            <div className={`page-wrapper ${wrapperCls ? wrapperCls : ""}`} id="#top">
                <Header2
                  scroll={scroll}
                  isMobileMenu={isMobileMenu}
                  handleMobileMenu={handleMobileMenu}
                  handlePopup={handlePopup}
                  isSidebar={isSidebar}
                  handleSidebar={handleSidebar}
                />

                {breadcrumbTitle && <Breadcrumb breadcrumbTitle={breadcrumbTitle} />}

                {children}

                <Footer2 />
            </div>
            <BackToTop scroll={scroll} />
        </>
    )
}
