export default function Brand() {
    const brands = [
        "/assets/images/brand/brand-2-1.png",
        "/assets/images/brand/brand-2-2.png", 
        "/assets/images/brand/brand-2-3.png",
        "/assets/images/brand/brand-2-4.png",
        "/assets/images/brand/brand-2-5.png"
    ]

    return (
        <>
  {/*Brand One Start*/}
  <section className="brand-two">
    <div className="container">
      <div className="row">
        {brands.map((brand, index) => (
          <div key={index} className="col-xl-2 col-lg-2 col-md-4 col-sm-6">
            <div className="brand-two__single">
              <img src={brand} alt={`Brand ${index + 1}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
  {/*Brand One End*/}
</>
    )
}
