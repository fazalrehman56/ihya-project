import CapButton from './CapButton.jsx';

// Partners have no logins in this version. Their buttons go to the contact form.
export default function Partners({ onTopic }) {
  const pick = (topic) => () => onTopic(topic);
  return (
    <section id="partners" className="partners">
      <div className="w">
        <h2 data-lines="">
          Put a bin <em>on your campus</em>
        </h2>
        <div className="partner-grid">
          <div>
            <h3>Universities</h3>
            <p>We set up the bins, arrange pickups and send you a monthly recycling report.</p>
            <a className="btn btn-solid" href="#contact" onClick={pick('university')}>
              Talk to us
            </a>
          </div>
          <div>
            <h3>Brands</h3>
            <p>Sponsor bins and rewards. See exactly how much your campaign collected.</p>
            <a className="btn btn-line" href="#contact" onClick={pick('brand')}>
              Sponsor a bin
            </a>
          </div>
          <div>
            <h3>Collectors and recyclers</h3>
            <p>Get planned pickups and cleaner PET.</p>
            <a className="btn btn-line" href="#contact" onClick={pick('partner')}>
              Work with us
            </a>
          </div>
        </div>
      </div>
      <div className="yard">
        <CapButton className="cap-yard" />
        <div className="frame" data-drift="">
          <img
            src="/home/yard.webp"
            width="2000"
            height="900"
            loading="lazy"
            alt="A row of green IHYA bins, with a bottle dropping into the middle one"
          />
        </div>
      </div>
    </section>
  );
}
