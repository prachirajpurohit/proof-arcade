import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Flag, RotateCcw } from 'lucide-react';

const price = 3;
const rules = {
  payment: { title: 'Check payment', detail: 'Show “Add more credits” if the customer is short.' },
  dispense: { title: 'Dispense a duck', detail: 'Release one duck and charge three credits.' },
  stock: { title: 'Check stock', detail: 'Show “Sold out” if the machine is empty.' },
};
const startingOrder = ['payment', 'dispense', 'stock'];
const cases = [
  { id: 'exact', title: 'Exact payment', stock: 2, credits: 3, expected: 'dispense' },
  { id: 'change', title: 'Extra credits', stock: 1, credits: 5, expected: 'dispense' },
  { id: 'short', title: 'Too few credits', stock: 2, credits: 2, expected: 'payment' },
  { id: 'empty', title: 'Empty machine', stock: 0, credits: 3, expected: 'stock' },
  { id: 'both', title: 'Empty and short on credits', stock: 0, credits: 1, expected: 'stock' },
];

function runMachine(order, { stock, credits }) {
  const matches = { stock: stock === 0, payment: credits < price, dispense: true };
  const action = order.find(rule => matches[rule]);

  if (action === 'stock') return { action, message: 'Sold out.', stock, credits };
  if (action === 'payment') return { action, message: 'Add more credits.', stock, credits };
  if (stock === 0) return { action, message: 'The dispenser tried to release a duck from an empty bin.', stock, credits };
  return { action, message: 'One duck dispensed.', stock: stock - 1, credits: credits - price };
}

export default function RidiculousMachine({ onBoard, onComplete }) {
  const [order, setOrder] = useState(startingOrder);
  const [stage, setStage] = useState(0);
  const [results, setResults] = useState({});
  const heading = useRef(null);
  const passed = cases.filter(test => results[test.id]?.action === test.expected).length;

  useEffect(() => {
    heading.current?.focus();
  }, [stage]);

  function moveRule(index, direction) {
    const target = index + direction;
    const nextOrder = [...order];
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    setOrder(nextOrder);
    setResults({});
  }

  function replay() {
    setOrder(startingOrder);
    setResults({});
    setStage(0);
  }

  if (stage === 2) {
    return <section className="shell done">
      <div className="completion-mark"><Flag size={36} aria-hidden="true"/></div>
      <h1 ref={heading} tabIndex={-1}>Day 5 flag unlocked</h1>
      <p className="lead">Your duck machine passed all five tests. Checking stock first lets it show “Sold out” even when a customer is also short on credits.</p>
      <div className="done-actions web-done-actions">
        <button className="primary" onClick={onBoard}>Back to mission board</button>
        <button className="secondary" onClick={replay}><RotateCcw size={17} aria-hidden="true"/> Replay Day 5</button>
      </div>
    </section>;
  }

  return <section className="shell mission">
    <div className="mission-top">
      <button className="back" onClick={onBoard}><ArrowLeft size={16} aria-hidden="true"/> Mission board</button>
      <span className="mission-label">DAY 05 <span> / </span> BUILD SOMETHING RIDICULOUS</span>
    </div>
    <div className="stepper web-stepper" aria-label="Mission progress">
      {['Build the machine', 'Test the rules'].map((phase, index) => <div key={phase}
        className={'step ' + (index === stage ? 'current' : index < stage ? 'past' : '')}
        aria-current={index === stage ? 'step' : undefined}>
        <span>{index < stage ? <Check size={12} aria-hidden="true"/> : index + 1}</span><small>{phase}</small>
      </div>)}
    </div>
    <div className="stage-heading">
      <h2 ref={heading} tabIndex={-1}>{stage === 0 ? 'Build a rubber-duck vending machine' : 'Try five customers'}</h2>
      <p>{stage === 0
        ? 'The campus fest ordered a vending machine that sells rubber ducks for three credits each. Arrange its rules so every customer gets the right response.'
        : 'Each test starts with the stock and credits shown. Run the cases, then revise your rules if the machine behaves unexpectedly.'}</p>
    </div>
    {stage === 0 ? <div className="two-col">
      <div className="panel web-panel">
        <h3>What the machine should do</h3>
        <div className="outcome-group">
          <ul>
            <li>Show “Sold out” whenever the bin is empty, even if the customer is short on credits.</li>
            <li>Ask for more credits when ducks are available and the customer has fewer than {price} credits.</li>
            <li>Otherwise, release one duck and deduct {price} credits.</li>
          </ul>
        </div>
      </div>
      <div className="panel web-panel">
        <h3>Rule order</h3>
        <p>The machine works from top to bottom and stops at the first rule that applies.</p>
        <ol className="machine-rules">
          {order.map((id, index) => <li className="service" key={id}>
            <span className="machine-rule-number" aria-hidden="true">{index + 1}</span>
            <span className="service-name"><b>{rules[id].title}</b><small>{rules[id].detail}</small></span>
            <div className="machine-controls">
              <button className="secondary" aria-label={`Move ${rules[id].title.toLowerCase()} up`}
                aria-disabled={index === 0} onClick={() => index > 0 && moveRule(index, -1)}><ArrowUp size={16} aria-hidden="true"/></button>
              <button className="secondary" aria-label={`Move ${rules[id].title.toLowerCase()} down`}
                aria-disabled={index === order.length - 1} onClick={() => index < order.length - 1 && moveRule(index, 1)}><ArrowDown size={16} aria-hidden="true"/></button>
            </div>
          </li>)}
        </ol>
        <span className="web-announcement" role="status">{order.map(id => rules[id].title).join(', then ')}</span>
        <button className="primary full" onClick={() => setStage(1)}>Test this machine <ArrowRight size={17} aria-hidden="true"/></button>
      </div>
    </div> : <div className="two-col">
      <div className="panel web-panel">
        <h3>Current rule order</h3>
        <ol>{order.map(id => <li key={id}>{rules[id].title}</li>)}</ol>
        <button className="secondary full" onClick={() => setStage(0)}><ArrowLeft size={17} aria-hidden="true"/> Edit rule order</button>
      </div>
      <div className="panel web-panel">
        <h3>Test bench</h3>
        {cases.map(test => {
          const result = results[test.id];
          const success = result?.action === test.expected;
          return <article className="bug-case machine-case" key={test.id}>
            <div>
              <h4>{test.title}</h4>
              <p>Starting stock {test.stock} · Starting credits {test.credits}</p>
            </div>
            <button className="secondary" aria-label={`Run test for ${test.title.toLowerCase()}`} onClick={() => setResults(previous => ({
              ...previous, [test.id]: runMachine(order, test),
            }))}>Run test</button>
            <div className="machine-result" role="status">{result && <p className={success ? 'machine-pass' : 'machine-fail'}>
              <strong>{success ? 'Pass' : 'Revise'}</strong> · {result.message} Stock {result.stock} · Credits {result.credits}
            </p>}</div>
          </article>;
        })}
        <p role="status">{passed} of {cases.length} tests passed</p>
        <button className="primary full" disabled={passed !== cases.length} onClick={() => {
          onComplete();
          setStage(2);
        }}>Complete Day 5 <Flag size={17} aria-hidden="true"/></button>
      </div>
    </div>}
  </section>;
}
