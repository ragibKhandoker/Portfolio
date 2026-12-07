// Case-study content for each project's own page (/projects/<slug>), written from each repository's README.
// Keyed by the project's title, so it also matches projects loaded from the API. A project without an entry here
// simply has no details page.

export type ProjectDetails = {
  slug: string;
  /** Short line under the title */
  tagline: string;
  /** What kind of project, e.g. "Full-stack web app" */
  kind: string;
  /** Course or context, e.g. "CSE470 · BRAC University" */
  context?: string;
  /** Team size and, for team projects, what Ragib built */
  team?: { summary: string; myPart?: string[] };
  /** Headline numbers */
  stats: { value: string; label: string }[];
  overview: string[];
  features: { title: string; items: string[] }[];
  /** How it works, step by step */
  steps?: string[];
  /** Results table (ML projects) */
  results?: { headers: string[]; rows: string[][]; note?: string };
  tech: { layer: string; items: string[] }[];
  /** Honest limits worth knowing (free hosting, demo restrictions…) */
  notes?: string[];
  image: string;
  live?: string;
  github: string;
};

export const projectDetails: Record<string, ProjectDetails> = {
  'Smart Commute Dhaka': {
    slug: 'smart-commute-dhaka',
    tagline: 'Find the right bus across Dhaka, book a pickup, follow it live, and run a bus company\'s fleet and finances, all in one app.',
    kind: 'Full-stack web app',
    context: 'CSE471 · BRAC University',
    stats: [
      { value: '196', label: 'bus routes' },
      { value: '323', label: 'stops' },
      { value: '87', label: 'database tables' },
      { value: '900+', label: 'automated tests' }
    ],
    overview: [
      'SmartCommute is a mobile-first web app for Dhaka\'s bus commuters, drivers and bus owners. Commuters search every route, book a pickup, follow a bus live on the map and share rides; drivers run their trips and share GPS; bus owners track their fleet and their fuel, expenses and profit.',
      'It has a React frontend, an ASP.NET Core (.NET 10) API and a PostgreSQL database with 87 tables, and it is deployed and live. On phones it behaves like an app, with a bottom tab bar, and it comes in light, dark and night themes, in English and Bangla.'
    ],
    features: [
      {
        title: 'For commuters',
        items: [
          'Search buses by stop or name, browse every Dhaka route with its stops, fares and occupancy',
          'Book a bus pickup at your checkpoint and show the Booking ID to the conductor',
          'Live bus tracking on the map: route, next stop and progress, from the driver\'s shared GPS',
          'Bus crowd reports, a demand heatmap and a boarding assistant for the stop you are waiting at',
          'Trips with a live clock, ride receipts and history; map with distance-based fare estimates',
          'Favourite buses and collections, ride sharing with join requests, friends and chat, SOS alerts, reviews'
        ]
      },
      {
        title: 'Help and community',
        items: [
          'Message the admins, file complaints with evidence photos, report lost and found items',
          'Suggest missing routes or stops; admins preview and approve the change in one transaction',
          'Student pass / NID verification and an admin-assisted password reset'
        ]
      },
      {
        title: 'For drivers and bus owners',
        items: [
          'Driver registration with licence and NID verification, a driver console, trip scheduling and live GPS sharing',
          'Bus owner registration, "My buses" with documents and photos, and live fleet tracking on one map',
          'Fuel and expense management: revenue, expenses and profit per bus, trip, route and month, with CSV / PDF reports'
        ]
      }
    ],
    steps: [
      'A commuter searches a route or stop and books a pickup on a bus of that route.',
      'The approved driver of that bus starts the trip and shares live GPS from the phone.',
      'Commuters follow the bus on the map with its next stop and progress; the bus owner sees it on the fleet map.',
      'After the ride the trip, fare and receipt are saved to the commuter\'s history.'
    ],
    tech: [
      { layer: 'Frontend', items: ['React 18', 'Vite 6', 'Leaflet + OpenStreetMap', 'Lucide icons', 'CSS theme variables'] },
      { layer: 'Backend', items: ['ASP.NET Core (.NET 10) MVC API', 'Entity Framework Core', 'JWT sign-in', 'BCrypt', 'AES-256-GCM for driver documents'] },
      { layer: 'Database', items: ['PostgreSQL on Neon', '87 tables', 'EF Core migrations'] },
      { layer: 'Testing', items: ['Vitest + Testing Library', 'xUnit with PostgreSQL integration tests'] },
      { layer: 'Hosting', items: ['Vercel (website)', 'Render with Docker (API)', 'Neon (database)'] }
    ],
    notes: [
      'Lighthouse on the live home page: mobile 94 and desktop 100 for performance, with 100 for accessibility, best practices and SEO.',
      'The API runs on Render\'s free plan, so the first request after 15 idle minutes can take 30–60 seconds.'
    ],
    image: '/projects/smart-commute.png',
    live: 'https://smartcommute-dhaka.vercel.app',
    github: 'https://github.com/ragibKhandoker/Bus_finding_website'
  },

  ShareMeal: {
    slug: 'sharemeal',
    tagline: 'A community food donation platform that gets surplus food from restaurants and households to verified NGOs and people in need.',
    kind: 'Full-stack web app',
    context: 'CSE470 Software Engineering · BRAC University',
    team: {
      summary: 'Team of 4 (Group 4). I worked on the backend.',
      myPart: [
        'Post Food: the donor form for creating a food donation post',
        'Food details and uploads: food type, quantity, expiry time, pickup location and images',
        'Collection requests: the NGO request pipeline with donor approve / reject',
        'Notification system across donors, NGOs and receivers',
        'Ratings and reviews (1–5 stars) and NGO serving logs with people-served totals'
      ]
    },
    stats: [
      { value: '4', label: 'role portals' },
      { value: '4', label: 'sprints' },
      { value: '19', label: 'SQL migrations' },
      { value: 'AES-256', label: 'field encryption' }
    ],
    overview: [
      'Food waste and food insecurity exist side by side: restaurants and households throw away good meals while nearby shelters and families go hungry. ShareMeal is a digital bridge between them.',
      'Donors post edible surplus food before it spoils, verified NGOs find it on a live map and request pickups, receivers can ask for meals anonymously and collect them with a single-use pickup PIN, and admins verify NGOs and review reports.'
    ],
    features: [
      {
        title: 'Role portals',
        items: [
          'Donor: post food with photos, quantity and an expiry countdown; approve NGO collection requests; track each meal\'s journey; donor leaderboard',
          'NGO: register with legal documents, find food on an interactive map with filters, request collections, log servings and people fed',
          'Receiver: browse nearby food, request it with a masked identity, get a pickup PIN, upload proof of handover',
          'Admin: verify NGO registrations, review reported posts and users, see platform metrics'
        ]
      },
      {
        title: 'Trust and safety',
        items: [
          'Single-use 4-digit handover PINs so food reaches the right person',
          'AES-256 encryption for NIDs and receiver identities; bcrypt password hashing',
          'JWT authentication with role checks, CAPTCHA and rate limiting against bots',
          'A food journey tracker: Posted → Claimed → Collected by NGO → Distributed with proof'
        ]
      }
    ],
    tech: [
      { layer: 'Frontend', items: ['React 18', 'Vite', 'React Router v6', 'Leaflet / React-Leaflet', 'Lucide icons'] },
      { layer: 'Backend', items: ['Node.js', 'Express (MVC)', 'JWT', 'bcryptjs', 'Multer', 'Express Rate Limit'] },
      { layer: 'Database and cloud', items: ['PostgreSQL on Supabase', 'Supabase Storage', 'Nodemailer (Gmail SMTP)'] }
    ],
    image: '/projects/sharemeal.png',
    live: 'https://sharemeal-cse-470-project.vercel.app',
    github: 'https://github.com/ragibKhandoker/Sharemeal_CSE470_Project'
  },

  JobFinder: {
    slug: 'jobfinder',
    tagline: 'A job portal for Bangladesh where job seekers find and apply for jobs, and employers post circulars and review applicants.',
    kind: 'Full-stack web app',
    stats: [
      { value: '3', label: 'user roles' },
      { value: '6', label: 'job types' },
      { value: '10', label: 'job categories' },
      { value: '2', label: 'themes (light / dark)' }
    ],
    overview: [
      'JobFinder is a full-stack job circular platform for the Bangladeshi job market. It connects job seekers, employers and an admin on one site, and each gets their own dashboard and permissions.',
      'Every job post and employer account is reviewed by the admin before it goes public, so job seekers only see verified circulars. The backend is a Django REST API on MongoDB Atlas, and the frontend is a separate React single-page app.'
    ],
    features: [
      {
        title: 'For job seekers',
        items: [
          'Search by keyword, location and category; filter by job type, salary, experience and education',
          'A profile with photo, work experience and education',
          'Apply with a resume in a few clicks and track every application',
          'Notifications about applications and account updates'
        ]
      },
      {
        title: 'For employers',
        items: [
          'Sign up and get approved by the admin, then verify the company with private documents (trade license, TIN…)',
          'Post job circulars with salary, experience level, education and job type',
          'See applicants per job, download resumes, browse candidates and block unwanted applicants'
        ]
      },
      {
        title: 'For the admin',
        items: [
          'Approve or reject job posts, employer accounts and company verifications, with a reason',
          'Handle forgot-password requests in a built-in chat and issue a one-time temporary password'
        ]
      }
    ],
    steps: [
      'An employer signs up; the account stays pending until the admin approves it.',
      'The employer posts a job, which stays in review until the admin approves it and only then appears publicly.',
      'A job seeker searches, applies with a cover letter and resume, and both sides get a notification.',
      'The employer reviews applicants and downloads resumes from "My Applicants".'
    ],
    tech: [
      { layer: 'Frontend', items: ['React 19', 'Vite 7', 'React Router 7', 'Lucide icons', 'CSS light / dark themes'] },
      { layer: 'Backend', items: ['Python', 'Django 5.2 REST API', 'gunicorn', 'WhiteNoise'] },
      { layer: 'Database', items: ['MongoDB Atlas', 'django-mongodb-backend', 'PyMongo'] },
      { layer: 'Hosting', items: ['Vercel (frontend)', 'Render (backend)', 'Docker image on GitHub Packages'] }
    ],
    notes: [
      'Login sessions are per browser tab, so two tabs can stay signed in as different users.',
      'The backend is on Render\'s free plan: the first load can take 30–50 seconds while it wakes up.'
    ],
    image: '/projects/jobfinder.png',
    live: 'https://job-circular.vercel.app',
    github: 'https://github.com/ragibKhandoker/Django_job_circular'
  },

  'Plant Disease Detection (ML)': {
    slug: 'plant-disease-detection',
    tagline: 'Can a model tell a healthy leaf from a diseased one, and which kind of model does it best? A comparison of deep learning and classic ML.',
    kind: 'Machine learning research',
    context: 'CSE427 · BRAC University',
    team: { summary: 'Research paper by Khandoker Md. Ragib Ahsan, Asif Al Mahfuz and Anika Afrin.' },
    stats: [
      { value: '98.22%', label: 'best test accuracy (ResNet50)' },
      { value: '54,305', label: 'leaf images' },
      { value: '38', label: 'classes' },
      { value: '5', label: 'models compared' }
    ],
    overview: [
      'Plant diseases cut crop yield and cost farmers a large share of their income, and checking leaves by eye takes expert knowledge and time. This project asks whether a model can identify the crop and its disease from a single leaf photo.',
      'Five models from two families were trained on the same split of the PlantVillage dataset (14 crops, 38 classes): a custom CNN and ResNet50 with transfer learning, against Random Forest, AdaBoost and KNN on PCA-compressed pixels.'
    ],
    features: [
      {
        title: 'Pipeline',
        items: [
          'Reproducible 70 / 15 / 15 train, validation and test split per class (seed 42)',
          'Images resized to 224 × 224 and normalised; augmentation with flips, rotation, zoom, crops, noise and colour shifts',
          'Classic ML models use PCA to compress 150,528 pixels to 100 features (79.14% of the variance kept)',
          'Every model scored on the same held-out test set of 8,162 images'
        ]
      },
      {
        title: 'Project website',
        items: [
          'A single-page site that walks through the dataset, preprocessing, models and results',
          'Confusion matrices, ROC curves and training curves, and the full research paper readable in the browser'
        ]
      }
    ],
    results: {
      headers: ['Model', 'Type', 'Test accuracy'],
      rows: [
        ['ResNet50', 'Deep learning (transfer)', '98.22%'],
        ['Custom CNN', 'Deep learning (scratch)', '81.45%'],
        ['KNN', 'Classic ML', '67.52%'],
        ['Random Forest', 'Classic ML', '66.82%'],
        ['AdaBoost', 'Classic ML', '24.11%']
      ],
      note: 'Transfer learning wins clearly: ResNet50\'s train, validation and test scores stay close, so it generalises instead of memorising. Random Forest scores 100% on training data but 66.82% on test data.'
    },
    tech: [
      { layer: 'Machine learning', items: ['TensorFlow / Keras', 'ResNet50', 'scikit-learn', 'PCA'] },
      { layer: 'Data and analysis', items: ['NumPy', 'Matplotlib', 'Seaborn', 'Jupyter Notebook'] },
      { layer: 'Website', items: ['HTML', 'CSS', 'JavaScript', 'Vercel'] }
    ],
    image: '/projects/plant-disease.png',
    live: 'https://plant-disease-detection-dusky.vercel.app/',
    github: 'https://github.com/ragibKhandoker/Plant-Disease-Detection'
  },

  'Multithreaded Process Manager Simulator': {
    slug: 'process-manager-simulator',
    tagline: 'An OS process manager simulator in C with POSIX threads: fork, exit, wait, kill and a monitor thread on one shared process table.',
    kind: 'Systems programming',
    context: 'Operating Systems course · BRAC University',
    team: { summary: 'Group 9 course project.' },
    stats: [
      { value: '64', label: 'process table slots' },
      { value: '5', label: 'simulated system calls' },
      { value: '4', label: 'process states' },
      { value: 'C', label: 'with pthreads' }
    ],
    overview: [
      'The simulator shows how an operating system manages processes. It does not create real processes: each simulated process is a Process Control Block in a shared table, and several worker threads change that table at the same time.',
      'It teaches the process lifecycle (fork → exit as a zombie → wait reaps it), multithreading with pthreads, and how a mutex and a condition variable keep concurrent threads correct.'
    ],
    features: [
      {
        title: 'What it does',
        items: [
          'pm_fork, pm_exit, pm_wait, pm_kill and pm_ps on a table of up to 64 processes (10 children each)',
          'One worker thread per script file, all running at the same time',
          'A monitor thread that writes a snapshot of the table to snapshots.txt after every change',
          'One pthread_mutex_t protects the table; a pthread_cond_t wakes the monitor'
        ]
      },
      {
        title: 'Project website',
        items: [
          'Architecture diagram, the full API with return values and the PCB struct',
          'An interactive, step-by-step replay of a sample run showing the process table over time'
        ]
      }
    ],
    steps: [
      'Each .txt script (fork, exit, wait, kill, sleep, ps) is run by its own worker thread.',
      'Each command locks the shared table, changes it and signals the monitor.',
      'The monitor wakes on the condition variable and logs a snapshot.',
      'A process that exits stays a ZOMBIE until its parent waits for it, as in a real OS.'
    ],
    tech: [
      { layer: 'Simulator', items: ['C', 'POSIX threads (pthreads)', 'Mutex + condition variable', 'gcc on Linux / WSL'] },
      { layer: 'Website', items: ['HTML', 'CSS', 'JavaScript', 'Vercel'] }
    ],
    image: '/projects/pm-sim.png',
    live: 'https://multithreaded-process-manager-simul.vercel.app',
    github: 'https://github.com/ragibKhandoker/Multithreaded-Process-Manager-Simulator'
  },

  'ShipPredict: E-Commerce Delivery Prediction': {
    slug: 'shippredict',
    tagline: 'Predicting whether an e-commerce shipment will reach the customer on time, with four supervised models and K-Means clustering.',
    kind: 'Machine learning',
    context: 'CSE422 Artificial Intelligence · BRAC University',
    team: { summary: 'Team of 2 (Group 08): Khandoker Md. Ragib Ahsan and Abrar Ahsan Purno.' },
    stats: [
      { value: '10,999', label: 'shipments' },
      { value: '11', label: 'input features' },
      { value: '67.42%', label: 'best accuracy (Decision Tree)' },
      { value: '0.741', label: 'best ROC-AUC (Logistic Regression)' }
    ],
    overview: [
      'Late parcels mean unhappy customers, more customer-care calls and higher costs. This project treats on-time delivery as a binary classification task: given shipment, product and customer details, predict whether the parcel arrives on time.',
      'It compares Logistic Regression, KNN, a Decision Tree and a neural network (MLP), and uses K-Means clustering with PCA to explore patterns without labels.'
    ],
    features: [
      {
        title: 'Key findings',
        items: [
          'Discount offered is the strongest signal: every shipment with a discount above 10% is in class 1 (correlation +0.40)',
          'Product weight (−0.27) and the number of customer-care calls also matter',
          'Shipment mode, warehouse block and gender barely change the outcome',
          'The classes are imbalanced (59.7% / 40.3%), so precision, recall and AUC separate the models better than accuracy'
        ]
      },
      {
        title: 'Project website',
        items: [
          'An interactive data explorer for all 10,999 rows, with search and filters',
          'Every EDA chart, one tab per model with its report, confusion matrix and ROC curve, and downloads of the dataset and notebook'
        ]
      }
    ],
    results: {
      headers: ['Model', 'Accuracy', 'ROC-AUC'],
      rows: [
        ['Decision Tree', '67.42%', '0.732'],
        ['Logistic Regression', '66.21%', '0.741'],
        ['K-Nearest Neighbors', '65.88%', '0.731'],
        ['Neural Network (MLP)', '65.48%', '0.737']
      ],
      note: 'Measured on a stratified test set of 3,300 shipments. K-Means with the elbow method chose k = 2.'
    },
    tech: [
      { layer: 'Machine learning', items: ['Python', 'scikit-learn', 'Pandas', 'NumPy'] },
      { layer: 'Visualisation', items: ['Matplotlib', 'Seaborn', 'Jupyter / Google Colab'] },
      { layer: 'Website', items: ['HTML', 'CSS', 'JavaScript', 'Vercel'] }
    ],
    image: '/projects/shippredict.png',
    live: 'https://ecommerce-delivery-prediction.vercel.app',
    github: 'https://github.com/ragibKhandoker/E-Commerce-Shipping-Machine_Learning_Model'
  },

  '3D Tank Road Battle Game': {
    slug: 'tank-survival-3d',
    tagline: 'A 3D tank shooter in Python and OpenGL, played from a website with accounts, difficulty levels and a global leaderboard.',
    kind: '3D game',
    team: { summary: 'Team of 3: Safin Ahmed Tonmoy, Shams Rubaiat Shammo and Khandoker Md. Ragib Ahsan.' },
    stats: [
      { value: '3', label: 'difficulty levels' },
      { value: '5', label: 'lives per game' },
      { value: '+15', label: 'points per alien' },
      { value: '13', label: 'keyboard controls' }
    ],
    overview: [
      'Drive a tank through a 3D city, blast waves of aliens, collect blue power-ups and survive as long as you can. Every finished game is saved to your account and ranked on a leaderboard.',
      'The game itself is a desktop OpenGL program; a Flask backend and an AngularJS website handle accounts, start the game and record scores in PostgreSQL.'
    ],
    features: [
      {
        title: 'Game',
        items: [
          '3D city with buildings, trees, roads and day / evening lighting',
          'Drive, steer, brake, boost and jump over aliens; first- and third-person views',
          'Alien waves with Easy, Medium and Hard difficulty',
          'HUD with score, lives, speed, boost bar and shell status; pause, restart and sound effects'
        ]
      },
      {
        title: 'Website',
        items: [
          'Register and log in (hashed passwords, signed tokens)',
          'Choose a difficulty and start the game with one click',
          'Your stats: best score, games played, average and global rank',
          'Leaderboard with a gold / silver / bronze podium, filtered by difficulty'
        ]
      }
    ],
    steps: [
      'The player logs in on the website and picks a difficulty.',
      'The Flask backend opens the OpenGL game window on the same computer.',
      'When all 5 lives are lost, the game sends the score to the backend.',
      'The score is saved to the player\'s account and appears on the leaderboard.'
    ],
    tech: [
      { layer: 'Game', items: ['Python 3', 'PyOpenGL / freeglut', 'pygame (audio)'] },
      { layer: 'Backend', items: ['Flask', 'Token login', 'PostgreSQL on Neon'] },
      { layer: 'Frontend', items: ['AngularJS 1.8', 'HTML / CSS'] }
    ],
    notes: [
      'The game is a desktop program: it opens on the computer that runs the backend, so it is played locally. The live link is the project\'s description site.'
    ],
    image: '/projects/tank-game.png',
    live: 'https://tank-survival-3d-description.vercel.app',
    github: 'https://github.com/ragibKhandoker/3D--Alien-Shooting-Tank'
  },

  'Breast Cancer Detection (ML)': {
    slug: 'breastcare',
    tagline: 'A patient uploads a mammogram and gets an estimated Benign or Malignant result with a heatmap, then chooses which doctors can see it.',
    kind: 'Machine learning web app',
    stats: [
      { value: '0.948', label: 'ROC-AUC on INbreast' },
      { value: '93.7%', label: 'accuracy on INbreast' },
      { value: '3', label: 'roles: patient, doctor, admin' },
      { value: '13', label: 'Knowledge Hub modules' }
    ],
    overview: [
      'Breast cancer is the most commonly diagnosed cancer in women worldwide and far easier to treat when found early. BreastCare explores how software can support screening: an AI estimate on an uploaded mammogram, with a heatmap of the regions behind it, as decision support that a doctor reviews.',
      'The patient owns every report and decides which doctors can see it. Patients can also find verified breast surgeons, book appointments, and learn from a Knowledge Hub and a breast-health chatbot.'
    ],
    features: [
      {
        title: 'For patients and doctors',
        items: [
          'Mammogram analysis: Benign / Malignant with both probabilities, a risk category and a zoomable heatmap',
          'A downloadable PDF report for every scan, and a history that deletes the image when a report is deleted',
          'Share reports with chosen doctors and request a written review; doctors can run detection for their patients',
          'Find a verified breast surgeon, see availability and book an appointment'
        ]
      },
      {
        title: 'Platform',
        items: [
          'Admin console: users, doctor verification, inbox, audit logs and encrypted backups',
          'Knowledge Hub with 13 modules, videos, a glossary and FAQ, plus a chatbot limited to breast health',
          'BCrypt passwords, JWT in an HttpOnly cookie, CSRF protection and owner-only record access'
        ]
      }
    ],
    steps: [
      'A colour check refuses colour photos (mammograms are grayscale).',
      'A MobileNetV3-Small gate refuses anything that is not a mammogram.',
      'An ensemble (a ResNet50 fine-tuned on CBIS-DDSM, mammoscreen and the RSNA 2023 1st-place model) estimates the probability of malignancy.',
      'The result is Malignant at 50% or more, otherwise Benign, with a heatmap from the ResNet50.'
    ],
    results: {
      headers: ['Metric', 'Value'],
      rows: [
        ['ROC-AUC', '0.948'],
        ['Accuracy', '93.7%'],
        ['Sensitivity (recall)', '68.4%'],
        ['Specificity', '98.4%'],
        ['Precision', '88.6%']
      ],
      note: 'On 367 INbreast images not used for fitting. INbreast is small, so the confidence intervals are wide, and the model still misses about 1 in 3 cancers in this test.'
    },
    tech: [
      { layer: 'Frontend', items: ['Vue 3', 'Vite'] },
      { layer: 'Backend', items: ['Spring Boot 4', 'Java 21', 'Spring Security (JWT cookie)', 'ONNX Runtime'] },
      { layer: 'Database', items: ['MongoDB Atlas', 'GridFS for images'] },
      { layer: 'ML training', items: ['Python', 'PyTorch', 'ONNX export'] },
      { layer: 'Deployment', items: ['Vercel', 'Render', 'Docker', 'Kubernetes', 'GitHub Actions'] }
    ],
    notes: [
      'For research and education only: not a medical device and not a replacement for a radiologist.',
      'The AI models need about 3 GB of memory, more than the free plan has, so mammogram analysis is switched off on the live site; accounts, the Knowledge Hub, chatbot, doctors and appointments work there.'
    ],
    image: '/projects/breastcare.png',
    live: 'https://breastcare-fawn.vercel.app',
    github: 'https://github.com/ragibKhandoker/Breast_Cancer_Web_App'
  }
};

export const detailsBySlug = Object.fromEntries(
  Object.entries(projectDetails).map(([title, d]) => [d.slug, { title, ...d }])
) as Record<string, ProjectDetails & { title: string }>;

/** Link to a project's details page, or undefined when it has none. */
export const detailsHref = (title: string) => {
  const d = projectDetails[title];
  return d ? `/projects/${d.slug}` : undefined;
};
