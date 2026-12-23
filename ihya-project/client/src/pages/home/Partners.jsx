// Partners have no logins in this version. Their buttons go to the contact form.
export default function Partners({ onTopic }) {
  const pick = (topic) => () => onTopic(topic);
  return (
    <section id="partners" className="sec">
      <div className="w stack-44">
        <h2>Put a bin on your campus</h2>
        <div className="partners">
          <div className="partner partner-uni">
            <div className="partner-title">Universities</div>
            <p className="lead">We set up the bins, arrange pickups and send you a monthly recycling report.</p>
            <a className="btn btn-lime" href="#contact" onClick={pick('university')}>
              Talk to us
            </a>
          </div>
          <div className="partner">
            <div className="partner-title">Brands</div>
            <p className="lead">Sponsor bins and rewards. See exactly how much your campaign collected.</p>
            <a className="btn btn-line" href="#contact" onClick={pick('brand')}>
              Sponsor a bin
            </a>
          </div>
        </div>
        <p className="lead">
          <b>Collectors and recyclers:</b> get planned pickups and cleaner PET.{' '}
          <a href="#contact" onClick={pick('partner')}>
            Work with us
          </a>
        </p>
      </div>
    </section>
  );
}
