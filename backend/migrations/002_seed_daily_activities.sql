BEGIN;

INSERT INTO daily_activities (
    activity_date,
    title,
    category,
    status,
    hours_worked,
    description,
    challenges,
    solutions,
    evidence
)
SELECT
    '2026-10-20',
    'Project Initialization',
    'Git & GitHub',
    'Completed',
    7,
    'Initialized the Adelaide Tambo Digital Register project and organized the development workflow.',
    'Establishing a structured development workflow for a collaborative project involving separate frontend and backend responsibilities.',
    'Created the GitHub repository, organized the project structure, established a branching workflow, and planned development tasks to support collaboration.',
    NULL
WHERE NOT EXISTS (
    SELECT 1
    FROM daily_activities
    WHERE activity_date = '2026-10-20'
      AND title = 'Project Initialization'
);

INSERT INTO daily_activities (
    activity_date,
    title,
    category,
    status,
    hours_worked,
    description,
    challenges,
    solutions,
    evidence
)
SELECT
    '2026-10-21',
    'Requirements Documentation',
    'Planning',
    'Completed',
    7,
    'Documented the application requirements and planned the database structure.',
    'Translating the existing paper-based visitor registration process into clear technical requirements while identifying the information needed for daily and monthly reporting.',
    'Documented the functional requirements, identified visitor registration fields and activity categories, and planned a database structure capable of supporting visitor statistics and reporting.',
    NULL
WHERE NOT EXISTS (
    SELECT 1
    FROM daily_activities
    WHERE activity_date = '2026-10-21'
      AND title = 'Requirements Documentation'
);

INSERT INTO daily_activities (
    activity_date,
    title,
    category,
    status,
    hours_worked,
    description,
    challenges,
    solutions,
    evidence
)
SELECT
    '2026-10-22',
    'PostgreSQL Database Setup',
    'Backend Development',
    'Completed',
    7,
    'Configured PostgreSQL and created the database for the digital visitor register.',
    'Configuring the local PostgreSQL environment and ensuring reliable communication between the database and the Node.js backend.',
    'Configured PostgreSQL, verified the database service, checked the connection settings, and tested database connectivity through the backend.',
    NULL
WHERE NOT EXISTS (
    SELECT 1
    FROM daily_activities
    WHERE activity_date = '2026-10-22'
      AND title = 'PostgreSQL Database Setup'
);

COMMIT;