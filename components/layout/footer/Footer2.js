'use client'
import Link from "next/link";
import { useSiteSettings } from '@/contexts/SiteSettingsContext'

export default function Footer2() {
  const { getSetting } = useSiteSettings()
  const siteDescription = getSetting('site_description', 'Platform event terbaik untuk merencanakan dan menjalankan acara.')
  const organizationName = getSetting('organization_name', 'EventFlow')
  const contactEmail = getSetting('organization_email', 'info@eventflow.com')
  const contactAddress = getSetting('organization_address', 'Jl. Sudirman No. 123, Jakarta Pusat')
  const organizationPhone = getSetting('organization_phone', '+62 21 1234 5678')
  const socialMedia = getSetting('social_media', {})
  const logoUrl = getSetting('logo_url', '/assets/images/resources/site-footer-logo-2.png')
  const phoneNumbers = organizationPhone
    ? organizationPhone.split(',').map((phone) => phone.trim()).filter(Boolean)
    : []

  const events = [
    {
      date: "11 April 2024 At 10 Pm In Dhaka",
      title: "Ui/ux Designer Meetup",
      link: "/contact",
    },
    {
      date: "12 April 2024 At 11 Pm In Dhaka",
      title: "Web Development Workshop",
      link: "/contact",
    },
  ];

  const socialIconMap = {
    facebook: 'icon-facebook',
    instagram: 'icon-instagram',
    twitter: 'icon-twitter',
    linkedin: 'icon-linkedin',
    youtube: 'icon-play',
    tiktok: 'icon-fi'
  }

  const socialLinks = Object.entries(socialMedia || {}).filter(([, url]) => !!url)

  return (
    <>
      {/* Site Footer Start */}
      <footer className="site-footer-two">
        <div className="site-footer-two__top">
          <div className="container">
            <div className="site-footer-two__top-inner">
              <Link href="#" className="site-footer-two__top-content">
                Get Your <span>Ticket Now</span>{" "}
                <i className="icon-arrow-up"></i>
              </Link>
            </div>
          </div>
        </div>
        <div className="site-footer-two__middle">
          <div className="container">
            <div className="site-footer-two__middle-inner">
              <div className="row">
                <div
                  className="col-xl-3 col-lg-6 col-md-6 wow fadeInUp"
                  data-wow-delay="100ms"
                >
                  <div className="footer-widget__column footer-widget-two__about">
                    <div className="site-footer-two__logo">
                      <Link href="/">
                        <img
                          src={logoUrl}
                          alt={`${organizationName} Logo`}
                        />
                      </Link>
                    </div>
                    <p className="footer-widget-two__about-text">
                      {siteDescription}
                    </p>
                    <div className="site-footer-two__social">
                      {socialLinks.length > 0 ? (
                        socialLinks.map(([platform, url]) => (
                          <a key={platform} href={url} target="_blank" rel="noreferrer">
                            <i className={socialIconMap[platform] || 'icon-link'}></i>
                          </a>
                        ))
                      ) : (
                        <>
                          <a href="#"><i className="icon-facebook"></i></a>
                          <a href="#"><i className="icon-instagram"></i></a>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div
                  className="col-xl-3 col-lg-6 col-md-6 wow fadeInUp"
                  data-wow-delay="200ms"
                >
                  <div className="footer-widget__column footer-widget__events">
                    <div className="footer-widget__title-box">
                      <h3 className="footer-widget__title">Upcoming Events</h3>
                    </div>
                    <ul className="footer-widget__events-list list-unstyled">
                      {events.map((event, index) => (
                        <li key={index}>
                          <p>{event.date}</p>
                          <h5>{event.title}</h5>
                          <Link href={event.link}>
                            Get a Ticket{" "}
                            <span className="icon-arrow-right"></span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div
                  className="col-xl-3 col-lg-6 col-md-6 wow fadeInUp"
                  data-wow-delay="300ms"
                >
                  <div className="footer-widget__column footer-widget__contact">
                    <div className="footer-widget__title-box">
                      <h3 className="footer-widget__title">Contact</h3>
                    </div>
                    <div className="footer-widget__contact-inner">
                      <ul className="footer-widget__contact-list list-unstyled">
                        <li>
                          <div className="icon">
                            <span className="icon-envelop"></span>
                          </div>
                          <div className="text">
                            <p>
                              <a href={`mailto:${contactEmail}`}>
                                {contactEmail}
                              </a>
                            </p>
                          </div>
                        </li>
                        <li>
                          <div className="icon">
                            <span className="icon-pin"></span>
                          </div>
                          <div className="text">
                            <p>{contactAddress}</p>
                          </div>
                        </li>
                        <li>
                          <div className="icon">
                            <span className="icon-call"></span>
                          </div>
                          <div className="text">
                            <p>
                              {phoneNumbers.length > 0 ? (
                                phoneNumbers.map((phone, index) => (
                                  <a key={phone} href={`tel:${phone}`}>
                                    {phone}{index < phoneNumbers.length - 1 ? ', ' : ''}
                                  </a>
                                ))
                              ) : (
                                <span>+62 21 1234 5678</span>
                              )}
                            </p>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div
                  className="col-xl-3 col-lg-6 col-md-6 wow fadeInUp"
                  data-wow-delay="400ms"
                >
                  <div className="footer-widget__column footer-widget-two__newsletter">
                    <div className="footer-widget__title-box">
                      <h3 className="footer-widget__title">Newsletter</h3>
                    </div>
                    <p className="footer-widget-two__newsletter-text">
                      It is a long established fact that a <br /> reader will be
                      distracted
                    </p>
                    <form
                      className="footer-widget-two__newsletter-form mc-form"
                      data-url="MC_FORM_URL"
                      noValidate="noValidate"
                    >
                      <div className="footer-widget-two__newsletter-form-input-box">
                        <input
                          type="email"
                          placeholder="Email address.."
                          name="EMAIL"
                        />
                        <button
                          type="submit"
                          className="footer-widget-two__newsletter-btn"
                        >
                          <span className="icon-paper-plan"></span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="site-footer-two__bottom">
          <div className="container">
            <div className="site-footer-two__bottom-inner">
              <p className="site-footer-two__bottom-text">
                © {organizationName} {new Date().getFullYear()} | All Rights Reserved
              </p>
              <ul className="list-unstyled site-footer-two__bottom-menu">
                <li>
                  <Link href="/contact">Terms & Conditions</Link>
                </li>
                <li>
                  <Link href="/contact">Privacy Policy</Link>
                </li>
                <li>
                  <Link href="/contact">Contact Us</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
      {/* Site Footer End */}
    </>
  );
}
