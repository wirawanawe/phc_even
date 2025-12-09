'use client'
import Layout from "@/components/layout/Layout";
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { buildBackgroundStyle } from '@/lib/backgroundStyle'
export default function Home() {
  const { getSetting } = useSiteSettings()
  const contactBackground = getSetting('background_contact_section', '/assets/images/backgrounds/service-details-get-touch-bg.jpg')
  const ctaBackground = getSetting('background_cta_section', 'linear-gradient(90deg, #4A0AB4 0%, #B20D5D 100%)')
  const organizationAddress = getSetting('organization_address', 'Jl. Sudirman No. 123, Jakarta Pusat')
  const organizationEmail = getSetting('organization_email', 'info@eventflow.com')
  const organizationPhone = getSetting('organization_phone', '+62 21 1234 5678')
  const contactInfo = getSetting('contact_info', {})
  const socialContacts = []
  if (contactInfo?.whatsapp) socialContacts.push(contactInfo.whatsapp)
  if (contactInfo?.telegram) socialContacts.push(contactInfo.telegram)

  const contactEmails = [organizationEmail, contactInfo?.supportEmail].filter(Boolean)
  const phoneNumbers = [
    ...(organizationPhone ? organizationPhone.split(',').map(phone => phone.trim()) : []),
    ...(socialContacts || [])
  ].filter(Boolean)

  const infoCards = [
    {
      title: 'Location',
      icon: 'icon-pin',
      values: [organizationAddress],
      type: 'text'
    },
    {
      title: 'E-mail',
      icon: 'icon-paper-plan',
      values: contactEmails,
      type: 'email'
    },
    {
      title: 'Contact',
      icon: 'icon-call',
      values: phoneNumbers,
      type: 'phone'
    }
  ]

  const contactBackgroundStyle = buildBackgroundStyle(contactBackground)
  const ctaBackgroundStyle = buildBackgroundStyle(ctaBackground)
  return (
    <>
      <Layout headerStyle={4} footerStyle={1} breadcrumbTitle="CONTACT US">
        <div>
          {/*Contact One Start*/}
          <section className="contact-one" style={contactBackgroundStyle}>
            <div className="container">
              <div className="contact-one__inner">
                <h3 className="contact-one__title text-white">Write here below?</h3>
                <p className="contact-one__text">
                  For your car we will do everything advice, repairs and they
                  can maintenance. We are the some preferred choice
                </p>
                <form
                  className="contact-form-validated contact-one__form"
                  action="assets/inc/sendemail.php"
                  method="post"
                  noValidate
                >
                  <div className="row">
                    <div className="col-xl-6 col-lg-6">
                      <div className="contact-one__input-box">
                        <input
                          type="text"
                          name="name"
                          placeholder="Your Name"
                          required
                        />
                      </div>
                    </div>
                    <div className="col-xl-6 col-lg-6">
                      <div className="contact-one__input-box">
                        <input
                          type="email"
                          name="email"
                          placeholder="Your Email"
                          required
                        />
                      </div>
                    </div>
                    <div className="col-xl-6 col-lg-6">
                      <div className="contact-one__input-box">
                        <input
                          type="text"
                          name="phone"
                          placeholder="Phone Number"
                          required
                        />
                      </div>
                    </div>
                    <div className="col-xl-6 col-lg-6">
                      <div className="contact-one__input-box">
                        <div className="select-box">
                          <select className="selectmenu wide" defaultValue="Choose Option">
                            <option value="Choose Option">Choose Option</option>
                            <option value="Type Of Service 01">Type Of Service 01</option>
                            <option value="Type Of Service 02">Type Of Service 02</option>
                            <option value="Type Of Service 03">Type Of Service 03</option>
                            <option value="Type Of Service 04">Type Of Service 04</option>
                            <option value="Type Of Service 05">Type Of Service 05</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      <div className="contact-one__input-box text-message-box">
                        <textarea
                          name="message"
                          placeholder="Your Message"
                        ></textarea>
                      </div>
                      <div className="contact-one__btn-box">
                        <button
                          type="submit"
                          className="thm-btn contact-one__btn"
                        >
                          Submit Now<span className="icon-arrow-right"></span>
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
                <div className="result"></div>
              </div>
            </div>
          </section>
          {/*Contact One End*/}

          {/*Contact Two Start*/}
          <section className="contact-two">
            <div className="container">
              <div className="row">
                {infoCards.map((card) => (
                  <div className="col-xl-4 col-lg-4" key={card.title}>
                    <div className="contact-two__single">
                      <div className="contact-two__icon">
                        <span className={card.icon}></span>
                      </div>
                      <h3 className="contact-two__title">{card.title}</h3>
                      {card.values.length > 0 ? (
                        card.values.map((value) => (
                          <p className="contact-two__text text-black" key={value}>
                            {card.type === 'email' ? (
                              <a href={`mailto:${value}`}>{value}</a>
                            ) : card.type === 'phone' ? (
                              <a href={value.startsWith('http') ? value : `tel:${value}`}>{value}</a>
                            ) : (
                              value
                            )}
                          </p>
                        ))
                      ) : (
                        <p className="contact-two__text text-black">Coming Soon</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
          {/*Contact Two End*/}

          {/*CTA One Start*/}
          <section className="cta-one" style={ctaBackgroundStyle}>
            <div className="container">
              <div className="cta-one__inner">
                <h3 className="cta-one__title">
                  Get Latest Updates Subscribe <br /> to Our Newsletter
                </h3>
                <form
                  className="cta-one__form mc-form"
                  data-url="MC_FORM_URL"
                  noValidate
                >
                  <div className="cta-one__form-input-box">
                    <input
                      type="email"
                      placeholder="Enter your email"
                      name="EMAIL"
                    />
                    <button type="submit" className="cta-one__btn">
                      <span className="icon-paper-plan"></span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>
          {/*CTA One End*/}
        </div>
      </Layout>
    </>
  );
}
