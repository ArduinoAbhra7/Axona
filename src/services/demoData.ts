/**
 * Local Demo Mode for judges & guests.
 * Seeds realistic sample data into localStorage under the same cache format
 * used by safeGetDoc/safeGetDocs in firebase.ts, so every workspace feature
 * works immediately with zero login and zero Firestore requests.
 */

export const DEMO_STORAGE_KEY = 'axona_demo_mode';
export const DEMO_SEEDED_KEY = 'axona_demo_seeded_v3';
export const DEMO_SYLLABUS_KEY = 'axona_syllabus_demo@axona.local_cbse_jee_class12';
export const DEMO_EMAIL = 'demo@axona.local';
export const CACHE_PREFIX = 'ff_firestore_cache_';

export const DEMO_USER = {
  email: DEMO_EMAIL,
  name: 'Judge Demo',
  class: 'Class 12',
  board: 'CBSE',
  targetExam: 'JEE',
  subjects: ['Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'English'],
  role: 'user' as const,
  tutorialSeen: true,
};

export const isDemoMode = (): boolean => {
  try {
    return localStorage.getItem(DEMO_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

const writeDocCache = (path: string, data: any) => {
  localStorage.setItem(
    `${CACHE_PREFIX}${path}`,
    JSON.stringify({ exists: true, data })
  );
};

const writeCollectionCache = (path: string, docs: Array<{ id: string; data: any }>) => {
  localStorage.setItem(`${CACHE_PREFIX}_coll_${path}`, JSON.stringify(docs));
};

export const seedDemoData = (force = false) => {
  try {
    if (!force && localStorage.getItem(DEMO_SEEDED_KEY) === 'true') {
      // Ensure user doc & tutorial flag always exist
      if (!localStorage.getItem(`${CACHE_PREFIX}users/${DEMO_EMAIL}`)) {
        writeDocCache(`users/${DEMO_EMAIL}`, DEMO_USER);
      }
      localStorage.setItem(`tutorial_seen_${DEMO_EMAIL}`, 'true');
      return;
    }

    const now = Date.now();
    const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();

    // Profile
    writeDocCache(`users/${DEMO_EMAIL}`, DEMO_USER);
    localStorage.setItem(`tutorial_seen_${DEMO_EMAIL}`, 'true');

    // Study Diary sample entries
    writeDocCache(`users/${DEMO_EMAIL}/data/diary`, {
      logs: [
        {
          id: now - 86400000,
          subject: 'Physics',
          duration: '50',
          content: 'Revised Current Electricity, Kirchhoff Voltage Law, and solved Wheatstone Bridge numericals.',
          date: new Date(now - 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
          timestamp: now - 86400000,
        },
        {
          id: now - 172800000,
          subject: 'Mathematics',
          duration: '60',
          content: 'Practiced definite integrals, substitution rule, and area under curves problems.',
          date: new Date(now - 172800000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
          timestamp: now - 172800000,
        },
        {
          id: now - 259200000,
          subject: 'Chemistry',
          duration: '40',
          content: 'Reviewed reaction mechanisms (SN1 vs SN2) and stereochemistry inversion rules.',
          date: new Date(now - 259200000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
          timestamp: now - 259200000,
        },
        {
          id: now - 9 * 86400000,
          subject: 'Physics',
          duration: '45',
          content: 'Completed Gauss Law derivations and capacitor energy numericals.',
          date: new Date(now - 9 * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
          timestamp: now - 9 * 86400000,
        },
        {
          id: now - 10 * 86400000,
          subject: 'Mathematics',
          duration: '55',
          content: 'Practiced continuity, differentiability, and chain rule problems.',
          date: new Date(now - 10 * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
          timestamp: now - 10 * 86400000,
        },
      ],
    });

    // Doubt Solver (Oracle) sample thread
    writeCollectionCache(`users/${DEMO_EMAIL}/doubt_chats`, [
      {
        id: 'demo_msg_1',
        data: {
          text: 'Why is current identical everywhere in a series circuit even if resistor values differ?',
          isUser: true,
          createdAt: iso(-300000),
        },
      },
      {
        id: 'demo_msg_2',
        data: {
          text: 'In a series loop there is only a single path for charge to flow. By conservation of charge, the same amount of charge must pass every cross-section per second (I = dq/dt), so current stays identical everywhere. What changes across resistors is the voltage drop (V = I·R).',
          isUser: false,
          createdAt: iso(-295000),
        },
      },
    ]);

    // Mentor (Nova) sample thread
    writeCollectionCache(`users/${DEMO_EMAIL}/mentor_chats`, [
      {
        id: 'demo_mentor_1',
        data: {
          text: 'I keep losing focus after 30 minutes of Physics problems. Any quick tip?',
          isUser: true,
          createdAt: iso(-600000),
        },
      },
      {
        id: 'demo_mentor_2',
        data: {
          text: 'Try switching to a 25/5 Pomodoro block with a single concrete goal (for example, "solve 4 KVL problems without peeking at solutions"). Stand up away from the screen during the 5-minute break so your attention resets cleanly before the next block.',
          isUser: false,
          createdAt: iso(-595000),
        },
      },
    ]);

    // Revision sample note
    writeCollectionCache(`users/${DEMO_EMAIL}/revisions`, [
      {
        id: 'demo_rev_1',
        data: {
          id: 'demo_rev_1',
          subject: 'Physics',
          topic: 'Kirchhoff Rules',
          curriculum: 'CBSE',
          olympiadMode: false,
          notes: 'Junction law and loop law summary',
          result:
            '## Short Summary\nKirchhoff’s two rules let you analyze complex multi-loop circuits using conservation of charge and conservation of energy.\n\n## Key Points\n- **KCL (Junction Rule):** Sum of currents entering a node equals sum leaving.\n- **KVL (Loop Rule):** Algebraic sum of potential differences around any closed loop is zero.\n\n## Formulas & Important Rules\n- `ΣI_in = ΣI_out`\n- `ΣΔV = 0`',
          createdAt: iso(-86400000),
        },
      },
    ]);

    // Flashcards sample deck
    writeCollectionCache(`users/${DEMO_EMAIL}/flashcards`, [
      {
        id: 'demo_card_1',
        data: {
          id: 'demo_card_1',
          subject: 'Physics',
          topic: 'Current Electricity',
          front: 'What conservation law underlies Kirchhoff’s Loop Rule (KVL)?',
          back: 'Conservation of energy: a charge returning to its starting point has zero net change in electric potential.',
          interval: 1,
          repetitions: 0,
          easeFactor: 2.5,
          nextReviewDate: iso(-1000),
          createdAt: iso(-86400000),
        },
      },
      {
        id: 'demo_card_2',
        data: {
          id: 'demo_card_2',
          subject: 'Mathematics',
          topic: 'Calculus',
          front: 'What does ILATE stand for in integration by parts?',
          back: 'Inverse trig, Logarithmic, Algebraic, Trigonometric, Exponential — priority order for choosing u.',
          interval: 1,
          repetitions: 0,
          easeFactor: 2.5,
          nextReviewDate: iso(-1000),
          createdAt: iso(-86400000),
        },
      },
      {
        id: 'demo_card_3',
        data: {
          id: 'demo_card_3',
          subject: 'Chemistry',
          topic: 'Organic Chemistry',
          front: 'Which substitution mechanism gives Walden inversion of stereochemistry?',
          back: 'SN2 — backside nucleophilic attack occurs in a single concerted step, inverting the chiral center.',
          interval: 1,
          repetitions: 0,
          easeFactor: 2.5,
          nextReviewDate: iso(-1000),
          createdAt: iso(-86400000),
        },
      },
    ]);

    // Sample leaderboard classmates (local cache only)
    writeCollectionCache('users', [
      { id: DEMO_EMAIL, data: DEMO_USER },
      { id: 'arjun@sample.local', data: { email: 'arjun@sample.local', name: 'Arjun M.', totalMinutes: 640 } },
      { id: 'diya@sample.local', data: { email: 'diya@sample.local', name: 'Diya K.', totalMinutes: 510 } },
      { id: 'rohan@sample.local', data: { email: 'rohan@sample.local', name: 'Rohan S.', totalMinutes: 420 } },
    ]);

    // Sample syllabus progress matching CBSE Class 12 JEE topic IDs
    localStorage.setItem(
      DEMO_SYLLABUS_KEY,
      JSON.stringify({
        'jp12-1': true,
        'jp12-1_sub0': true,
        'jp12-1_sub1': true,
        'jp12-1_sub2': true,
        'jp12-2': true,
        'jp12-2_sub0': true,
        'jp12-2_sub1': true,
        'jp12-2_sub2': true,
        'jm12-1': true,
        'jm12-1_sub0': true,
        'jm12-1_sub1': true,
        'jm12-5': true,
        'jm12-5_sub0': true,
        'jm12-5_sub1': true,
        'jc12-1': true,
        'jc12-1_sub0': true,
        'jc12-1_sub1': true,
        'jc12-5_sub0': true,
      })
    );

    localStorage.setItem(DEMO_SEEDED_KEY, 'true');
  } catch (err) {
    console.warn('Demo data seeding failed:', err);
  }
};

export const clearDemoSession = () => {
  try {
    localStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    /* ignore */
  }
};
