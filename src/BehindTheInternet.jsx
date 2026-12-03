import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Flag, Globe, Laptop, Radio, RotateCcw, Server } from 'lucide-react';

const host = 'fest.example';
const pages = [
  { path: '/schedule', status: '200 OK', result: 'The browser displays the campus fest schedule.' },
  { path: '/schedules', status: '404 Not Found', result: 'The browser displays the site’s page-not-found message.' },
];
const phases = ['Trace the requests', 'Explain the 404'];
const diagnoses = [
  { id: 'dns', label: 'DNS could not find the site’s IP address.', feedback: 'Check the DNS row for both URLs. The hostname resolved to the same address each time.' },
  { id: 'offline', label: 'The browser could not reach the server.', feedback: 'Look at where the 404 came from. The server received the request and sent a response.' },
  { id: 'path', label: 'The server could not find a page at the requested path.', feedback: 'Exactly. The hostname worked for both requests. Changing the path changed what the server looked for.' },
];

function requestSteps(page) {
  return [
    { title: 'Look up the hostname', icon: Globe, detail: `DNS resolves ${host} to 192.0.2.10, the site’s IP address in this simulation.` },
    { title: 'Send the request', icon: Radio, detail: `The browser sends GET ${page.path} over HTTPS to the site’s server.` },
    { title: 'Read the response', icon: Server, detail: `The server replies with ${page.status} and sends HTML with its response.` },
    { title: 'Show the result', icon: Laptop, detail: page.result },
  ];
}

export default function BehindTheInternet({ onBoard, onComplete }) {
  const [selectedPath, setSelectedPath] = useState(pages[0].path);
  const [revealed, setRevealed] = useState({});
  const [stage, setStage] = useState(0);
  const [answer, setAnswer] = useState('');
  const heading = useRef(null);
  const page = pages.find(candidate => candidate.path === selectedPath);
  const steps = requestSteps(page);
  const count = revealed[selectedPath] ?? 0;
  const allTraced = pages.every(candidate => revealed[candidate.path] === steps.length);
  const feedback = diagnoses.find(diagnosis => diagnosis.id === answer)?.feedback;

  useEffect(() => {
    heading.current?.focus();
  }, [stage]);

  function replay() {
    setSelectedPath(pages[0].path);
    setRevealed({});
    setStage(0);
    setAnswer('');
  }

  if (stage === phases.length) {
    return <section className="shell done">
      <div className="completion-mark"><Flag size={36} aria-hidden="true"/></div>
      <h1 ref={heading} tabIndex={-1}>Day 4 flag unlocked</h1>
      <p className="lead">You followed a request from DNS to the browser and used the server’s response to explain a broken link.</p>
      <div className="done-actions web-done-actions">
        <button className="primary" onClick={onBoard}>Back to mission board</button>
        <button className="secondary" onClick={replay}><RotateCcw size={17} aria-hidden="true"/> Replay Day 4</button>
      </div>
    </section>;
  }

  return <section className="shell mission">
    <div className="mission-top">
      <button className="back" onClick={onBoard}><ArrowLeft size={16} aria-hidden="true"/> Mission board</button>
      <span className="mission-label">DAY 04 <span> / </span> BEHIND THE INTERNET</span>
    </div>
    <div className="stepper web-stepper" aria-label="Mission progress">
      {phases.map((phase, index) => <div className={'step ' + (index === stage ? 'current' : index < stage ? 'past' : '')}
        key={phase} aria-current={index === stage ? 'step' : undefined}>
        <span>{index < stage ? <Check size={12} aria-hidden="true"/> : index + 1}</span><small>{phase}</small>
      </div>)}
    </div>
    <div className="stage-heading">
      <h2 ref={heading} tabIndex={-1}>{stage === 0 ? 'Two links. One missing page.' : 'Where did the request go wrong?'}</h2>
      <p>{stage === 0
        ? 'The campus fest shared two links to its schedule. Step through both requests in this simulator to find out why only one opens the schedule.'
        : 'Both links use the same hostname. Compare the paths and the responses before you make your call.'}</p>
    </div>
    {stage === 0 ? <div className="two-col">
      <div className="panel web-panel">
        <fieldset className="search-question web-options">
          <legend>Choose a link to trace</legend>
          {pages.map(candidate => <label className={'service web-address ' + (candidate.path === selectedPath ? 'picked' : '')} key={candidate.path}>
            <input type="radio" name="fest-url" checked={candidate.path === selectedPath} onChange={() => setSelectedPath(candidate.path)}/>
            <code>https://{host}{candidate.path}</code>
            {revealed[candidate.path] === steps.length && <span className="web-traced"><Check size={15} aria-hidden="true"/> Traced</span>}
          </label>)}
        </fieldset>
        <button className="primary full" disabled={count === steps.length} onClick={() => setRevealed(previous => ({
          ...previous, [selectedPath]: Math.min((previous[selectedPath] ?? 0) + 1, steps.length),
        }))}>{count === steps.length ? 'Trace complete' : count === 0 ? 'Start this trace' : 'Next step'} <ArrowRight size={17} aria-hidden="true"/></button>
        {allTraced && <button className="secondary full" onClick={() => setStage(1)}>Compare responses <ArrowRight size={17} aria-hidden="true"/></button>}
      </div>
      <div className="panel web-panel">
        <h3>Request trace</h3>
        <ol className="web-trace" aria-label={`Request trace for ${selectedPath}`}>
          {steps.map(({ title, icon: Icon, detail }, index) => <li key={title} className={index < count ? 'revealed' : ''}>
            <span className="web-trace-icon"><Icon size={18} aria-hidden="true"/></span>
            <div><strong>{title}</strong>{index < count && <p>{detail}</p>}</div>
          </li>)}
        </ol>
        <span className="web-announcement" role="status">{count > 0 ? steps[count - 1].detail : 'Ready to trace ' + selectedPath}</span>
      </div>
    </div> : <div className="two-col">
      <div className="panel web-panel">
        <h3>What the server sent</h3>
        {pages.map(candidate => <div className="stat-line" key={candidate.path}><code>{candidate.path}</code><b>{candidate.status}</b></div>)}
      </div>
      <div className="panel web-panel">
        <fieldset className="search-question web-options">
          <legend>What does the 404 tell you?</legend>
          {diagnoses.map(({ id, label }) => <label key={id}>
            <input type="radio" name="diagnosis" checked={answer === id} onChange={() => setAnswer(id)}/>
            {label}
          </label>)}
        </fieldset>
        <p className={feedback ? 'feedback' : undefined} role="status">{feedback}</p>
        <button className="primary full" disabled={answer !== 'path'} onClick={() => {
          onComplete();
          setStage(phases.length);
        }}>Complete Day 4 <Flag size={17} aria-hidden="true"/></button>
      </div>
    </div>}
  </section>;
}
