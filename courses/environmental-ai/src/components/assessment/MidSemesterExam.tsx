import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const MID_SEMESTER_QUESTIONS: QuizQuestion[] = [
  {
    id: 'eai-mid-1',
    question: 'What is the key difference between prediction and explanation in Environmental AI?',
    options: [
      'Prediction estimates unseen/future outcomes; explanation identifies underlying physical causes and relationships',
      'Prediction requires no data; explanation requires deep learning',
      'They are identical concepts',
      'Explanation only works on rainfall',
    ],
    correctIndex: 0,
    explanation: 'Prediction optimizes forecast accuracy, whereas explanation seeks causal/physical understanding.',
  },
  {
    id: 'eai-mid-2',
    question: 'Why must rainfall be summed over a month while temperature is averaged?',
    options: [
      'Rainfall is a cumulative flux (mm/day); temperature is an intensive state variable (°C)',
      'Temperature cannot be added in Python',
      'Rainfall is always an integer',
      'Climate only uses rainfall',
    ],
    correctIndex: 0,
    explanation: 'Extensive cumulative flows sum over intervals, whereas intensive states average.',
  },
  {
    id: 'eai-mid-3',
    question: 'A model gets 0.2 NTU error on training data and 19.5 NTU error on held-out test data. What is happening?',
    options: ['Underfitting', 'Overfitting', 'Feature scaling', 'Cloud masking'],
    correctIndex: 1,
    explanation: 'Memorizing training noise while failing on held-out observations is overfitting.',
  },
  {
    id: 'eai-mid-4',
    question: 'Which sensor QA issue occurs when biofouling slowly shifts turbidity readings upward over weeks?',
    options: ['Calibration drift', 'Data provenance', 'Class imbalance', 'Overfitting'],
    correctIndex: 0,
    explanation: 'Biofouling and aging cause systematic calibration drift unless sensors are recalibrated.',
  },
  {
    id: 'eai-mid-5',
    question: 'To avoid data leakage when normalizing environmental features, where should min and max be fitted?',
    options: [
      'Across the entire combined dataset',
      'Strictly on the training split only',
      'On the test split only',
      'On future timestamps',
    ],
    correctIndex: 1,
    explanation: 'Fitting scalers on the full dataset leaks test distribution information into training.',
  },
  {
    id: 'eai-mid-6',
    question: 'Under 98% normal / 2% contamination class imbalance, which metrics are most informative?',
    options: [
      'Accuracy alone',
      'Precision, recall, F1, and the confusion matrix',
      'Training loss only',
      'Dataset file size',
    ],
    correctIndex: 1,
    explanation: 'Precision, recall, and confusion matrices expose performance on rare contamination events.',
  },
  {
    id: 'eai-mid-7',
    question: 'Why must features be scaled before k-means clustering on pH (0–14) and conductivity (0–4000 µS/cm)?',
    options: [
      'Unscaled conductivity dominates Euclidean distance calculations',
      'k-means rejects decimal values',
      'pH cannot be clustered',
      'Scaling removes missing values',
    ],
    correctIndex: 0,
    explanation: 'Euclidean distance is dominated by large-magnitude features unless standardized or min-max scaled.',
  },
  {
    id: 'eai-mid-8',
    question: 'What does an unsupervised z-score anomaly flag on a river sensor prove?',
    options: [
      'Confirmed illegal dumping',
      'An unusual reading requiring sensor/field inspection—not confirmed pollution on its own',
      'Zero false alarms',
      'Guaranteed hardware failure',
    ],
    correctIndex: 1,
    explanation: 'Statistical anomalies guide inspection; field verification is required to confirm pollution.',
  },
];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-6">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ClipboardCheck className="w-4 h-4" />
          Week 7 Mid-Course Exam · 6% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Environmental AI Mid-Course Examination (Weeks 1–7)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers environmental systems, sustainability baselines, ML foundations, IoT sensor QA,
          leakage-free preprocessing, supervised metrics, clustering, and anomaly detection. Best score:{' '}
          <strong>
            {state.midSemesterBestScore !== null ? `${state.midSemesterBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        title="Mid-Course Examination — 8 Questions"
        questions={MID_SEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore ?? 0}
        onComplete={recordMidSemesterScore}
      />
    </div>
  );
};
