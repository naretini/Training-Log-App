import React, { useState } from 'react';
import appLogo from './assets/app-logo.svg';

const disciplines = ['Gym', 'Sport'];
const gymFocuses = ['Strength', 'Metcon'];
const sportFocuses = ['Aerobic Base (Z2)', 'Threshold (Z3-4)', 'VO2max', 'Anaerobic'];
const sportFocusGuide = [
  {
    key: 'Aerobic Base (Z2)',
    title: 'Aerobic Base Sessions (Endurance / Zone 2)',
    goal: 'Build aerobic engine and efficiency.',
    characteristics: ['Low intensity (60-75% HRmax)', 'Long duration (40-120+ min)', 'Sustainable pace'],
    examples: ['Continuous paddling 60 min', '3 x 20 min steady', 'Long paddle sessions'],
    adaptation: ['Mitochondrial development', 'Fat utilization', 'Recovery improvement']
  },
  {
    key: 'Threshold (Z3-4)',
    title: 'Threshold Sessions (Lactate Threshold / Zone 3-4)',
    goal: 'Improve sustainable race pace capacity.',
    characteristics: ['Moderate-high intensity', 'Controlled discomfort', 'Sustainable for several minutes'],
    examples: ['5 x 1000 m @ 80-85%', '6 x 5 min threshold', '4 x 1500 m steady hard'],
    criticalFor: '500 m and 1000 m performance'
  },
  {
    key: 'VO2max',
    title: 'VO2max Sessions (Maximum Aerobic Power)',
    goal: 'Increase maximum oxygen uptake and engine ceiling.',
    characteristics: ['High intensity', 'Hard but repeatable', 'Severe breathing stress'],
    examples: ['6 x 3 min hard', '8 x 500 m hard', '10 x 1 min hard'],
    criticalFor: '500 m and 1000 m'
  },
  {
    key: 'Anaerobic',
    title: 'Anaerobic Capacity Sessions (Lactate Tolerance)',
    goal: 'Improve ability to sustain high lactate levels.',
    characteristics: ['Very high intensity', 'Severe fatigue', 'Short intervals'],
    examples: ['10 x 200 m max effort', '6 x 300 m hard', '12 x 30 sec max'],
    criticalFor: '200 m and race finish ability'
  }
];
const gymExerciseOptions = [
  'Front Squat',
  'OHS',
  'Strict Press',
  'Push Press',
  'Push Jerk',
  'Deadlift',
  'RDL',
  'SDLHP',
  'Back Squat',
  'Bench Press',
  'Pull-Up',
  'Clean & Jerk',
  'Snatch',
  'Thruster'
];
const accessoryFormats = ['For Time', 'AMRAP', 'EMOM'];
const repOptions = Array.from({ length: 20 }, (_, i) => String(i + 1));

const todayIso = () => new Date().toISOString().split('T')[0];

const emptyMainExercise = () => ({
  name: '',
  sets: '',
  reps: '',
  load: '',
  notes: ''
});

const emptyStation = () => ({
  name: '',
  reps: '',
  weight: ''
});

const emptyAccessoryBlock = () => ({
  format: accessoryFormats[0],
  totalTime: '',
  duration: '',
  everyMin: '',
  stations: [emptyStation()]
});

const createInitialForm = () => ({
  date: todayIso(),
  discipline: disciplines[0],
  focus: [gymFocuses[0]],
  mainWork: [emptyMainExercise()],
  accessoryWork: [],
  metconBlocks: [],
  sessionDescription: '',
  durationMin: '',
  generalRpe: 5,
  fatigue: 3,
  sleepQuality: 3,
  motivation: 3,
  notes: ''
});

const hasExerciseData = (exercise) =>
  Boolean(exercise.name || exercise.sets || exercise.reps || exercise.load || exercise.notes);

const hasStationData = (station) => Boolean(station.name || station.reps || station.weight);

const hasAccessoryData = (item) =>
  Boolean(item.totalTime || item.duration || item.everyMin || (item.stations || []).some(hasStationData));

const renderExercisesMarkdown = (items) => {
  const rows = items.filter(hasExerciseData);
  if (!rows.length) {
    return '- None';
  }

  return rows
    .map(
      (exercise) =>
        `- ${exercise.name || 'Unnamed exercise'} | Sets: ${exercise.sets || '-'} | Reps: ${
          exercise.reps || '-'
        } | Load: ${exercise.load || '-'}${exercise.notes ? ` | Notes: ${exercise.notes}` : ''}`
    )
    .join('\n');
};

const renderAccessoryMarkdown = (items) => {
  const rows = items.filter(hasAccessoryData);
  if (!rows.length) {
    return '- None';
  }

  return rows
    .map((item, index) => {
      const format = item.format || accessoryFormats[0];
      const timing =
        format === 'EMOM'
          ? `Duration: ${item.duration || '-'} | Every(min): ${item.everyMin || '-'}`
          : `Total Time: ${item.totalTime || '-'}`;

      const stationRows = (item.stations || []).filter(hasStationData);
      const stationText = stationRows.length
        ? stationRows
            .map(
              (station, stationIndex) =>
                `  - Station ${stationIndex + 1}: ${station.name || 'Unnamed'} | Reps: ${
                  station.reps || '-'
                } | Weight: ${station.weight || '-'}`
            )
            .join('\n')
        : '  - Stations: None';

      return `- Block ${index + 1} (${format}) | ${timing}\n${stationText}`;
    })
    .join('\n');
};

const buildMarkdownLog = (log) => {
  const isGym = log.discipline === 'Gym';
  return [
    '# Training Session Log',
    `- Date: ${log.date || '-'}`,
    `- Discipline: ${log.discipline || '-'}`,
    `- Session Focus: ${log.focus.length ? log.focus.join(', ') : 'None'}`,
    '',
    ...(isGym
      ? [
          '## Main Work',
          renderExercisesMarkdown(log.mainWork),
          '',
          '## Accessory / Secondary',
          renderExercisesMarkdown(log.accessoryWork),
          '',
          '## Metcon',
          renderAccessoryMarkdown(log.metconBlocks || []),
          ''
        ]
      : ['## Session Description', log.sessionDescription || 'None', '']),
    `- Duration (min): ${log.durationMin || '-'}`,
    `- General RPE (1-10): ${log.generalRpe}`,
    '',
    '## Post-Session',
    `- Fatigue (1-5): ${log.fatigue}`,
    `- Sleep quality (1-5): ${log.sleepQuality}`,
    `- Motivation (1-5): ${log.motivation}`,
    '',
    '## Notes',
    log.notes || 'None'
  ].join('\n');
};

const fallbackCopyText = (text) => {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.top = '0';
  textArea.style.left = '0';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  textArea.setSelectionRange(0, text.length);

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }

  document.body.removeChild(textArea);
  return copied;
};

function ExerciseList({ label, items, onAdd, onChange, onRemove, discipline, mode = 'main' }) {
  const isGym = discipline === 'Gym';
  const isAccessoryMode = mode === 'accessory';
  const datalistId = `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-gym-exercises`;
  const repsListId = `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-reps`;

  return (
    <section className="field-group">
      <div className="group-header">
        <h3>{label}</h3>
        <button type="button" className="btn-secondary" onClick={onAdd}>
          {isAccessoryMode ? '+ Add block' : 'Add Exercise'}
        </button>
      </div>

      <div className="exercise-list">
        {items.map((exercise, index) => {
          const stations = exercise.stations || [emptyStation()];
          const selectedFormat = exercise.format || accessoryFormats[0];

          return (
            <div key={index} className="exercise-card">
              <div className="exercise-title-row">
                <strong>{isAccessoryMode ? `Block ${index + 1}` : `Exercise ${index + 1}`}</strong>
                {items.length > 0 && (
                  <button
                    type="button"
                    className="btn-icon-delete"
                    onClick={() => onRemove(index)}
                    aria-label={`Remove ${label} ${index + 1}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm1 7h2v8h-2v-8Zm4 0h2v8h-2v-8ZM7 10h2v8H7v-8Z" />
                    </svg>
                  </button>
                )}
              </div>

              {isAccessoryMode ? (
                <>
                  <label>
                    Metcon format
                    <select
                      value={selectedFormat}
                      onChange={(e) => onChange(index, 'format', e.target.value)}
                    >
                      {accessoryFormats.map((formatOption) => (
                        <option key={formatOption} value={formatOption}>
                          {formatOption}
                        </option>
                      ))}
                    </select>
                  </label>

                  {selectedFormat === 'EMOM' ? (
                    <div className="sets-reps-row">
                      <label>
                        Duration (min)
                        <input
                          type="number"
                          inputMode="numeric"
                          min="1"
                          value={exercise.duration || ''}
                          onChange={(e) => onChange(index, 'duration', e.target.value)}
                        />
                      </label>

                      <label>
                        Every(min)OnTheMinute
                        <input
                          type="number"
                          inputMode="numeric"
                          min="1"
                          value={exercise.everyMin || ''}
                          onChange={(e) => onChange(index, 'everyMin', e.target.value)}
                        />
                      </label>
                    </div>
                  ) : (
                    <label>
                      Total Time
                      <input
                        type="text"
                        value={exercise.totalTime || ''}
                        onChange={(e) => onChange(index, 'totalTime', e.target.value)}
                        placeholder="e.g. 18:30"
                      />
                    </label>
                  )}

                  <div className="group-header station-header">
                    <h4>Stations</h4>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onChange(index, 'stations', [...stations, emptyStation()])}
                    >
                      + Add station
                    </button>
                  </div>

                  <div className="exercise-list">
                    {stations.map((station, stationIndex) => (
                      <div key={stationIndex} className="exercise-card station-card">
                        <div className="exercise-title-row">
                          <strong>Station {stationIndex + 1}</strong>
                          {stations.length > 1 && (
                            <button
                              type="button"
                              className="btn-icon-delete"
                              onClick={() => {
                                const nextStations = stations.filter((_, i) => i !== stationIndex);
                                onChange(index, 'stations', nextStations.length ? nextStations : [emptyStation()]);
                              }}
                              aria-label={`Remove station ${stationIndex + 1}`}
                            >
                              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                <path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm1 7h2v8h-2v-8Zm4 0h2v8h-2v-8ZM7 10h2v8H7v-8Z" />
                              </svg>
                            </button>
                          )}
                        </div>

                        <label>
                          Exercise name
                          <input
                            type="text"
                            value={station.name || ''}
                            onChange={(e) => {
                              const nextStations = [...stations];
                              nextStations[stationIndex] = {
                                ...nextStations[stationIndex],
                                name: e.target.value
                              };
                              onChange(index, 'stations', nextStations);
                            }}
                            placeholder="e.g. Thruster"
                            list={isGym ? datalistId : undefined}
                          />
                        </label>

                        <div className="station-grid">
                          <label>
                            Reps
                            <input
                              type="number"
                              inputMode="numeric"
                              min="1"
                              max="20"
                              step="1"
                              list={repsListId}
                              value={station.reps || ''}
                              onChange={(e) => {
                                const nextStations = [...stations];
                                nextStations[stationIndex] = {
                                  ...nextStations[stationIndex],
                                  reps: e.target.value
                                };
                                onChange(index, 'stations', nextStations);
                              }}
                            />
                          </label>

                          <label>
                            Weight
                            <input
                              type="text"
                              value={station.weight || ''}
                              onChange={(e) => {
                                const nextStations = [...stations];
                                nextStations[stationIndex] = {
                                  ...nextStations[stationIndex],
                                  weight: e.target.value
                                };
                                onChange(index, 'stations', nextStations);
                              }}
                              placeholder="kg"
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <label>
                    Name
                    <input
                      type="text"
                      value={exercise.name}
                      onChange={(e) => onChange(index, 'name', e.target.value)}
                      placeholder={isGym ? 'e.g. Deadlift (or type your own)' : 'Enter exercise name'}
                      list={isGym ? datalistId : undefined}
                    />
                  </label>

                  <div className="sets-reps-row">
                    <label>
                      Sets
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max="50"
                        step="1"
                        value={exercise.sets}
                        onChange={(e) => onChange(index, 'sets', e.target.value)}
                      />
                    </label>

                    <label>
                      Reps
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max="50"
                        step="1"
                        value={exercise.reps}
                        onChange={(e) => onChange(index, 'reps', e.target.value)}
                      />
                    </label>
                  </div>

                  <label>
                    Load
                    <input
                      type="text"
                      value={exercise.load}
                      onChange={(e) => onChange(index, 'load', e.target.value)}
                      placeholder="kg"
                    />
                  </label>

                  <label>
                    Notes
                    <input
                      type="text"
                      value={exercise.notes}
                      onChange={(e) => onChange(index, 'notes', e.target.value)}
                      placeholder="Optional"
                    />
                  </label>
                </>
              )}
            </div>
          );
        })}
      </div>

      {isGym && (
        <datalist id={datalistId}>
          {gymExerciseOptions.map((exerciseOption) => (
            <option key={exerciseOption} value={exerciseOption} />
          ))}
        </datalist>
      )}

      <datalist id={repsListId}>
        {repOptions.map((repOption) => (
          <option key={repOption} value={repOption} />
        ))}
      </datalist>
    </section>
  );
}

function RadioRow({ title, name, options, value, onChange, headerAction = null, rowClass = '' }) {
  return (
    <section className={`field-group ${rowClass}`}>
      <div className="row-head">
        <h3>{title}</h3>
        {headerAction}
      </div>
      <div className="chip-row">
        {options.map((option) => (
          <label key={option} className="chip-option">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={(e) => onChange(e.target.value)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </section>
  );
}

function MultiSelectRow({ title, options, values, onToggle, headerAction = null }) {
  return (
    <section className="field-group">
      <div className="row-head">
        <h3>{title}</h3>
        {headerAction}
      </div>
      <div className="chip-row">
        {options.map((option) => (
          <label key={option} className="chip-option">
            <input
              type="checkbox"
              checked={values.includes(option)}
              onChange={() => onToggle(option)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </section>
  );
}

function RangeField({ label, min, max, value, onChange, heading = 'span' }) {
  const clampedRange = Math.max(1, max - min);
  const progress = ((value - min) / clampedRange) * 100;
  const LabelTag = heading;

  return (
    <label className="range-field">
      <LabelTag>{label}</LabelTag>
      <div className="range-control">
        <input
          type="range"
          min={min}
          max={max}
          step="1"
          value={value}
          style={{
            background: `linear-gradient(to right, var(--slider-fill) 0%, var(--slider-fill) ${progress}%, var(--slider-track) ${progress}%, var(--slider-track) 100%)`
          }}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <output>{value}</output>
      </div>
    </label>
  );
}

export default function App() {
  const [form, setForm] = useState(createInitialForm);
  const [view, setView] = useState('form');
  const [savedLog, setSavedLog] = useState(null);
  const [copyLabel, setCopyLabel] = useState('Copy');
  const [openSportInfo, setOpenSportInfo] = useState({});
  const [isSportGuideOpen, setIsSportGuideOpen] = useState(false);

  const updateExercise = (key, index, field, value) => {
    setForm((prev) => {
      const nextExercises = [...prev[key]];
      nextExercises[index] = { ...nextExercises[index], [field]: value };
      return { ...prev, [key]: nextExercises };
    });
  };

  const addExercise = (key) => {
    setForm((prev) => ({
      ...prev,
      [key]: [...prev[key], key === 'metconBlocks' ? emptyAccessoryBlock() : emptyMainExercise()]
    }));
  };

  const removeExercise = (key, index) => {
    setForm((prev) => {
      const nextExercises = prev[key].filter((_, i) => i !== index);
      const shouldKeepOneRow = key === 'mainWork';
      return {
        ...prev,
        [key]: shouldKeepOneRow && nextExercises.length === 0 ? [emptyMainExercise()] : nextExercises
      };
    });
  };

  const toggleFocus = (option) => {
    setForm((prev) => ({
      ...prev,
      focus: prev.focus.includes(option)
        ? prev.focus.filter((item) => item !== option)
        : [...prev.focus, option]
    }));
  };

  const setSingleFocus = (option) => {
    setForm((prev) => ({ ...prev, focus: [option] }));
  };

  const handleDisciplineChange = (discipline) => {
    setForm((prev) => ({
      ...prev,
      discipline,
      focus: discipline === 'Gym' ? [gymFocuses[0]] : [sportFocuses[0]]
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    const snapshot = JSON.parse(JSON.stringify(form));
    setSavedLog(snapshot);
    setView('preview');
    setCopyLabel('Copy');
  };

  const handleBack = () => {
    setView('form');
  };

  const handleReset = () => {
    setForm(createInitialForm());
    setSavedLog(null);
    setView('form');
    setCopyLabel('Copy');
  };

  const handleCopy = async () => {
    if (!savedLog) return;
    const markdown = buildMarkdownLog(savedLog);

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(markdown);
        setCopyLabel('Copied');
        return;
      }

      const copied = fallbackCopyText(markdown);
      setCopyLabel(copied ? 'Copied' : 'Copy failed');
    } catch {
      const copied = fallbackCopyText(markdown);
      setCopyLabel(copied ? 'Copied' : 'Copy failed');
    }
  };

  if (view === 'preview' && savedLog) {
    const isGymPreview = savedLog.discipline === 'Gym';
    return (
      <main className="app-shell">
        <section className="training-form preview-panel">
          <header className="form-header">
            <div className="brand-row">
              <img src={appLogo} alt="Training Log" className="app-logo" />
              <div>
                <h1>Session Markdown</h1>
                <p>Review and copy your training log.</p>
              </div>
            </div>
          </header>

          <pre className="markdown-preview">{buildMarkdownLog(savedLog)}</pre>

          <div className={`preview-actions ${isGymPreview ? 'preview-gym' : 'preview-sport'}`}>
            <button type="button" className="btn-secondary" onClick={handleBack}>
              Back
            </button>
            <button type="button" className="btn-primary" onClick={handleCopy}>
              {copyLabel}
            </button>
            <button type="button" className="btn-reset" onClick={handleReset}>
              Reset
            </button>
          </div>
        </section>
      </main>
    );
  }

  const isGymDiscipline = form.discipline === 'Gym';
  const isSportDiscipline = form.discipline === 'Sport';
  const enduranceFocusOptions = sportFocuses;
  const modePanelClass = isGymDiscipline ? 'mode-gym' : 'mode-sport';

  return (
    <main className="app-shell">
      <form className="training-form" onSubmit={submit}>
        <header className="form-header">
          <div className="brand-row">
            <img src={appLogo} alt="Training Log" className="app-logo" />
            <div>
              <h1>Training Session Log</h1>
              <p>Quick entry for your daily training.</p>
            </div>
          </div>
        </header>

        <section className="field-group">
          <label>
            Date
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
              required
            />
          </label>

          <label>
            Total session duration (min)
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={form.durationMin}
              onChange={(e) => setForm((prev) => ({ ...prev, durationMin: e.target.value }))}
              required
            />
          </label>
        </section>

        <RadioRow
          title="Discipline"
          name="discipline"
          options={disciplines}
          value={form.discipline}
          onChange={handleDisciplineChange}
          rowClass="discipline-row"
        />

        <div className={`mode-panel ${modePanelClass}`}>
          {isGymDiscipline ? (
            <MultiSelectRow
              title="Session Focus"
              options={gymFocuses}
              values={form.focus}
              onToggle={toggleFocus}
            />
        ) : (
          <RadioRow
            title="Session Focus"
            name="endurance-focus"
            options={enduranceFocusOptions}
            value={form.focus[0] || ''}
            onChange={setSingleFocus}
            headerAction={
              <button
                type="button"
                className="guide-toggle"
                onClick={() => setIsSportGuideOpen((prev) => !prev)}
              >
                {isSportGuideOpen ? 'Hide Guide' : 'Show Guide'}
              </button>
            }
          />
        )}

        {isSportDiscipline && (
          <section className="field-group">
              {isSportGuideOpen && (
                <div className="focus-guide-list">
                  {sportFocusGuide.map((item) => (
                    <article key={item.key} className="focus-guide-card">
                      <div className="focus-guide-head">
                        <strong>{item.title}</strong>
                        <button
                          type="button"
                          className="info-toggle"
                          onClick={() =>
                            setOpenSportInfo((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key]
                            }))
                          }
                          aria-label={`Toggle explanation for ${item.title}`}
                        >
                          ?
                        </button>
                      </div>

                      {openSportInfo[item.key] && (
                        <div className="focus-guide-body">
                          <p>
                            <strong>Goal:</strong> {item.goal}
                          </p>
                          <p>
                            <strong>Characteristics:</strong> {item.characteristics.join(' | ')}
                          </p>
                          <p>
                            <strong>Examples:</strong> {item.examples.join(' | ')}
                          </p>
                          {item.adaptation && (
                            <p>
                              <strong>Physiological adaptation:</strong> {item.adaptation.join(' | ')}
                            </p>
                          )}
                          {item.criticalFor && (
                            <p>
                              <strong>Critical for:</strong> {item.criticalFor}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {isGymDiscipline ? (
            <>
              <ExerciseList
                label="Main Work"
                items={form.mainWork}
                discipline={form.discipline}
                mode="main"
                onAdd={() => addExercise('mainWork')}
                onChange={(index, field, value) => updateExercise('mainWork', index, field, value)}
                onRemove={(index) => removeExercise('mainWork', index)}
              />

              <ExerciseList
                label="Accessory / Secondary"
                items={form.accessoryWork}
                discipline={form.discipline}
                mode="main"
                onAdd={() => addExercise('accessoryWork')}
                onChange={(index, field, value) => updateExercise('accessoryWork', index, field, value)}
                onRemove={(index) => removeExercise('accessoryWork', index)}
              />

              <ExerciseList
                label="Metcon"
                items={form.metconBlocks}
                discipline={form.discipline}
                mode="accessory"
                onAdd={() => addExercise('metconBlocks')}
                onChange={(index, field, value) => updateExercise('metconBlocks', index, field, value)}
                onRemove={(index) => removeExercise('metconBlocks', index)}
              />
            </>
          ) : (
            <section className="field-group">
              <label>
                Session description
                <textarea
                  rows="4"
                  value={form.sessionDescription}
                  onChange={(e) => setForm((prev) => ({ ...prev, sessionDescription: e.target.value }))}
                  placeholder="Describe intervals, steady work, split targets, pace, etc."
                  required
                />
              </label>
            </section>
          )}

          <section className="field-group">
          <RangeField
            label="General RPE (1-10)"
            min={1}
            max={10}
            value={form.generalRpe}
            heading="h2"
            onChange={(generalRpe) => setForm((prev) => ({ ...prev, generalRpe }))}
          />
          </section>

          <section className="field-group">
            <h2>Post-Session</h2>
            <RangeField
              label="Fatigue (1-5)"
              min={1}
              max={5}
              value={form.fatigue}
              onChange={(fatigue) => setForm((prev) => ({ ...prev, fatigue }))}
            />

            <RangeField
              label="Sleep quality (1-5)"
              min={1}
              max={5}
              value={form.sleepQuality}
              onChange={(sleepQuality) => setForm((prev) => ({ ...prev, sleepQuality }))}
            />

            <RangeField
              label="Motivation (1-5)"
              min={1}
              max={5}
              value={form.motivation}
              onChange={(motivation) => setForm((prev) => ({ ...prev, motivation }))}
            />
          </section>

          <section className="field-group">
            <h2>Notes</h2>
            <textarea
              rows="4"
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Any extra context from the session"
              aria-label="Notes"
            />
          </section>

        </div>

        <button type="submit" className="btn-primary">
          Save Session
        </button>
      </form>
    </main>
  );
}
