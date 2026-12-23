import { Link } from 'react-router-dom';

export default function Contact() {
  return (
    <section className="page narrow">
      <h1>Shopping help</h1>
      <div className="panel faq">
        <details><summary>Where can I see sizes?</summary><p>Open a product to see its available sizes. Baby sizes are listed in months and kids’ sizes in years.</p></details>
        <details><summary>How do I change my bag?</summary><p>Use the plus and minus buttons beside each size. Reducing a quantity to zero removes that item.</p></details>
        <details><summary>Where are my demo orders?</summary><p><Link className="text-link" to="/orders">View orders placed in this browser.</Link></p></details>
      </div>
    </section>
  );
}
