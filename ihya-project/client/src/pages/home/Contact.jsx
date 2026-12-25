import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sendMessage } from '../../services/api.js';

const STARTERS = {
  university: 'Hi, I am from a university and would like to know more about putting IHYA bins on our campus.',
  brand: 'Hi, I am from a brand and would like to know more about sponsoring IHYA bins and rewards.',
  partner: 'Hi, I am a collector or recycler and would like to work with IHYA.',
};

const LINKS = [
  {
    title: 'IHYA',
    links: [
      ['#problem', 'The problem'],
      ['#how', 'How it works'],
      ['#impact', 'Impact'],
    ],
  },
  {
    title: 'Students',
    links: [
      ['/signin?mode=signup', 'Start earning'],
      ['#rewards', 'Rewards'],
      ['#faq', 'FAQ'],
    ],
  },
  {
    title: 'Partners',
    links: [
      ['#partners', 'Put a bin on campus'],
      ['#contact', 'Contact'],
      ['/signin', 'Sign in'],
    ],
  },
];

const EMPTY = { name: '', email: '', message: '' };

export default function Contact({ topic }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle, sending, sent, error
  const [notice, setNotice] = useState('');

  // A partner button fills in a first line, if the message is still empty.
  useEffect(() => {
    if (topic && STARTERS[topic]) {
      setForm((f) => (f.message ? f : { ...f, message: STARTERS[topic] }));
      setStatus('idle');
    }
  }, [topic]);

  const change = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  async function submit(e) {
    e.preventDefault();
    setStatus('sending');
    setNotice('');
    try {
      await sendMessage(form);
      setStatus('sent');
      setNotice(
        `Thanks, ${form.name.trim()}. Your message is saved in this demo. It is not sent to anyone, so no one will reply.`,
      );
      setForm(EMPTY);
      setErrors({});
    } catch (err) {
      setStatus('error');
      setErrors(err.fields || {});
      setNotice(err.fields ? err.message : 'Something went wrong. Please try again.');
    }
  }

  const field = (key, label, props = {}, Tag = 'input') => (
    <div>
      <label htmlFor={`c-${key}`}>{label}</label>
      <Tag
        id={`c-${key}`}
        className={`in${errors[key] ? ' in-error' : ''}`}
        value={form[key]}
        onChange={change(key)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `c-${key}-err` : undefined}
        {...props}
      />
      {errors[key] && (
        <p className="field-error" id={`c-${key}-err`}>
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <>
      <section id="contact" className="contact dark">
        <div className="w contact-body">
          <div className="contact-copy">
            <h2 data-lines="">
              Got an empty bottle <em>or a question?</em>
            </h2>
            <p>Tell us what you need. This demo saves your message.</p>
          </div>
          <form className="contact-form" onSubmit={submit} noValidate>
            {field('name', 'Name', { type: 'text', autoComplete: 'name' })}
            {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
            {field('message', 'Message', { rows: 4 }, 'textarea')}
            <button className="btn btn-pink" type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <div aria-live="polite">
              {notice && <p className={`form-notice ${status === 'sent' ? 'is-ok' : 'is-bad'}`}>{notice}</p>}
            </div>
          </form>
        </div>
      </section>
      <footer className="footer">
        <div className="w footer-grid">
          <p className="wordmark">
            IHYA <span lang="ur">احیا</span>
          </p>
          {LINKS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3>{group.title}</h3>
              {group.links.map(([href, label]) =>
                href.startsWith('#') ? (
                  <a key={label} href={href}>
                    {label}
                  </a>
                ) : (
                  <Link key={label} to={href}>
                    {label}
                  </Link>
                ),
              )}
            </nav>
          ))}
        </div>
        <p className="w footer-note">A student marketing project from Karachi. Demo data, not a real service.</p>
      </footer>
    </>
  );
}
