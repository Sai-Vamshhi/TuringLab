import {
  AttendanceSession,
  CourseTrack,
  PortalState,
} from '../types';

export const ASSETS = {
  mayaAvatar: '/src/assets/images/avatar_maya_1798374154976.jpg',
  arjunAvatar: '/src/assets/images/instructor_arjun_1798374155882.jpg',
  lectureFrame: '/src/assets/images/lecture_live_frame_1798374155961.jpg',
} as const;

export const COURSE_TRACKS: CourseTrack[] = [
  {
    id: 'preprocessing',
    shortLabel: 'Data Preprocessing',
    trackKicker: 'AI Pipeline Track',
    title: 'Data Preprocessing for Machine Learning',
    dashboardTitle: 'Data Preprocessing',
    description:
      'Clean raw datasets, impute missing values, encode categorical features, and build reproducible Scikit-learn pipelines.',
    totalTopics: 8,
    completedTopics: 4,
    liveLecturesCount: 12,
    quizzesCount: 8,
    progressPercent: 45,
    quizAvg: 88,
    resumeTopicNumber: 2,
    dashboardSubtext: '4/8 Topics • Live class now',
    topics: [
      {
        id: 'prep-t1',
        courseId: 'preprocessing',
        number: 1,
        title: 'Understanding Dirty Data & Schema Validation',
        description:
          'Detecting duplicates, outliers, and inconsistent types in CSV datasets.',
        status: 'completed',
        lectureTitle: 'Live Lecture #1–2',
        lectureMeta: 'Attended • 52 min',
        lectureStatusLabel: 'Recorded session available',
        instructor: 'Dr. Arjun Rao',
        readingTitle: 'Reading Material',
        readingMinutes: 14,
        readingBody: [
          'Every machine learning pipeline begins with defensive data validation. Before fitting any estimator, inspect column dtypes, uniqueness constraints, and missing-value ratios to prevent silent corruption downstream.',
          'Schema checks using pandas assertions or Pydantic catch unexpected strings in numeric columns, malformed dates, and duplicate primary keys early in ingestion.',
        ],
        codeLanguage: 'python',
        codeSnippet: `import pandas as pd

df = pd.read_csv("students_raw.csv")
assert df["student_id"].is_unique, "Duplicate IDs found"
missing_pct = df.isna().mean().sort_values(ascending=False)
print(missing_pct[missing_pct > 0])`,
        quizTitle: 'Topic Quiz #1',
        quizScore: { correct: 9, total: 10 },
        quizQuestions: [
          {
            id: 'p1-q1',
            prompt: 'Which pandas method quickly reports the fraction of missing values per column?',
            options: ['df.isna().mean()', 'df.dropna().count()', 'df.info(nulls=True)', 'df.unique().sum()'],
            correctIndex: 0,
            explanation: 'df.isna() creates a boolean DataFrame and .mean() computes the proportion of True (missing) values in each column.',
          },
          {
            id: 'p1-q2',
            prompt: 'Why should duplicate primary keys be checked before joining two tables?',
            options: [
              'They slow down matplotlib plots',
              'They silently multiply row counts in a join',
              'They convert integers into floats',
              'They delete NULL rows automatically',
            ],
            correctIndex: 1,
            explanation: 'Duplicate keys create unintended many-to-many matches, inflating row counts and skewing aggregations.',
          },
          {
            id: 'p1-q3',
            prompt: 'What is the safest first step when discovering an unexpected string like "N/A" inside a numeric column?',
            options: [
              'Delete the entire dataset',
              'Convert it explicitly via na_values when parsing',
              'Replace it with 999999',
              'Cast the column to category',
            ],
            correctIndex: 1,
            explanation: 'Passing na_values=["N/A"] to read_csv converts sentinel strings into proper NaN values while preserving numeric dtype.',
          },
        ],
      },
      {
        id: 'prep-t2',
        courseId: 'preprocessing',
        number: 2,
        title: 'Handling Missing Values & Feature Scaling',
        description:
          'Mean/median imputation, KNN imputer, and StandardScaler vs MinMaxScaler.',
        status: 'live',
        lectureTitle: 'Live Lecture #6',
        lectureMeta: 'In session • Join',
        lectureStatusLabel: 'Live Now',
        instructor: 'Dr. Arjun Rao',
        viewers: 38,
        readingTitle: 'Reading Material',
        readingMinutes: 18,
        readingBody: [
          'Real-world datasets rarely arrive complete. Before training a model, inspect whether missingness is random or systematic. Dropping rows works only when less than 5% of rows are affected; otherwise, statistical or KNN imputation preserves sample size.',
          'Always fit imputers and scalers strictly on the training split and apply transform() to validation and test splits to avoid data leakage.',
        ],
        codeLanguage: 'python',
        codeSnippet: `import pandas as pd
from sklearn.impute import SimpleImputer

imputer = SimpleImputer(strategy="median")
df["student_score"] = imputer.fit_transform(df[["student_score"]])`,
        quizTitle: 'Lecture Quiz #6',
        quizQuestions: [
          {
            id: 'p2-q1',
            prompt: 'When should you drop rows containing missing values instead of imputing them?',
            options: [
              'Whenever more than 40% of a column is missing',
              'When missingness is rare (<5%) and appears completely at random',
              'Always before running StandardScaler',
              'Only on numerical target variables',
            ],
            correctIndex: 1,
            explanation: 'Dropping a small fraction of randomly missing rows avoids introducing imputation bias without sacrificing meaningful sample size.',
          },
          {
            id: 'p2-q2',
            prompt: 'Which imputation strategy is most resistant to extreme outliers in a skewed numerical feature?',
            options: [
              'Mean imputation',
              'Median imputation',
              'Constant zero fill',
              'Random uniform sampling',
            ],
            correctIndex: 1,
            explanation: 'Extreme outliers pull the mean toward the tail, whereas the median stays anchored to the true center of the distribution.',
          },
          {
            id: 'p2-q3',
            prompt: 'To prevent data leakage during feature scaling, where must scaler.fit() be called?',
            options: [
              'On the entire combined dataset before splitting',
              'On the test set only',
              'Only on the training set',
              'Inside the matplotlib plotting function',
            ],
            correctIndex: 2,
            explanation: 'Fitting on the test set leaks distribution statistics into training. Fit only on train, then call transform on validation/test.',
          },
          {
            id: 'p2-q4',
            prompt: 'Which scaler rescales every feature into a bounded [0, 1] range?',
            options: [
              'StandardScaler',
              'MinMaxScaler',
              'RobustScaler',
              'Normalizer',
            ],
            correctIndex: 1,
            explanation: 'MinMaxScaler subtracts the column minimum and divides by the range (max - min), mapping values to [0, 1].',
          },
          {
            id: 'p2-q5',
            prompt: 'What advantage does KNNImputer offer over SimpleImputer(strategy="mean")?',
            options: [
              'It runs in constant O(1) time on any dataset size',
              'It removes categorical columns automatically',
              'It uses similar neighboring rows to estimate missing entries',
              'It eliminates the need for train-test splitting',
            ],
            correctIndex: 2,
            explanation: 'KNNImputer averages values from the k closest rows across other features, capturing multivariate correlations.',
          },
        ],
      },
      {
        id: 'prep-t3',
        courseId: 'preprocessing',
        number: 3,
        title: 'Encoding Categorical Variables & Pipelines',
        description:
          'One-hot encoding, ordinal mapping, and ColumnTransformer workflows.',
        status: 'upcoming',
        scheduleLabel: 'Dec 31 • 4:30 PM',
        lectureTitle: 'Live Lecture #7',
        lectureMeta: 'Scheduled Dec 31',
        lectureStatusLabel: 'Upcoming',
        instructor: 'Dr. Arjun Rao',
        readingTitle: 'Pre-read Notes',
        readingMinutes: 12,
        readingBody: [
          'Linear and distance-based estimators require numeric inputs. Use OneHotEncoder for nominal categories with no natural order (such as city or department) and OrdinalEncoder for ordered levels (like beginner, intermediate, advanced).',
          'Wrapping preprocessing steps inside Scikit-learn ColumnTransformer and Pipeline ensures every transform is applied identically during cross-validation and inference.',
        ],
        codeLanguage: 'python',
        codeSnippet: `from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

preprocess = ColumnTransformer([
    ("num", StandardScaler(), ["age", "score"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["track"]),
])`,
        quizTitle: 'Lecture Quiz #7',
        quizLocked: true,
        quizQuestions: [
          {
            id: 'p3-q1',
            prompt: 'Which encoder should be used for unordered categories like "Berlin", "Tokyo", and "Austin"?',
            options: ['OneHotEncoder', 'LabelEncoder as a numeric feature', 'StandardScaler', 'OrdinalEncoder'],
            correctIndex: 0,
            explanation: 'OneHotEncoder avoids inventing a false numeric ordering between nominal categories.',
          },
        ],
      },
    ],
  },
  {
    id: 'python',
    shortLabel: 'Python Programming',
    trackKicker: 'Core Programming',
    title: 'Python Programming for AI & Data',
    dashboardTitle: 'Python Programming',
    description:
      'Master variables, functions, OOP, list comprehensions, and NumPy array math for machine learning.',
    totalTopics: 11,
    completedTopics: 9,
    liveLecturesCount: 16,
    quizzesCount: 11,
    progressPercent: 82,
    quizAvg: 91,
    resumeTopicNumber: 10,
    dashboardSubtext: '9/11 Topics • Quiz avg 91%',
    topics: [
      {
        id: 'py-t9',
        courseId: 'python',
        number: 9,
        title: 'Dictionaries, Sets & Time Complexity',
        description:
          'Hash-table lookups, counting patterns with Counter, and O(1) membership checks.',
        status: 'completed',
        lectureTitle: 'Recorded Lecture #14',
        lectureMeta: 'Attended • 46 min',
        lectureStatusLabel: 'Completed',
        instructor: 'Dr. Arjun Rao',
        readingTitle: 'Reading Material',
        readingMinutes: 11,
        readingBody: [
          'Python dictionaries and sets are backed by hash tables, giving average O(1) lookup, insertion, and deletion. Replacing nested list searches with a set lookup frequently turns O(n^2) scripts into linear-time solutions.',
        ],
        codeLanguage: 'python',
        codeSnippet: `from collections import Counter

tokens = ["sql", "python", "sql", "pandas", "python", "sql"]
freq = Counter(tokens)
print(freq.most_common(2))  # [('sql', 3), ('python', 2)]`,
        quizTitle: 'Topic Quiz #9',
        quizScore: { correct: 10, total: 10 },
        quizQuestions: [
          {
            id: 'py9-q1',
            prompt: 'What is the average time complexity of checking `key in my_dict` in Python?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            correctIndex: 0,
            explanation: 'Dictionaries compute a hash of the key and jump directly to its bucket in average constant time.',
          },
          {
            id: 'py9-q2',
            prompt: 'Which built-in type is best for storing unique student IDs for fast membership tests?',
            options: ['list', 'tuple', 'set', 'str'],
            correctIndex: 2,
            explanation: 'Sets enforce uniqueness and support O(1) average-case membership checks.',
          },
        ],
      },
      {
        id: 'py-t10',
        courseId: 'python',
        number: 10,
        title: 'List Comprehensions & Lambda Functions',
        description:
          'Writing concise, readable transformations and sorting pipelines with custom keys.',
        status: 'live',
        lectureTitle: 'Recorded Lecture #15',
        lectureMeta: '34 min recording',
        lectureStatusLabel: 'In Progress',
        instructor: 'Dr. Arjun Rao',
        viewers: 24,
        readingTitle: 'Reading Material',
        readingMinutes: 10,
        readingBody: [
          'List comprehensions combine iteration, optional filtering, and transformation into a single readable expression. Reserve lambda functions for short inline callbacks such as sorted(..., key=lambda row: row["score"]).',
          'Avoid deeply nested comprehensions; when logic spans multiple branches, a named helper function is far easier to debug and test.',
        ],
        codeLanguage: 'python',
        codeSnippet: `scores = [78, 92, 65, 95, 88]
passed = [s for s in scores if s >= 80]

students = [("Maya", 94), ("Leo", 88), ("Asha", 97)]
ranked = sorted(students, key=lambda pair: pair[1], reverse=True)`,
        quizTitle: 'Topic Quiz #10',
        quizQuestions: [
          {
            id: 'py10-q1',
            prompt: 'What does `[x * 2 for x in range(4) if x % 2 == 1]` evaluate to?',
            options: ['[0, 2, 4, 6]', '[2, 6]', '[1, 3]', '[0, 4]'],
            correctIndex: 1,
            explanation: 'The odd numbers in range(4) are 1 and 3; doubling them produces [2, 6].',
          },
          {
            id: 'py10-q2',
            prompt: 'When is a lambda expression most idiomatic in Python?',
            options: [
              'For multi-line functions with loops and try/except',
              'As a short inline key function passed to sorted() or max()',
              'Instead of all class methods',
              'To replace module imports',
            ],
            correctIndex: 1,
            explanation: 'Lambdas are concise single-expression callbacks ideal for sorted(), min(), and max() key arguments.',
          },
        ],
      },
      {
        id: 'py-t11',
        courseId: 'python',
        number: 11,
        title: 'Vectorized Array Math with NumPy',
        description:
          'Broadcasting rules, axis aggregations, and replacing Python loops with ndarray ops.',
        status: 'upcoming',
        scheduleLabel: 'Jan 4 • 4:30 PM',
        lectureTitle: 'Live Lecture #16',
        lectureMeta: 'Scheduled Jan 4',
        lectureStatusLabel: 'Upcoming',
        instructor: 'Dr. Arjun Rao',
        readingTitle: 'Pre-read Notes',
        readingMinutes: 15,
        readingBody: [
          'NumPy arrays store contiguous typed memory blocks, letting vectorized operations run in compiled C loops orders of magnitude faster than pure Python iteration.',
        ],
        codeLanguage: 'python',
        codeSnippet: `import numpy as np

matrix = np.array([[85, 90, 92], [78, 84, 88]])
col_means = matrix.mean(axis=0)
centered = matrix - col_means`,
        quizTitle: 'Topic Quiz #11',
        quizLocked: true,
        quizQuestions: [
          {
            id: 'py11-q1',
            prompt: 'What does `matrix.mean(axis=0)` compute on a 2D array?',
            options: ['Mean of each column', 'Mean of each row', 'Global scalar mean', 'Standard deviation'],
            correctIndex: 0,
            explanation: 'Aggregating along axis=0 collapses rows, returning one mean value per column.',
          },
        ],
      },
    ],
  },
  {
    id: 'sql',
    shortLabel: 'SQL & Databases',
    trackKicker: 'Databases',
    title: 'SQL & Relational Databases',
    dashboardTitle: 'SQL & Relational Queries',
    description:
      'Write analytical SELECT queries, multi-table JOINs, CTEs, and window functions on real datasets.',
    totalTopics: 9,
    completedTopics: 6,
    liveLecturesCount: 11,
    quizzesCount: 9,
    progressPercent: 68,
    quizAvg: 85,
    resumeTopicNumber: 7,
    dashboardSubtext: '6/9 Topics • Quiz avg 85%',
    topics: [
      {
        id: 'sql-t6',
        courseId: 'sql',
        number: 6,
        title: 'GROUP BY, HAVING & Multi-Table JOINs',
        description:
          'Differentiating WHERE vs HAVING and combining normalized tables with LEFT JOIN.',
        status: 'completed',
        lectureTitle: 'Recorded Lecture #8',
        lectureMeta: 'Attended • 48 min',
        lectureStatusLabel: 'Completed',
        instructor: 'Priya Nair',
        readingTitle: 'Reading Material',
        readingMinutes: 16,
        readingBody: [
          'WHERE filters individual rows before grouping takes place, while HAVING filters aggregated groups produced by GROUP BY.',
        ],
        codeLanguage: 'sql',
        codeSnippet: `SELECT s.track, COUNT(*) AS active_students
FROM enrollments e
LEFT JOIN students s ON s.id = e.student_id
GROUP BY s.track
HAVING COUNT(*) >= 10;`,
        quizTitle: 'Topic Quiz #6',
        quizScore: { correct: 8, total: 10 },
        quizQuestions: [
          {
            id: 'sql6-q1',
            prompt: 'Which clause filters grouped results after aggregation?',
            options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
            correctIndex: 1,
            explanation: 'HAVING evaluates conditions on aggregate results produced by GROUP BY.',
          },
        ],
      },
      {
        id: 'sql-t7',
        courseId: 'sql',
        number: 7,
        title: 'CTEs & Window Functions',
        description:
          'Ranking students, running totals, and period-over-period comparisons using OVER().',
        status: 'live',
        lectureTitle: 'Recorded Lecture #9',
        lectureMeta: '42 min recording',
        lectureStatusLabel: 'In Progress',
        instructor: 'Priya Nair',
        viewers: 19,
        readingTitle: 'Reading Material',
        readingMinutes: 20,
        readingBody: [
          'Unlike GROUP BY, window functions preserve every input row while computing an aggregate or rank across a defined partition.',
          'Use Common Table Expressions (WITH clauses) to break complex analytical queries into named, readable steps.',
        ],
        codeLanguage: 'sql',
        codeSnippet: `WITH ranked AS (
  SELECT
    student_id,
    course_id,
    score,
    RANK() OVER (PARTITION BY course_id ORDER BY score DESC) AS rk
  FROM quiz_attempts
)
SELECT * FROM ranked WHERE rk <= 3;`,
        quizTitle: 'Topic Quiz #7',
        quizQuestions: [
          {
            id: 'sql7-q1',
            prompt: 'How do window functions differ from GROUP BY?',
            options: [
              'Window functions collapse rows into one summary row',
              'Window functions keep all original rows while attaching computed values',
              'Window functions cannot use ORDER BY',
              'Window functions only work on strings',
            ],
            correctIndex: 1,
            explanation: 'OVER() calculates metrics across a partition of rows without collapsing the result set.',
          },
          {
            id: 'sql7-q2',
            prompt: 'What is the purpose of PARTITION BY inside an OVER() clause?',
            options: [
              'To delete duplicate rows',
              'To split rows into groups where the window function resets',
              'To create a physical index on disk',
              'To rename the output column',
            ],
            correctIndex: 1,
            explanation: 'PARTITION BY defines logical groups so functions like RANK() restart for each category.',
          },
        ],
      },
    ],
  },
  {
    id: 'viz',
    shortLabel: 'Data Visualization',
    trackKicker: 'Storytelling',
    title: 'Data Visualization & Storytelling',
    dashboardTitle: 'Data Visualization',
    description:
      'Design clear exploratory charts, distribution plots, and executive dashboards with Matplotlib and Seaborn.',
    totalTopics: 10,
    completedTopics: 3,
    liveLecturesCount: 10,
    quizzesCount: 10,
    progressPercent: 30,
    quizAvg: 82,
    resumeTopicNumber: 4,
    dashboardSubtext: '3/10 Topics • Quiz avg 82%',
    topics: [
      {
        id: 'viz-t3',
        courseId: 'viz',
        number: 3,
        title: 'Distribution Plots & Boxplot Interpretation',
        description:
          'Histograms, KDE curves, quartiles, and spotting skewed features visually.',
        status: 'completed',
        lectureTitle: 'Recorded Lecture #3',
        lectureMeta: 'Attended • 39 min',
        lectureStatusLabel: 'Completed',
        instructor: 'Priya Nair',
        readingTitle: 'Reading Material',
        readingMinutes: 12,
        readingBody: [
          'Before computing averages, always plot the distribution. Bimodal peaks and heavy right skew often reveal hidden subgroups that a single mean obscures.',
        ],
        codeLanguage: 'python',
        codeSnippet: `import seaborn as sns
import matplotlib.pyplot as plt

sns.boxplot(data=df, x="course_track", y="quiz_score")
plt.title("Quiz Score Spread by Track")
plt.show()`,
        quizTitle: 'Topic Quiz #3',
        quizScore: { correct: 8, total: 10 },
        quizQuestions: [
          {
            id: 'viz3-q1',
            prompt: 'Which line inside a boxplot marks the 50th percentile?',
            options: ['The top whisker', 'The lower edge of the box', 'The center median line', 'The mean dot'],
            correctIndex: 2,
            explanation: 'A standard boxplot displays Q1, the median (50th percentile) inside the box, and Q3.',
          },
        ],
      },
      {
        id: 'viz-t4',
        courseId: 'viz',
        number: 4,
        title: 'Choosing the Right Chart in Matplotlib & Seaborn',
        description:
          'Matching visual encodings to comparisons, trends, parts-of-a-whole, and relationships.',
        status: 'live',
        lectureTitle: 'Recorded Lecture #4',
        lectureMeta: '31 min recording',
        lectureStatusLabel: 'Ready to Watch',
        instructor: 'Priya Nair',
        viewers: 16,
        readingTitle: 'Reading Material',
        readingMinutes: 15,
        readingBody: [
          'Use line charts strictly for ordered sequences such as time series. Use horizontal bar charts for categorical comparisons with long labels, and scatter plots to reveal correlation between two continuous variables.',
          'Always begin bar chart baselines at zero so visual bar lengths accurately reflect numeric proportions.',
        ],
        codeLanguage: 'python',
        codeSnippet: `fig, ax = plt.subplots(figsize=(8, 4))
ax.barh(courses, avg_scores, color="#115E59")
ax.set_xlim(0, 100)
ax.set_xlabel("Average Quiz Score (%)")
ax.set_title("Cohort Performance by Track")`,
        quizTitle: 'Topic Quiz #4',
        quizQuestions: [
          {
            id: 'viz4-q1',
            prompt: 'Which chart best compares two continuous variables like study hours and quiz score?',
            options: ['Pie chart', 'Scatter plot', 'Stacked bar chart', 'Donut chart'],
            correctIndex: 1,
            explanation: 'Scatter plots map one continuous variable to X and the other to Y, revealing linear trends and outliers.',
          },
          {
            id: 'viz4-q2',
            prompt: 'Why should bar charts always start their numeric axis at zero?',
            options: [
              'Matplotlib throws an error otherwise',
              'Because viewers judge magnitude by bar length',
              'To hide negative values',
              'To save memory when exporting PNGs',
            ],
            correctIndex: 1,
            explanation: 'Truncating a bar chart baseline exaggerates small differences and misleads readers.',
          },
        ],
      },
    ],
  },
];

export const RECENT_ATTENDANCE: AttendanceSession[] = [
  { id: 's1', date: 'Dec 10', topic: 'Python OOP Basics', status: 'attended' },
  { id: 's2', date: 'Dec 12', topic: 'File I/O & CSV Parsing', status: 'attended' },
  { id: 's3', date: 'Dec 14', topic: 'SQL SELECT & Filtering', status: 'attended' },
  { id: 's4', date: 'Dec 16', topic: 'SQL Subqueries Lab', status: 'missed' },
  { id: 's5', date: 'Dec 18', topic: 'GROUP BY & HAVING', status: 'attended' },
  { id: 's6', date: 'Dec 19', topic: 'Window Functions Intro', status: 'attended' },
  { id: 's7', date: 'Dec 21', topic: 'Dirty Data Auditing', status: 'attended' },
  { id: 's8', date: 'Dec 23', topic: 'Schema Validation Lab', status: 'attended' },
  { id: 's9', date: 'Dec 25', topic: 'Outlier Detection', status: 'attended' },
  { id: 's10', date: 'Today', topic: 'Missing Values & Scaling', status: 'live' },
];

export const INITIAL_STATE: PortalState = {
  streakDays: 14,
  attendanceMarkedAt: '4:32 PM',
  readNotesTopicIds: ['prep-t1', 'py-t9', 'sql-t6', 'viz-t3'],
  completedQuizScores: {
    'prep-t1': { correct: 9, total: 10 },
    'py-t9': { correct: 10, total: 10 },
    'sql-t6': { correct: 8, total: 10 },
    'viz-t3': { correct: 8, total: 10 },
  },
  tasks: [
    {
      id: 'task-1',
      type: 'assignment',
      title: 'Weekly Assignment #4: SQL Joins & Window Functions',
      subtitle: 'SQL & Databases • Due Dec 28, 11:59 PM',
      dueBadge: 'Due Tomorrow',
      actionLabel: 'Open',
      actionStyle: 'secondary',
      completed: false,
      targetView: 'assignments',
      targetAssignmentId: 'asg-w4',
    },
    {
      id: 'task-2',
      type: 'quiz',
      title: 'Topic Quiz: Pandas DataFrame Filtering & GroupBy',
      subtitle: 'Data Preprocessing • 5 Questions • ~8 min',
      actionLabel: 'Start Quiz',
      actionStyle: 'primary',
      completed: false,
      targetView: 'workspace',
      targetCourseId: 'preprocessing',
      targetTopicId: 'prep-t2',
      targetResourceTab: 'notes',
    },
    {
      id: 'task-3',
      type: 'lecture',
      title: 'Watch Recorded Lecture: Python List Comprehensions & Lambdas',
      subtitle: 'Python Programming • 34 min recording',
      actionLabel: 'Watch',
      actionStyle: 'secondary',
      completed: false,
      targetView: 'workspace',
      targetCourseId: 'python',
      targetTopicId: 'py-t10',
      targetResourceTab: 'notes',
    },
    {
      id: 'task-4',
      type: 'lecture',
      title: 'Read Material: Choosing the Right Chart in Matplotlib & Seaborn',
      subtitle: 'Data Visualization • 15 min reading',
      actionLabel: 'Read',
      actionStyle: 'secondary',
      completed: false,
      targetView: 'workspace',
      targetCourseId: 'viz',
      targetTopicId: 'viz-t4',
      targetResourceTab: 'notes',
    },
    {
      id: 'task-5',
      type: 'assignment',
      title: 'Weekly Assignment #5: Exploratory Plot Portfolio',
      subtitle: 'Data Visualization • Due Jan 3, 11:59 PM',
      actionLabel: 'Preview',
      actionStyle: 'secondary',
      completed: false,
      targetView: 'assignments',
      targetAssignmentId: 'asg-w5',
    },
  ],
  qaMessages: [
    {
      id: 'qa-1',
      topicId: 'prep-t2',
      author: 'Maya Lin',
      role: 'student',
      question: 'When should we use median instead of mean?',
      answer:
        'Dr. Rao: Whenever your numerical column has skewed outliers (like household income or house prices).',
      timestamp: '4:36 PM',
    },
    {
      id: 'qa-2',
      topicId: 'prep-t2',
      author: 'Noah Patel',
      role: 'student',
      question: 'Should we scale one-hot encoded binary columns too?',
      answer:
        'Dr. Rao: Usually no for tree models, and optional for linear models — keeping 0/1 values preserves interpretability.',
      timestamp: '4:39 PM',
    },
    {
      id: 'qa-3',
      topicId: 'prep-t2',
      author: 'Elena Gomez',
      role: 'student',
      question: 'Does SimpleImputer work on string categorical columns?',
      answer:
        'Dr. Rao: Yes! Set strategy="most_frequent" or strategy="constant" with fill_value="Unknown".',
      timestamp: '4:41 PM',
    },
    {
      id: 'qa-4',
      topicId: 'prep-t2',
      author: 'Liam Chen',
      role: 'student',
      question: 'When does KNNImputer get too slow?',
      answer:
        'Dr. Rao: Beyond ~50k rows, distance calculations grow quickly — sample your fit set or switch to IterativeImputer.',
      timestamp: '4:44 PM',
    },
  ],
  assignments: [
    {
      id: 'asg-w5',
      weekLabel: 'Week 5',
      title: 'Week 5: Exploratory Plot Portfolio',
      description: 'Build 4 annotated charts using Matplotlib & Seaborn.',
      course: 'Data Visualization',
      dueDate: 'Jan 3, 2027',
      status: 'upcoming',
      maxScore: 100,
      deliverableType: 'Jupyter Notebook (.ipynb)',
      briefInstructions: [
        'Load the provided bootcamp survey CSV and inspect missing entries.',
        'Create one distribution histogram, one boxplot by track, one scatter plot with trend line, and one horizontal bar comparison.',
        'Include descriptive titles, labeled axes with units, and a 2-sentence takeaway caption beneath each chart.',
      ],
    },
    {
      id: 'asg-w4',
      weekLabel: 'Week 4',
      title: 'Week 4: SQL Joins & Window Functions',
      description: 'Write 5 analytical queries on the student enrollment schema.',
      course: 'SQL & Databases',
      dueDate: 'Dec 28, 2026',
      status: 'due_tomorrow',
      maxScore: 100,
      deliverableType: 'SQL Script (.sql) or Notebook',
      briefInstructions: [
        'Query 1: Return active students per track with LEFT JOIN so tracks with 0 enrollments still appear.',
        'Query 2: Rank top 3 quiz scores per course using RANK() OVER (PARTITION BY ...).',
        'Query 3: Calculate a 7-day rolling attendance average for Fall 2026.',
        'Query 4: Identify students who improved by ≥15% between Week 1 and Week 3.',
        'Query 5: Use a CTE to list assignments submitted more than 24 hours before the deadline.',
      ],
    },
    {
      id: 'asg-w3',
      weekLabel: 'Week 3',
      title: 'Week 3: Cleaning Dirty Healthcare CSVs',
      description: 'Impute missing values and standardize date columns.',
      course: 'Data Preprocessing',
      dueDate: 'Dec 21, 2026',
      status: 'graded',
      score: 94,
      maxScore: 100,
      deliverableType: 'Jupyter Notebook (.ipynb)',
      submittedAt: 'Dec 20, 2026 • 8:14 PM',
      submissionUrl: 'github.com/mayalin/turinglab-week3-cleaning',
      feedbackSummary:
        'Excellent documentation of why median imputation was selected for patient wait times. One small edge case: parse ISO dates with errors="coerce" before dropping malformed rows.',
      briefInstructions: [
        'Standardize mixed date formats into ISO YYYY-MM-DD.',
        'Audit numeric columns for negative sentinel values.',
        'Compare mean vs median imputation on skewed visit duration.',
      ],
      rubric: [
        { criterion: 'Data Auditing & Checks', points: '30 / 30', comment: 'Clear null heatmap and duplicate assertions.' },
        { criterion: 'Imputation Strategy', points: '38 / 40', comment: 'Great justification; minor tweak for skewed age bracket.' },
        { criterion: 'Reproducibility & Code Style', points: '26 / 30', comment: 'Well-commented cells and clean pipeline helper.' },
      ],
    },
    {
      id: 'asg-w2',
      weekLabel: 'Week 2',
      title: 'Week 2: Relational Schema & JOIN Queries',
      description: 'Normalize a flat spreadsheet into 3 related SQL tables.',
      course: 'SQL & Databases',
      dueDate: 'Dec 14, 2026',
      status: 'graded',
      score: 89,
      maxScore: 100,
      deliverableType: 'SQL Script (.sql)',
      submittedAt: 'Dec 14, 2026 • 6:45 PM',
      submissionUrl: 'github.com/mayalin/turinglab-week2-sql',
      feedbackSummary:
        'Clean foreign key constraints and accurate LEFT JOIN totals. Add indexes on join keys for larger datasets next week.',
      briefInstructions: ['Decompose the raw enrollments CSV into students, courses, and enrollments tables.'],
      rubric: [
        { criterion: 'Schema Normalization', points: '36 / 40', comment: 'Proper 3NF structure.' },
        { criterion: 'Query Correctness', points: '35 / 40', comment: 'All 4 analytical prompts passed.' },
        { criterion: 'Readability', points: '18 / 20', comment: 'Clear aliases and formatting.' },
      ],
    },
    {
      id: 'asg-w1',
      weekLabel: 'Week 1',
      title: 'Week 1: Python Log Analyzer',
      description: 'Parse server logs with dictionaries and list comprehensions.',
      course: 'Python Programming',
      dueDate: 'Dec 7, 2026',
      status: 'graded',
      score: 95,
      maxScore: 100,
      deliverableType: 'Python Script (.py)',
      submittedAt: 'Dec 6, 2026 • 4:20 PM',
      submissionUrl: 'github.com/mayalin/turinglab-week1-python',
      feedbackSummary:
        'Very clean use of Counter and defaultdict with strong unit test coverage on empty files.',
      briefInstructions: ['Summarize status codes, top endpoints, and median latency from raw log lines.'],
      rubric: [
        { criterion: 'Algorithmic Efficiency', points: '40 / 40', comment: 'Single-pass O(n) parser.' },
        { criterion: 'Edge Cases', points: '28 / 30', comment: 'Handled empty and malformed lines cleanly.' },
        { criterion: 'Code Clarity', points: '27 / 30', comment: 'Clean function decomposition.' },
      ],
    },
    {
      id: 'asg-w0',
      weekLabel: 'Week 0',
      title: 'Onboarding Lab: Pandas DataFrame Basics',
      description: 'Practice slicing, sorting, and filtering cohort datasets.',
      course: 'Python Programming',
      dueDate: 'Nov 30, 2026',
      status: 'graded',
      score: 92,
      maxScore: 100,
      deliverableType: 'Jupyter Notebook (.ipynb)',
      submittedAt: 'Nov 29, 2026 • 9:05 PM',
      submissionUrl: 'github.com/mayalin/turinglab-onboarding',
      feedbackSummary: 'Solid foundation with .loc/.iloc indexing and chained boolean filters.',
      briefInstructions: ['Complete 8 warmup DataFrame exercises using the sample CSV.'],
      rubric: [
        { criterion: 'Filtering Accuracy', points: '46 / 50', comment: 'All core tasks verified.' },
        { criterion: 'Notebook Presentation', points: '46 / 50', comment: 'Clear markdown explanations.' },
      ],
    },
  ],
  mockInterviews: [
    {
      id: 'mock-dec',
      badgeLabel: 'December Session',
      title: 'Python & SQL Technical Mock',
      dateLabel: 'Wednesday, Dec 30, 2026',
      timeLabel: '5:00 PM',
      durationLabel: '45 min',
      interviewer: 'Priya Nair',
      interviewerRole: 'Senior Data Scientist',
      summary:
        'Interviewer: Priya Nair (Senior Data Scientist). Covers dictionary algorithms, SQL GROUP BY, and explaining time complexity.',
      status: 'upcoming',
      prepChecklist: [
        { id: 'pr-1', label: 'Review O(1) dictionary counting patterns & empty-input edge cases', checked: true },
        { id: 'pr-2', label: 'Practice 2 SQL GROUP BY + HAVING queries aloud', checked: false },
        { id: 'pr-3', label: 'Explain why median outperforms mean for skewed distributions', checked: false },
        { id: 'pr-4', label: 'Walk through Week 3 healthcare CSV cleaning tradeoffs in 2 minutes', checked: false },
      ],
    },
    {
      id: 'mock-nov',
      badgeLabel: 'Completed • 88/100',
      title: 'November Foundations Mock',
      dateLabel: 'Nov 29, 2026',
      timeLabel: '5:00 PM',
      durationLabel: '45 min',
      interviewer: 'Dr. Arjun Rao',
      interviewerRole: 'Lead Instructor',
      summary:
        'Strengths: Clear verbal walkthrough of Python loops and clean SQL filtering. Next focus: Test empty-list edge cases before running code.',
      status: 'completed',
      score: 88,
      maxScore: 100,
      strengths: 'Clear verbal walkthrough of Python loops and clean SQL filtering.',
      nextFocus: 'Test empty-list edge cases before running code.',
      rubric: [
        { area: 'Problem Decomposition', score: '23 / 25', note: 'Asked clarifying questions before coding.' },
        { area: 'Python Fluency', score: '22 / 25', note: 'Clean readability; check empty-list guard.' },
        { area: 'SQL Fundamentals', score: '22 / 25', note: 'Accurate WHERE vs GROUP BY distinction.' },
        { area: 'Communication', score: '21 / 25', note: 'Confident pacing while narrating tradeoffs.' },
      ],
    },
  ],
  notifications: [
    {
      id: 'n-1',
      title: 'Live Lecture #6 is in session',
      detail: 'Dr. Arjun Rao started Handling Missing Values & Feature Scaling.',
      timeAgo: '2m ago',
      read: false,
      targetView: 'workspace',
    },
    {
      id: 'n-2',
      title: 'Assignment #4 due tomorrow',
      detail: 'SQL Joins & Window Functions is due Dec 28 at 11:59 PM.',
      timeAgo: '3h ago',
      read: false,
      targetView: 'assignments',
    },
    {
      id: 'n-3',
      title: 'Topic Quiz #1 graded',
      detail: 'You scored 9/10 (90%) on Understanding Dirty Data.',
      timeAgo: 'Yesterday',
      read: true,
      targetView: 'courses',
    },
    {
      id: 'n-4',
      title: 'Mock interview confirmed',
      detail: 'Dec 30 at 5:00 PM with Mentor Priya Nair.',
      timeAgo: '2d ago',
      read: true,
      targetView: 'assignments',
    },
  ],
  profile: {
    fullName: 'Maya Lin',
    email: 'maya.lin@turinglab.edu',
    gradeLevel: 'Grade 12',
    cohort: "Fall '26",
    trackLabel: 'AI Bootcamp',
    bio: 'High school senior building applied machine learning projects with Python, Pandas, and SQL. Focused on reproducible data pipelines and clear visual storytelling.',
    githubUrl: 'github.com/mayalin-dev',
    timezone: 'America/Los_Angeles (PT)',
    careerGoal: 'Undergraduate Computer Science & Applied ML Research',
  },
  settings: {
    theme: 'light',
    defaultPlaybackSpeed: '1x',
    autoCaptions: false,
    autoMarkNotesRead: false,
    codeFontSize: 'md',
    reduceMotion: false,
    liveLectureReminders: true,
    assignmentDeadlineAlerts: true,
    quizFeedbackDigest: true,
    mockInterviewReminders: true,
  },
};

export function findCourseAndTopic(
  courseId?: string,
  topicId?: string
): { course: CourseTrack; topic: CourseTrack['topics'][number] } {
  const course =
    COURSE_TRACKS.find((c) => c.id === courseId) ?? COURSE_TRACKS[0];
  const topic =
    course.topics.find((t) => t.id === topicId) ??
    course.topics.find((t) => t.status === 'live') ??
    course.topics[0];
  return { course, topic };
}

export function getGlobalSearchResults(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: Array<{
    id: string;
    kind: 'Course' | 'Topic' | 'Quiz' | 'Assignment' | 'Page';
    title: string;
    subtitle: string;
    view: 'courses' | 'workspace' | 'assignments' | 'profile' | 'settings';
    courseId?: CourseTrack['id'];
    topicId?: string;
    assignmentId?: string;
  }> = [];

  for (const course of COURSE_TRACKS) {
    if (
      course.title.toLowerCase().includes(q) ||
      course.shortLabel.toLowerCase().includes(q) ||
      course.trackKicker.toLowerCase().includes(q)
    ) {
      results.push({
        id: `c-${course.id}`,
        kind: 'Course',
        title: course.title,
        subtitle: `${course.completedTopics}/${course.totalTopics} topics completed`,
        view: 'courses',
        courseId: course.id,
      });
    }
    for (const topic of course.topics) {
      if (
        topic.title.toLowerCase().includes(q) ||
        topic.description.toLowerCase().includes(q)
      ) {
        results.push({
          id: `t-${topic.id}`,
          kind: 'Topic',
          title: topic.title,
          subtitle: `${course.shortLabel} • Topic ${topic.number}`,
          view: 'workspace',
          courseId: course.id,
          topicId: topic.id,
        });
      }
      if (topic.quizTitle.toLowerCase().includes(q)) {
        results.push({
          id: `q-${topic.id}`,
          kind: 'Quiz',
          title: topic.quizTitle,
          subtitle: `${course.shortLabel} • ${topic.title}`,
          view: 'workspace',
          courseId: course.id,
          topicId: topic.id,
        });
      }
    }
  }

  for (const asg of INITIAL_STATE.assignments) {
    if (
      asg.title.toLowerCase().includes(q) ||
      asg.course.toLowerCase().includes(q) ||
      asg.description.toLowerCase().includes(q)
    ) {
      results.push({
        id: `a-${asg.id}`,
        kind: 'Assignment',
        title: asg.title,
        subtitle: `${asg.course} • Due ${asg.dueDate}`,
        view: 'assignments',
        assignmentId: asg.id,
      });
    }
  }

  const staticPages: Array<{
    id: string;
    title: string;
    subtitle: string;
    keywords: string[];
    view: 'profile' | 'settings';
  }> = [
    {
      id: 'p-profile',
      title: 'Student Profile',
      subtitle: 'Learning overview, bio, cohort details, and recent scores',
      keywords: ['profile', 'maya', 'account', 'bio', 'cohort', 'progress'],
      view: 'profile',
    },
    {
      id: 'p-settings',
      title: 'Settings & Preferences',
      subtitle: 'Theme, video playback, captions, notifications, and data',
      keywords: ['settings', 'preferences', 'theme', 'dark', 'light', 'captions', 'notifications', 'reset'],
      view: 'settings',
    },
  ];

  for (const page of staticPages) {
    if (
      page.title.toLowerCase().includes(q) ||
      page.keywords.some((kw) => kw.includes(q))
    ) {
      results.push({
        id: page.id,
        kind: 'Page',
        title: page.title,
        subtitle: page.subtitle,
        view: page.view,
      });
    }
  }

  return results.slice(0, 7);
}
