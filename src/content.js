/**
 * Every word on the site lives here.
 * Edit this file, run `npm run build`, and the pages follow.
 *
 * The layout of each project is in scripts/render.js, its machine in src/scenes/.
 */

/**
 * true  = ChampOracle, its graph, the RAG assistant and Lake Tide show redrawn
 *         app screens and explain what runs behind them (words in detail.js).
 * false = those four go back to the short version, at the level of the resume.
 *         The long version is then left out of the build altogether.
 */
export const detailed = true;

export const person = {
  name: 'Ajay Karthik Pogula',
  nameLines: ['Ajay', 'Karthik', 'Pogula'],
  role: 'AI Data Engineer',
  place: 'Bengaluru, India',
  email: 'ajaykarthik.ldn@gmail.com',
  github: 'https://github.com/ajaykarthikpogula0101',
  linkedin: 'https://linkedin.com/in/ajay-karthik-p-86770a247',
  resume: 'Ajay-Karthik-Pogula-Resume.pdf', // in public/
};

export const meta = {
  title: 'Ajay Karthik Pogula, AI Data Engineer',
  description:
    'AI Data Engineer in Bengaluru. ETL and ELT pipelines, data warehouses and LLM data workflows with Python, SQL, Airflow and Google Cloud. Nine projects, each with its own working machine.',
};

export const hero = {
  hello: ['Hello,', 'data'],
  title: ['I build what', 'AI runs on'],
  lead: 'I’m an AI Data Engineer with 2+ years of experience building ETL and ELT pipelines, data warehouses and LLM data workflows with Python, SQL, Airflow and Google Cloud.',
  now: 'Right now I’m at Champion Infometrics, working on AI agents, knowledge graphs and the data pipelines underneath them. I’m a Google Cloud certified Professional Data Engineer.',
};

export const numbers = [
  { big: '300+', unit: 'hours', title: 'saved every year', text: 'At Corizo I automated data validation and reconciliation in Python and SQL. Reporting accuracy went up by 20%.' },
  { big: '36 > 3', unit: 'calls', title: 'for the same test', text: 'Batching cut one ChampOracle test panel from 12.5 seconds to 1.3.' },
  { big: '6.4', unit: 'seconds', title: 'down from 11.2', text: 'Median page load for a Playwright scraper on a 20-page benchmark, after I added resource blocking.' },
];

export const projects = [
  {
    id: 'champoracle',
    title: ['Champ', 'Oracle'],
    name: 'ChampOracle',
    line: 'Tests a campaign on AI buyers before launch',
    where: 'Champion Infometrics',
    blurb:
      'A platform that simulates how B2B buyers respond to a marketing campaign before it launches. I’m one of the people building it, and the campaign optimizer is my work.',
    tools: ['Python', 'Flask', 'REST APIs', 'LLMs', 'Jev', 'CAMEL-AI / OASIS', 'Vue 3'],
    steps: [
      {
        title: 'An email meets simulated buyers',
        text: 'My optimizer scores each email against buyer personas with Jev, TypeSafe’s decision model, then tests it on a simulated buying committee.',
      },
      {
        title: 'It fixes the objections and asks again',
        text: 'Score, test, fix, retest. The loop runs by itself and stops when the results stop improving.',
      },
      {
        title: '36 calls became 3',
        text: 'Batching a test panel took it from 12.5 seconds to 1.3. The race here runs in real time.',
        more: [
          'Platform controls for Jev: schema validation, caching, retries, token and cost tracking, budget caps and call logging. 12 of 12 live feature checks passed.',
          'Backend features on a Flask service of about 300 REST endpoints across 28 modules.',
          'Long-running multi-agent workflows with saved state, so a run can be replayed.',
        ],
      },
    ],
  },
  {
    id: 'lake-tide',
    title: ['Lake', 'Tide'],
    name: 'Lake Tide',
    line: 'Vessel data, connected and ranked',
    where: 'Champion Infometrics',
    blurb: 'A maritime data platform with vessel data import, a knowledge graph and route ranking. I integrated the Jev decision model into it.',
    tools: ['Jev', 'Knowledge graphs', 'Data import'],
    steps: [
      { title: 'Vessel records come aboard', text: 'It starts with the import: rows of vessel data arrive and land in one platform.' },
      { title: 'The records find each other', text: 'A knowledge graph links the vessel data, so a question can follow the connections.' },
      { title: 'Routes get matched and ranked', text: 'The platform compares route options and puts them in order.' },
    ],
  },
  {
    id: 'knowledge-graph',
    title: ['Knowledge', 'graph', 'pipeline'],
    name: 'Knowledge graph pipeline',
    line: 'Documents become a graph that knows time',
    where: 'Champion Infometrics',
    blurb: 'A pipeline that reads unstructured text, finds the things it mentions and loads them into a temporal graph.',
    tools: ['Python', 'Neo4j', 'Graphiti', 'LLMs', 'Knowledge graphs'],
    steps: [
      { title: 'Long text is cut into chunks', text: 'Unstructured documents are split into pieces that a language model can read one at a time.' },
      { title: 'A model pulls out typed entities', text: 'If a chunk comes back broken, the pipeline extracts it again, so source content isn’t lost.' },
      { title: 'The graph remembers when', text: 'Everything loads into a temporal graph in Neo4j through Graphiti, so facts carry a time as well as a connection.' },
    ],
  },
  {
    id: 'rag-assistant',
    title: ['An assistant', 'that cites', 'its sources'],
    name: 'RAG website assistant',
    line: 'Answers visitors from the site itself',
    where: 'Champion Infometrics',
    blurb: 'A chatbot that reads a company’s website and answers visitors from it, with the sources attached.',
    tools: ['RAG', 'Embeddings', 'PostgreSQL', 'Vector search (pgvector)', 'Python'],
    steps: [
      { title: 'It reads the website', text: 'The assistant crawls the pages and collects their content.' },
      { title: 'Meaning becomes position', text: 'Each passage is stored as an embedding in PostgreSQL with pgvector. Passages about the same thing sit close together.' },
      {
        title: 'A question finds its neighbours',
        text: 'The closest passages are pulled out and the answer cites them. ',
        more: ['It also captures leads, hands a chat over to a person, and installs on Windows and Linux.'],
      },
    ],
  },
  {
    id: 'scraping',
    title: ['Scrapers', 'that pick up', 'where they', 'stopped'],
    name: 'Resumable scraping pipelines',
    line: 'Career pages in, clean datasets out',
    where: 'Champion Infometrics',
    blurb: 'Python ingestion pipelines that collect job postings from career pages, check the company behind each one and export clean datasets.',
    tools: ['Python', 'Playwright', 'Data pipelines', 'LLMs'],
    steps: [
      {
        title: 'An interrupted run just resumes',
        text: 'Pages are read concurrently and progress is saved, so nothing is fetched twice.',
      },
      {
        title: '11.2 seconds down to 6.4',
        text: 'Blocking heavy resources cut the median page load on a 20-page benchmark. Both windows here load in real time.',
        more: ['I also integrated blog scraping for B2B datasets.'],
      },
    ],
  },
  {
    id: 'food-delivery',
    title: ['Food delivery', 'ETL on', 'Google Cloud'],
    name: 'GCP ETL for food delivery',
    line: 'A daily batch pipeline, end to end',
    where: 'Project',
    blurb: 'A batch pipeline that takes daily order files from landing to report with no manual step.',
    tools: ['GCP', 'Apache Airflow', 'Cloud Composer', 'Dataflow', 'Apache Beam', 'BigQuery', 'Cloud Storage', 'Looker', 'Python'],
    steps: [
      { title: 'A file lands and the DAG wakes up', text: 'Airflow on Cloud Composer watches Cloud Storage for new order files and triggers the Dataflow job.' },
      { title: 'Orders split by status', text: 'Apache Beam transforms the orders and sends each status down its own branch.' },
      { title: 'One partition per day', text: 'Partitioned BigQuery tables mean the daily Looker report reads only the day it needs.' },
    ],
  },
  {
    id: 'gcp-architecture',
    title: ['Choosing', 'the right', 'service'],
    name: 'GCP data architecture',
    line: 'Batch and streaming, each on its own path',
    where: 'Project',
    blurb: 'A batch and streaming design on Google Cloud that matches each workload to the service built for it, with least privilege IAM and data lifecycle rules.',
    tools: ['GCP', 'Pub/Sub', 'Dataflow', 'Dataproc', 'Apache Spark', 'Bigtable', 'BigQuery', 'Cloud Storage'],
    steps: [
      { title: 'Events that can’t wait', text: 'Pub/Sub takes the stream, Dataflow processes it, and BigQuery keeps it ready for analysis.' },
      { title: 'Big files that can', text: 'Cloud Storage holds the batch, and Spark on Dataproc handles the heavy transforms.' },
      { title: 'Single rows, right now', text: 'Bigtable serves the workloads that need one key back fast.' },
    ],
  },
  {
    id: 'attribution',
    title: ['Which channel', 'earned the', 'sale?'],
    name: 'Marketing attribution suite',
    line: 'From scattered touches to CAC, LTV and ROAS',
    where: 'Project, Jan to Aug 2025',
    blurb: 'A marketing analytics pipeline that turns CRM and campaign data into numbers a team can plan with.',
    tools: ['dbt', 'Snowflake', 'SQL', 'Python', 'Power BI', 'Data quality'],
    steps: [
      { title: 'Touches become journeys', text: 'Ads, email and search each leave a trace. The pipeline lines them up by customer.' },
      { title: 'Every layer is tested', text: 'dbt models on Snowflake run automated data quality tests, so a bad row stops before it reaches a report.' },
      { title: 'Three numbers people use', text: 'Power BI dashboards track acquisition cost, lifetime value and return on ad spend.' },
    ],
  },
  {
    id: 'warehouse',
    title: ['Bronze,', 'silver,', 'gold'],
    name: 'Data warehouse',
    line: 'CRM and ERP data in one star schema',
    where: 'Project, Jan to Jun 2024',
    blurb: 'A SQL Server warehouse that takes CRM and ERP data through three layers until it’s ready for the business.',
    tools: ['SQL Server', 'T-SQL', 'SQL', 'Data modeling', 'ETL / ELT'],
    steps: [
      { title: 'Bronze keeps it raw', text: 'CRM and ERP extracts load exactly as they arrive.' },
      { title: 'Silver makes it agree', text: 'T-SQL stored procedures clean the data and bring both systems to one standard.' },
      { title: 'Gold answers questions', text: 'A star schema puts sales between customers and products, so queries stay quick.' },
    ],
  },
];

/** Straight to the parts that show the most, for a reader with two minutes. */
export const shortcuts = [['SQL on real rows', 'warehouse-sql'], ['A daily pipeline’s design', 'food-delivery-design'], ['What one model call goes through', 'champoracle-design'], ['Answers with sources', 'rag-assistant-design']];

export const experience = [
  {
    company: 'Champion Infometrics',
    title: 'Jr. AI Developer',
    dates: 'Jun 2026 to now',
    points: [
      'Built an autonomous campaign optimizer for ChampOracle that scores emails, tests them on a simulated buying committee, fixes objections and retests.',
      'Built platform controls for the Jev decision model, from schema validation and retries to budget caps, with 12 of 12 live feature checks passed.',
      'Integrated Jev into Lake Tide, a maritime data platform.',
      'Built concurrent, resumable ingestion pipelines that scrape job postings, verify the company and export clean datasets.',
      'Engineered a knowledge graph pipeline with LLM entity extraction into Neo4j, and a RAG pipeline on pgvector that cites its sources.',
    ],
  },
  {
    company: 'Corizo',
    title: 'Data Engineer',
    dates: 'Jan 2024 to Feb 2026',
    points: [
      'Built ETL and ELT pipelines with Python, SQL and Airflow that load data from multiple sources into cloud data warehouses.',
      'Designed PostgreSQL pipelines that join CRM, ad spend and conversion data into one customer journey table.',
      'Automated validation and reconciliation, which raised accuracy by 20% and saved 300+ hours a year.',
      'Created shared SQL views that feed both Power BI dashboards and weekly reports, so the figures match.',
    ],
  },
];

/** Skills used at Corizo, for the skills section. Same spelling as below. */
export const corizoTools = ['Python', 'SQL', 'ETL / ELT', 'Data pipelines', 'Apache Airflow', 'PostgreSQL', 'Data quality', 'Data warehousing', 'Power BI'];

/** A skill that matches a project’s `tools` becomes a button that shows where it was used. */
export const skills = [
  {
    group: 'Strong',
    items: [
      'Python', 'SQL', 'ETL / ELT', 'Data pipelines', 'Apache Airflow', 'GCP', 'BigQuery', 'Dataflow', 'Cloud Composer', 'Pub/Sub',
      'Cloud Storage', 'Data warehousing', 'Data modeling', 'Data quality', 'dbt', 'Snowflake', 'PostgreSQL', 'LLMs', 'Jev', 'RAG',
      'Embeddings', 'Vector search (pgvector)', 'Knowledge graphs', 'Neo4j',
    ],
  },
  {
    group: 'Experienced',
    items: [
      'Apache Spark', 'PySpark', 'Apache Beam', 'Dataproc', 'Bigtable', 'Databricks', 'Hadoop / HDFS', 'Hive', 'SQL Server', 'T-SQL',
      'MongoDB', 'REST APIs', 'FastAPI', 'Flask', 'Vue 3', 'Docker', 'Kubernetes (GKE)', 'Terraform', 'CI/CD', 'Git', 'pytest',
      'Azure (Data Factory, Synapse)', 'AWS', 'Power BI', 'Tableau', 'Looker',
    ],
  },
];

export const certifications = [
  ['Professional Data Engineer', 'Google Cloud'],
  ['Professional Machine Learning Engineer', 'Google Cloud'],
  ['Power BI Data Analyst, PL-300', 'Microsoft'],
  ['Data Analyst Professional Certificate', 'IBM, on Coursera'],
];

export const education = {
  degree: 'B.E. Information Technology',
  school: 'Saveetha School of Engineering, Chennai',
  dates: 'Sept 2021 to Nov 2025',
  grade: 'GPA 8.50 / 10',
};

export const contact = {
  title: ['Have data', 'that should be', 'doing more?'],
  text: 'Write to me about data engineering, AI pipelines or a role on your team.',
};
