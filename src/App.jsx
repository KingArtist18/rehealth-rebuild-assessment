import React, { useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import {
  RotateCcw, Download, CheckCircle2
} from "lucide-react";

const pillars = [
  "Health", "Home Life", "Relationships", "Career", "Finances", "Personal Life",
].map((name) => ({ name, icon: `/${encodeURIComponent(name)}%20Icon.png` }));

// Confirm this is the correct booking page before launch.
const BOOKING_URL = "https://calendar.app.google/Prtrgbvwg7ScD4Cz7";
const SITE_URL = "https://rehealthdads.com/";

const reflectionQuestions = [
  "Which pillar deserves my attention right now?",
  "Why is this area important to me?",
  "What is one small win I can work towards?",
];

// The supplied icons are white with uneven padding: recolour them blue and trim for the PDF
const tintIcon = (src) => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let left = canvas.width, top = canvas.height, right = 0, bottom = 0;
    for (let y = 0; y < canvas.height; y += 1) {
      for (let x = 0; x < canvas.width; x += 1) {
        if (data[(y * canvas.width + x) * 4 + 3] > 23) {
          left = Math.min(left, x); right = Math.max(right, x);
          top = Math.min(top, y); bottom = Math.max(bottom, y);
        }
      }
    }
    context.globalCompositeOperation = "source-in";
    context.fillStyle = "#1F5A92";
    context.fillRect(0, 0, canvas.width, canvas.height);
    const size = Math.max(right - left, bottom - top) + 1;
    const icon = document.createElement("canvas");
    icon.width = 96;
    icon.height = 96;
    const scale = 96 / size;
    const width = (right - left + 1) * scale;
    const height = (bottom - top + 1) * scale;
    icon.getContext("2d").drawImage(canvas, left, top, right - left + 1, bottom - top + 1, (96 - width) / 2, (96 - height) / 2, width, height);
    resolve(icon.toDataURL("image/png"));
  };
  image.onerror = reject;
  image.src = src;
});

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
    try {
      const report = reportRef.current;
      await Promise.all([...report.querySelectorAll("img[data-icon]")].map(async (img) => {
        img.src = await tintIcon(img.dataset.icon);
        await img.decode();
      }));
      await document.fonts.ready;
      const canvas = await html2canvas(report, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      // The report has the same shape as A4, so it fills exactly one page
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, pageWidth, pageHeight, undefined, "FAST");
      // The page is an image, so lay clickable areas over the button and web addresses
      const bounds = report.getBoundingClientRect();
      const mm = pageWidth / bounds.width;
      report.querySelectorAll("[data-link]").forEach((element) => {
        const box = element.getBoundingClientRect();
        pdf.link((box.left - bounds.left) * mm, (box.top - bounds.top) * mm, box.width * mm, box.height * mm, { url: element.dataset.link });
      });
      pdf.save("ReHealth-ReBuild-Assessment.pdf");
    } catch (error) {
      console.error("PDF generation failed", error);
      window.alert("Sorry, we couldn't create your PDF. Please try again.");
    }
  };

  return (
    <main className="page">
      <header className="band band-white">
      <div className="band-inner intro">
        <h1>The ReHealth ReBuild Assessment</h1>
        <p className="lead">Understand where you are and discover what deserves your attention.</p>
        <p className="intro-copy">
          With so many areas of your life competing for your attention, it can be difficult to know where to focus.
          The ReHealth ReBuild Assessment gives you an opportunity to step back and reflect on how satisfied you feel
          across the six pillars of your life.
        </p>
      </div>
      </header>

      <section className="band band-warm" aria-labelledby="how-heading">
      <div className="band-inner">
        <div className="section-heading">
          <h2 id="how-heading">How the Assessment Works</h2>
          <p>
            Select each pillar and rate how close you are to where you want to be on a scale of 1 to 10, with 1 being
            far from where you want to be and 10 being exactly where you want to be.
          </p>
          <p>There are no right or wrong answers. Your ratings should reflect how you feel about each area of your life right now.</p>
        </div>

        <div className="assessment-panel">
          <div className="assessment-topline">
            <span className={`progress-count ${allRated ? "is-complete" : ""}`}>{completedCount} / 6 rated</span>
          </div>

          <div className={`pillar-grid ${allRated ? "all-rated" : ""}`}>
            {pillars.map(({ name }) => {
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
                  {/* The white copy is clipped to the fill, so text and icon stay legible at every level */}
                  {["base", "on-fill"].map((layer) => (
                    <div
                      className={`pillar-content pillar-content-${layer}`}
                      key={layer}
                      aria-hidden="true"
                      style={layer === "on-fill" ? { clipPath: `inset(${100 - (rating ?? 0) * 10}% 0 0 0)` } : undefined}
                    >
                      <span className="pillar-icon" style={{ "--icon": `url("/${encodeURIComponent(name)}%20Icon.png")` }} />
                      <span className="pillar-name">{name}</span>
                      <strong key={rating ?? "none"} className={`pillar-rating ${rating ? "has-rating" : ""}`}>
                        {rating ?? "—"}
                      </strong>
                      <span className="pillar-caption">{rating ? "out of 10" : "Select to rate"}</span>
                    </div>
                  ))}
                </button>
              );
            })}
          </div>

          <div className="rating-control" aria-live="polite">
            <div className="rating-control-copy">
              <h3>{activePillar}</h3>
              <p>1: Far from where I want to be<br />10: Exactly where I want to be</p>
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
                className={ratings[activePillar] ? "" : "is-unrated"}
                onChange={(event) => updateRating(activePillar, event.target.value)}
                onClick={(event) => { if (!ratings[activePillar]) updateRating(activePillar, event.currentTarget.value); }}
                style={{ "--range-colour": ratings[activePillar] ? getColour(ratings[activePillar]) : "#1F5A92", "--pct": ratings[activePillar] ? `${((ratings[activePillar] - 1) / 9) * 100}%` : "0%" }}
              />
              <div className="range-labels"><span>1</span><span>5</span><span>10</span></div>
              {!ratings[activePillar] && <p className="slider-hint">Select a number on the slider to rate {activePillar}.</p>}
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
      </div>
      </section>

      <section className="band band-white">
      <div className="band-inner">
        <div className="section-heading">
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
      </div>
      </section>

      <section className="band band-cta final-cta">
        <div className="band-inner">
          <h2>Not Sure Where to Start?</h2>
          <p>Together, we can explore your results and identify what matters most to you right now.</p>
        <a className="button button-cta" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
          Book a Win Streak Strategy Call
        </a>
        </div>
      </section>

      <div className="pdf-report" ref={reportRef} aria-hidden="true">
        <h1>ReHealth ReBuild Assessment Results</h1>
        <p className="pdf-date">Assessment date: {assessmentDate}</p>

        <div className="pdf-results">
          {pillars.map(({ name, icon }) => {
            const rating = ratings[name];
            const colour = getColour(rating);
            return (
              <div className="pdf-result" key={name}>
                <div className="pdf-result-heading"><img data-icon={icon} alt="" /><strong>{name}</strong><b style={{ color: colour }}>{rating}/10</b></div>
                <div className="pdf-track"><div className="pdf-track-fill" style={{ width: `${rating * 10}%`, backgroundColor: colour }} /></div>
              </div>
            );
          })}
        </div>
        <div className="pdf-scale"><span>1: Far from where I want to be</span><span>10: Exactly where I want to be</span></div>

        <div className="pdf-reflection">
          <h2>Personal Reflection</h2>
          {reflectionQuestions.map((question) => (
            <div className="pdf-question" key={question}>
              <p>{question}</p>
              <div className="pdf-line" />
              <div className="pdf-line" />
            </div>
          ))}
        </div>

        <p className="pdf-closing">You don't need to rebuild everything at once. One small win at a time.</p>

        <div className="pdf-cta">
          <h2>Not Sure Where to Start?</h2>
          <p>Together, we can explore your results and identify what matters most to you right now.</p>
          <span className="pdf-button" data-link={BOOKING_URL}>Book a Win Streak Strategy Call</span>
          <span className="pdf-url" data-link={BOOKING_URL}>{BOOKING_URL}</span>
        </div>

        <div className="pdf-brand">
          <img src="/Vertical_Logo_with_Black_Tagline.png" alt="" />
          <span data-link={SITE_URL}>rehealthdads.com</span>
        </div>
      </div>
    </main>
  );
}

export default App;