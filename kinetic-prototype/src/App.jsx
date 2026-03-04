import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const totalReferrals = 100;
  const revenuePerReferral = 900;

  const [view, setView] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [networkRate, setNetworkRate] = useState(22);
  const [animatedRevenue, setAnimatedRevenue] = useState(0);
  const [previousRevenue, setPreviousRevenue] = useState(0);
  const [feed, setFeed] = useState([]);
  const [showOverlay, setShowOverlay] = useState(false);

  /* Network Participation Growth */
  useEffect(() => {
    if (isEnrolled && networkRate < 82) {
      const interval = setInterval(() => {
        setNetworkRate((p) => p + 1);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isEnrolled, networkRate]);

  const enrolledWeight = 1 + networkRate / 100;
  const nonEnrolledWeight = 1 - networkRate / 120;
  const clinicWeight = isEnrolled ? enrolledWeight : nonEnrolledWeight;

  const clinicReferrals = Math.round(
    (clinicWeight / (enrolledWeight + nonEnrolledWeight)) * totalReferrals
  );

  const competitorReferrals = totalReferrals - clinicReferrals;
  const clinicRevenue = clinicReferrals * revenuePerReferral;

  /* Revenue Animation */
  useEffect(() => {
    setPreviousRevenue(animatedRevenue);

    let start = animatedRevenue;
    const duration = 800;
    const increment = (clinicRevenue - start) / (duration / 16);

    const animate = () => {
      start += increment;
      if (
        (increment > 0 && start < clinicRevenue) ||
        (increment < 0 && start > clinicRevenue)
      ) {
        setAnimatedRevenue(Math.floor(start));
        requestAnimationFrame(animate);
      } else {
        setAnimatedRevenue(clinicRevenue);
      }
    };

    animate();
  }, [clinicRevenue]);

  /* Live Feed */
  useEffect(() => {
    const interval = setInterval(() => {
      const newItem = `Referral routed to ${
        isEnrolled ? "Your Clinic" : "Competitor"
      }`;
      setFeed((prev) => [newItem, ...prev.slice(0, 4)]);
    }, 2500);
    return () => clearInterval(interval);
  }, [isEnrolled]);

  /* Radial Graph Style */
  const radialStyle = {
    background: `conic-gradient(#2d6cff ${networkRate * 3.6}deg, #1f1f24 0deg)`
  };

  /* Multi Clinic Simulation */
  const clinics = [
    { name: "Your Clinic", value: clinicReferrals },
    { name: "Clinic B", value: 28 },
    { name: "Clinic C", value: 22 }
  ];

  return (
    <div className={`dashboard ${collapsed ? "collapsed" : ""}`}>
      {showOverlay && (
        <div className="overlay">
          Optimizing Referral Network...
        </div>
      )}

      <aside className="sidebar">
        <h2>Kinetic</h2>
        <ul>
          {["dashboard", "referrals", "analytics", "revenue", "compare"].map(
            (item) => (
              <li
                key={item}
                className={view === item ? "active" : ""}
                onClick={() => setView(item)}
              >
                <span style={{ textTransform: "capitalize" }}>{item}</span>
              </li>
            )
          )}
        </ul>
      </aside>

      <div className="main">
        <header className="header">
          <h1 style={{ textTransform: "capitalize" }}>{view}</h1>
          <div
            className="toggle"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? "Expand" : "Collapse"}
          </div>
        </header>

        <div className="content view">
          {view === "dashboard" && (
            <>
              <div className="card">
                <h3>Revenue Impact</h3>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div className="metric">
                    ${animatedRevenue.toLocaleString()}
                  </div>
                  {clinicRevenue > previousRevenue && (
                    <div className="metric-up">↑ Growth</div>
                  )}
                  {clinicRevenue < previousRevenue && (
                    <div
                      className="metric-up"
                      style={{ color: "#ff4d4d" }}
                    >
                      ↓ Decline
                    </div>
                  )}
                </div>

                <button
                  className="button"
                  onClick={() => {
                    setShowOverlay(true);
                    setTimeout(() => {
                      setIsEnrolled(!isEnrolled);
                      setShowOverlay(false);
                    }, 1200);
                  }}
                >
                  {isEnrolled ? "Opt Out" : "Join Network"}
                </button>
              </div>

              <div className="card">
                <h3>Network Participation</h3>
                <div className="radial-wrapper">
                  <div className="radial-chart" style={radialStyle}>
                    <div className="radial-inner">
                      {networkRate}%
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {view === "referrals" && (
            <div className="card">
              <h3>Live Referral Feed</h3>
              {feed.map((item, index) => (
                <div key={index} className="feed-item">
                  {item}
                </div>
              ))}
            </div>
          )}

          {view === "analytics" && (
            <div className="card">
              <h3>Referral Distribution</h3>
              <div>Your Clinic</div>
              <div
                className="chart-bar"
                style={{ width: `${clinicReferrals}%` }}
              />
              <div>Competitors</div>
              <div
                className="chart-bar"
                style={{
                  width: `${competitorReferrals}%`,
                  background:
                    "linear-gradient(90deg,#444,#666)"
                }}
              />
            </div>
          )}

          {view === "revenue" && (
            <div className="card">
              <h3>Annual Projection</h3>
              <div>
                ${(clinicRevenue * 12).toLocaleString()}
              </div>
            </div>
          )}

          {view === "compare" && (
            <div className="card">
              <h3>Multi-Clinic Comparison</h3>
              {clinics.map((c, i) => (
                <div key={i}>
                  <div className="compare-row">
                    <span>{c.name}</span>
                    <span>{c.value} referrals</span>
                  </div>
                  <div className="compare-bar">
                    <div
                      className="compare-fill"
                      style={{
                        width: `${c.value}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}