export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="section-head">
        <p className="eyebrow">About</p>
        <h2 id="about-title">Why faces?</h2>
      </div>
      <div className="about-grid">
        <article className="card">
          <h3>The idea</h3>
          <p>
            In 1973 the statistician Herman Chernoff proposed drawing each data point as a face, with each variable
            controlling one feature. Humans are extremely good at noticing small differences between faces, so
            unusual data points stand out at a glance.
          </p>
        </article>
        <article className="card">
          <h3>The catch</h3>
          <p>
            Features are not equally visible. A change in the mouth reads as louder than the same change in the nose,
            and faces carry emotion: a "frown" can make a cheap day look sad. Which column you map to which feature
            changes the story, which is why the explorer lets you remap them.
          </p>
        </article>
        <article className="card">
          <h3>Your data stays here</h3>
          <p>
            CSV files are read in your browser and never uploaded. There is no server, no tracking and no third-party
            requests.
          </p>
        </article>
      </div>
    </section>
  )
}
