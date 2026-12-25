const QUESTIONS = [
  {
    q: 'When do I get my points?',
    a: 'They show as pending when you drop a bottle, and are confirmed when the recycler accepts the bag.',
  },
  { q: 'Which bottles count?', a: 'Empty PET plastic bottles, like the ones used for water and soft drinks.' },
  { q: 'What if a bag is rejected?', a: 'The pending points for that bag are cancelled, and you can see the reason.' },
  {
    q: 'Do I need a phone?',
    a: 'Yes. You scan the QR code on the bin and see your points on your phone. Any phone with a camera and a browser works. There is no app to install.',
  },
  {
    q: 'Who makes the new material?',
    a: 'Recycling factories do, not IHYA. We collect the bottles and pass them to a recycler, who turns them into things like polyester fibre.',
  },
  { q: 'Is this a real service?', a: 'Not yet. IHYA is a student project, and the numbers here are demo data.' },
];

export default function Faq() {
  return (
    <section id="faq" className="sec sec-tight">
      <div className="w">
        <div className="faq">
          <h2 data-lines="">Good questions</h2>
          {QUESTIONS.map((item, i) => (
            <details key={item.q} name="faq" open={i === 0}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
