import React from 'react';
import { Award } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'eai-fin-1',
    question: 'Why should an immutable copy of raw environmental CSV files always be preserved?',
    options: ['To guarantee data provenance and full reproducibility of cleaning steps', 'Because Python cannot read modified files', 'To increase RAM speed', 'To hide missing values'],
    correctIndex: 0,
    explanation: 'Immutable raw data enables auditing every preprocessing step and reproducing results.',
  },
  {
    id: 'eai-fin-2',
    question: 'A station records a heavy rainstorm today and calculates its average August rainfall over 30 years. Which observation describes climate?',
    options: ['The 30-year August rainfall average', 'The duration of today’s rainstorm', 'The wind speed during the rainstorm', 'The total rain that fell today'],
    correctIndex: 0,
    explanation: 'The 30-year average describes a long-term pattern. Today’s conditions describe weather.',
  },
  {
    id: 'eai-fin-3',
    question: 'What is the purpose of comparing a regression model against a training-mean baseline on held-out data?',
    options: ['To verify the learned model delivers real predictive skill over trivial guessing', 'To eliminate the test set', 'To increase overfitting', 'To skip feature scaling'],
    correctIndex: 0,
    explanation: 'A model that cannot beat a naive baseline on held-out data has no practical utility.',
  },
  {
    id: 'eai-fin-4',
    question: 'Why does random train/test splitting bias geospatial environmental models?',
    options: ['Spatial autocorrelation puts near-identical neighboring observations into both train and test', 'It deletes latitude values', 'It turns rasters into vectors', 'It removes CRS metadata'],
    correctIndex: 0,
    explanation: 'Site-based or spatial-block splits are required for honest spatial generalization.',
  },
  {
    id: 'eai-fin-5',
    question: 'Given NIR = 0.8 and Red = 0.2 on a cloud-free pixel, what is its NDVI?',
    options: ['-0.60', '0.20', '+0.60', '+1.00'],
    correctIndex: 2,
    explanation: 'NDVI = (0.8 - 0.2) / (0.8 + 0.2) = 0.6 / 1.0 = +0.60 (healthy vegetation).',
  },
  {
    id: 'eai-fin-6',
    question: 'Why is Synthetic Aperture Radar (SAR) especially valuable in humid coastal regions?',
    options: ['SAR penetrates cloud cover and operates day and night', 'SAR requires bright sunlight', 'SAR directly measures pH', 'SAR never has look-alikes'],
    correctIndex: 0,
    explanation: 'Microwave radar passes through tropical clouds that block optical satellites.',
  },
  {
    id: 'eai-fin-7',
    question: 'How must time-series flood-prediction models be split for honest validation?',
    options: ['Randomly shuffled 50/50', 'Strictly chronologically (train on earlier dates, test on later dates)', 'Sorted by rainfall magnitude', 'Grouped by odd/even days'],
    correctIndex: 1,
    explanation: 'Chronological splits mirror real forecasting and prevent future leakage.',
  },
  {
    id: 'eai-fin-8',
    question: 'What is a "look-alike" in SAR satellite oil-spill detection?',
    options: ['A duplicate file name', 'Calm wind patches or algal blooms that appear dark like oil slicks and cause false alarms', 'A missing timestamp', 'A negative NDVI value'],
    correctIndex: 1,
    explanation: 'Natural wave-dampening phenomena mimic oil slicks, requiring field confirmation.',
  },
  {
    id: 'eai-fin-9',
    question: 'Why must biodiversity and land-cover models report per-class accuracy?',
    options: ['Overall accuracy can hide poor recall on rare, ecologically critical habitats like mangroves', 'Overall accuracy is always 100%', 'Decision trees lack overall accuracy', 'Per-class metrics require no ground truth'],
    correctIndex: 0,
    explanation: 'Rare ecosystems carry small weight in overall accuracy and must be audited individually.',
  },
  {
    id: 'eai-fin-10',
    question: 'In Green AI, if Model A reaches 86% accuracy at 0.4 Wh and Model B reaches 87.5% at 45 Wh, what should you consider?',
    options: ['Whether a 1.5% gain justifies >100x higher energy and carbon cost', 'Always pick the heaviest model', 'Ignore accuracy completely', 'Delete the test set'],
    correctIndex: 0,
    explanation: 'Green AI balances marginal predictive gain against energy, carbon, and deployability.',
  },
  {
    id: 'eai-fin-11',
    question: 'Which disclaimer must accompany an undergraduate flood-prediction Model Card?',
    options: ['Certified operational warning system', 'Teaching prototype only—not an operational emergency warning system', 'Zero uncertainty guaranteed', 'Field validation unnecessary'],
    correctIndex: 1,
    explanation: 'Clear operational boundaries prevent misuse of classroom prototypes in life-safety settings.',
  },
  {
    id: 'eai-fin-12',
    question: 'Under the unified course grading rubric, what is the assessment breakdown?',
    options: ['12% Labs, 6% Mid-Course Exam, 12% Capstone, 70% Final Exam', '20% Labs, 10% Mid, 20% Capstone, 50% Final', '50% Labs, 50% Final', '30% Labs, 70% Final'],
    correctIndex: 0,
    explanation: 'All courses share the unified 12% Labs, 6% Mid-Course Exam, 12% Capstone, and 70% Final Exam split.',
  },
];

export const FinalMockExam: React.FC = () => {
  const { state, recordFinalExamScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/70 dark:bg-purple-950/30 p-6">
        <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 text-xs font-bold uppercase tracking-wider mb-1">
          <Award className="w-4 h-4" />
          Comprehensive Final Examination Prep · 70% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Environmental Artificial Intelligence — Final Mock Exam
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers all 14 weeks: environmental systems, baselines, IoT sensors, leakage-free
          preprocessing, supervised &amp; anomaly models, GIS, remote sensing/NDVI, flood forecasting,
          pollution/oil-spill detection, biodiversity, and Responsible/Green AI. Best score:{' '}
          <strong>
            {state.finalExamBestScore !== null ? `${state.finalExamBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        title="Comprehensive Final Mock Exam — 12 Questions"
        questions={FINAL_EXAM_QUESTIONS}
        bestScore={state.finalExamBestScore ?? 0}
        onComplete={recordFinalExamScore}
      />
    </div>
  );
};
