import React, { useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import {
  Heart, House, UsersRound, BriefcaseBusiness, Wallet, Compass,
  RotateCcw, Download, CheckCircle2
} from "lucide-react";

const pillars = [
  { name: "Health", Icon: Heart },
  { name: "Home Life", Icon: House },
  { name: "Relationships", Icon: UsersRound },
  { name: "Career", Icon: BriefcaseBusiness },
  { name: "Finances", Icon: Wallet },
  { name: "Personal Life", Icon: Compass },
];

const getColour = (rating) => {
  if (rating <= 3) return "#B87333";
  if (rating <= 7) return "#1F5A92";
  return "#357B58";
};

function App() {
  const [ratings, setRatings] = useState({});
  const [activePillar, setActivePillar] = useState("Health");
  const reportRef = useRef(null);
  const allRated = pillars.every(({ name }) => Number.isInteger(ratings[name]));
  const completedCount = Object.keys(ratings).length;

  const assessmentDate = useMemo(
    () => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "long", day: "numeric" }).format(new Date()),
    []
  );

  const updateRating = (name, value) => {
    setRatings((current) => ({ ...current, [name]: Number(value) }));
  };

  const resetAssessment = () => {
    setRatings({});
    setActivePillar("Health");
  };

  const downloadPDF = async () => {
    if (!allRated || !reportRef.current) return;
    const canvas = await html2canvas(reportRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
    });
    const image = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 12;
    const imageWidth = pageWidth - margin * 2;
    const imageHeight = (canvas.height * imageWidth) / canvas.width;
    const fittedHeight = Math.min(imageHeight, pageHeight - margin * 2);
    pdf.addImage(image, "PNG", margin, margin, imageWidth, fittedHeight);
    pdf.save("ReHealth-ReBuild-Assessment.pdf");
  };

  return (
    <main className="page-shell">
      <header className="intro">
        <p className="eyebrow">REHEALTH DADS</p>
        <h1>The ReHealth ReBuild Assessment</h1>
        <p className="lead">Understand where you are and discover what deserves your attention.</p>
        <p className="intro-copy">
          With so many areas of your life competing for your attention, it can be difficult to know where to focus.
          The ReHealth ReBuild Assessment gives you an opportunity to step back and reflect on how satisfied you feel
          across the six pillars of your life.
        </p>
      </header>

      <section className="content-section" aria-labelledby="how-heading">
        <div className="section-heading">
          <span className="section-kicker">YOUR PERSONAL CHECK-IN</span>
          <h2 id="how-heading">How the Assessment Works</h2>
          <p>
            Select each pillar and rate your current level of satisfaction on a scale of 1 to 10, with 1 being not
            at all satisfied and 10 being completely satisfied.
          </p>
          <p>There are no right or wrong answers. Your ratings should reflect how you feel about each area of your life right now.</p>
        </div>

        <div className="assessment-panel">
          <div className="assessment-topline">
            <div>
              <span className="panel-label">YOUR SIX PILLARS</span>
              <h3>Where would you place yourself today?</h3>
            </div>
            <span className="progress-count">{completedCount} / 6 rated</span>
          </div>

          <div className="pillar-grid">
            {pillars.map(({ name, Icon }) => {
              const rating = ratings[name];
              const selected = activePillar === name;
              const colour = rating ? getColour(rating) : "#d9d9d5";
              return (
                <button
                  className={`pillar-card ${selected ? "is-active" : ""} ${rating ? "is-rated" : ""}`}
                  key={name}
                  type="button"
                  onClick={() => setActivePillar(name)}
                  aria-pressed={selected}
                  aria-label={`${name}${rating ? `, rated ${rating} out of 10` : ", not rated"}`}
                >
                  <div className="pillar-fill" style={{ height: `${rating ? rating * 10 : 0}%`, backgroundColor: colour }} />
                  <div className="pillar-content">
                    <Icon className="pillar-icon" strokeWidth={1.8} aria-hidden="true" />
                    <span className="pillar-name">{name}</span>
                    <strong className={`pillar-rating ${rating ? "has-rating" : ""}`}>
                      {rating ?? "—"}
                    </strong>
                    <span className="pillar-caption">{rating ? "out of 10" : "Select to rate"}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rating-control" aria-live="polite">
            <div className="rating-control-copy">
              <span className="panel-label">ADJUST YOUR RATING</span>
              <h3>{activePillar}</h3>
              <p>1 = Not at all satisfied <span aria-hidden="true">·</span> 10 = Completely satisfied</p>
            </div>
            <div className="slider-area">
              <div className="slider-value" style={{ color: ratings[activePillar] ? getColour(ratings[activePillar]) : "#26364a" }}>
                {ratings[activePillar] ?? "—"}<small>/10</small>
              </div>
              <input
                aria-label={`Rating for ${activePillar}`}
                type="range"
                min="1"
                max="10"
                step="1"
                value={ratings[activePillar] ?? 5}
                onChange={(event) => updateRating(activePillar, event.target.value)}
                style={{ "--range-colour": ratings[activePillar] ? getColour(ratings[activePillar]) : "#1F5A92" }}
              />
              <div className="range-labels"><span>1</span><span>5</span><span>10</span></div>
            </div>
          </div>

          <div className="assessment-actions">
            <button className="button button-secondary" type="button" onClick={resetAssessment}>
              <RotateCcw size={17} /> Reset Assessment
            </button>
            <button className="button button-primary" type="button" onClick={downloadPDF} disabled={!allRated}>
              <Download size={17} /> Download Assessment
            </button>
          </div>
          {!allRated && <p className="download-note">Rate all six pillars to enable your PDF download.</p>}
          {allRated && <p className="download-note ready"><CheckCircle2 size={15} /> Your assessment is ready to download.</p>}
        </div>
      </section>

      <section className="content-section results-section">
        <div className="section-heading">
          <span className="section-kicker">REFLECT AND REFOCUS</span>
          <h2>What Your Results Mean</h2>
          <p>
            Your assessment provides a snapshot of how satisfied you currently feel across the six pillars of your life.
          </p>
          <p>
            You don't need to improve every pillar, and the area with the lowest rating isn't necessarily where you need
            to start. Consider which area matters most to you right now and where a small change could make a meaningful difference.
          </p>
          <p>Download your assessment and revisit it periodically to reflect on your progress and how your priorities may have changed.</p>
        </div>
        <p className="closing-line">You don't need to rebuild everything at once. One small win at a time.</p>
      </section>

      <section className="final-cta">
        <div>
          <span className="section-kicker">TAKE THE NEXT STEP</span>
          <h2>Not Sure Where to Start?</h2>
          <p>Together, we can explore your results and identify what matters most to you right now.</p>
        </div>
        {/* Replace the placeholder URL with Robert's approved booking link before launch. */}
        <a className="button button-cta" href="#" onClick={(event) => event.preventDefault()}>
          Book a Win Streak Strategy Call
        </a>
      </section>

      <div className="pdf-report" ref={reportRef} aria-hidden="true">
        <img className="pdf-logo" src="/rehealth-dads-logo.png" alt="" />
        <h1>ReHealth ReBuild Assessment</h1>
        <p className="pdf-date">Assessment date: {assessmentDate}</p>
        <p className="pdf-description">Your personal snapshot across the six pillars of life.</p>
        <div className="pdf-results">
          {pillars.map(({ name, Icon }) => {
            const rating = ratings[name];
            const colour = getColour(rating);
            return (
              <div className="pdf-result" key={name}>
                <div className="pdf-result-heading"><Icon size={21} color="#1F5A92" /><strong>{name}</strong><b style={{ color: colour }}>{rating}/10</b></div>
                <div className="pdf-track"><div className="pdf-track-fill" style={{ width: `${rating * 10}%`, backgroundColor: colour }} /></div>
              </div>
            );
          })}
        </div>
        <p className="pdf-footer">You don't need to rebuild everything at once. One small win at a time.</p>
      </div>
    </main>
  );
}

export default App;