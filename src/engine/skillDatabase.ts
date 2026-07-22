// ═══════════════════════════════════════════════════════════════════════════════
// SKILL DATABASE — Production-Grade Technology Knowledge Base
// ═══════════════════════════════════════════════════════════════════════════════

/** Skill alias map: canonical name → all known aliases (lowercase) */
export const SKILL_ALIASES: Record<string, string[]> = {
  // ── Programming Languages ──
  'JavaScript': ['javascript', 'js', 'ecmascript', 'es6', 'es6+', 'es2015', 'es2020', 'vanilla js', 'vanilla javascript'],
  'TypeScript': ['typescript', 'ts', 'type script'],
  'Python': ['python', 'python3', 'python 3', 'py', 'cpython'],
  'Java': ['java', 'java8', 'java 8', 'java11', 'java 11', 'java17', 'java 17', 'java 21', 'core java', 'advanced java', 'j2se', 'j2ee', 'jdk'],
  'Kotlin': ['kotlin', 'kt', 'kotlin/jvm', 'kotlin jvm', 'kotlin android'],
  'C++': ['c++', 'cpp', 'c plus plus', 'cplusplus'],
  'C': ['c language', 'c programming', 'ansi c', 'gnu c'],
  'C#': ['c#', 'csharp', 'c sharp', 'c-sharp'],
  'Go': ['go', 'golang', 'go lang', 'go language'],
  'Rust': ['rust', 'rust lang', 'rustlang'],
  'Swift': ['swift', 'swift ui', 'swiftui', 'swift language'],
  'Ruby': ['ruby', 'ruby language'],
  'PHP': ['php', 'php7', 'php8', 'php 7', 'php 8'],
  'Dart': ['dart', 'dart language', 'dart lang'],
  'Scala': ['scala'],
  'R': ['r language', 'r programming', 'r studio', 'rstudio'],
  'Perl': ['perl'],
  'Lua': ['lua'],
  'Objective-C': ['objective-c', 'objective c', 'objc', 'obj-c'],
  'Assembly': ['assembly', 'asm', 'assembly language'],
  'MATLAB': ['matlab', 'mat lab'],
  'Shell Scripting': ['shell', 'bash', 'sh', 'zsh', 'shell scripting', 'bash scripting', 'shell script'],
  'SQL': ['sql', 'structured query language', 'sql queries', 'sql query'],
  'PL/SQL': ['pl/sql', 'plsql', 'pl sql'],
  'Groovy': ['groovy'],
  'Haskell': ['haskell'],
  'Elixir': ['elixir'],
  'Clojure': ['clojure'],

  // ── Frontend Frameworks & Libraries ──
  'React': ['react', 'reactjs', 'react.js', 'react js', 'react 18', 'react hooks', 'react router', 'react dom', 'reactdom'],
  'Angular': ['angular', 'angularjs', 'angular.js', 'angular js', 'angular 2', 'angular 15', 'angular 16', 'angular 17'],
  'Vue.js': ['vue', 'vuejs', 'vue.js', 'vue js', 'vue 3', 'vue3', 'vuex', 'vue router'],
  'Next.js': ['next.js', 'nextjs', 'next js', 'next 13', 'next 14', 'next.js 14'],
  'Nuxt.js': ['nuxt', 'nuxtjs', 'nuxt.js', 'nuxt js'],
  'Svelte': ['svelte', 'sveltejs', 'sveltekit', 'svelte kit'],
  'Redux': ['redux', 'redux toolkit', 'rtk', 'react redux', 'redux saga', 'redux thunk'],
  'jQuery': ['jquery', 'j query'],
  'Tailwind CSS': ['tailwind', 'tailwindcss', 'tailwind css'],
  'Bootstrap': ['bootstrap', 'bootstrap 5', 'bootstrap5', 'twitter bootstrap'],
  'Material UI': ['material ui', 'mui', 'material-ui', 'material design ui'],
  'Chakra UI': ['chakra', 'chakra ui', 'chakraui'],
  'Styled Components': ['styled components', 'styled-components', 'css-in-js'],
  'Webpack': ['webpack', 'web pack'],
  'Vite': ['vite', 'vitejs', 'vite.js'],
  'Sass': ['sass', 'scss', 'sass/scss'],
  'Less': ['less', 'less css', 'lesscss'],

  // ── Backend Frameworks ──
  'Node.js': ['node', 'nodejs', 'node.js', 'node js'],
  'Express': ['express', 'expressjs', 'express.js', 'express js'],
  'Spring Boot': ['spring boot', 'springboot', 'spring-boot', 'spring framework', 'spring'],
  'Django': ['django', 'django rest', 'django rest framework', 'drf'],
  'Flask': ['flask', 'flask api'],
  'FastAPI': ['fastapi', 'fast api', 'fast-api'],
  'Ruby on Rails': ['rails', 'ruby on rails', 'ror'],
  'Laravel': ['laravel', 'laravel php'],
  'ASP.NET': ['asp.net', 'aspnet', 'asp.net core', 'aspnet core', '.net', 'dotnet', '.net core', 'dotnet core'],
  'Nest.js': ['nestjs', 'nest.js', 'nest js'],
  'Gin': ['gin', 'gin framework', 'gin-gonic'],
  'Fiber': ['fiber', 'gofiber'],
  'Actix': ['actix', 'actix-web'],
  'Hibernate': ['hibernate', 'jpa', 'java persistence api', 'hibernate orm'],
  'Maven': ['maven', 'apache maven', 'mvn'],
  'Gradle': ['gradle', 'gradle build', 'gradle kotlin dsl'],

  // ── Android / Mobile ──
  'Android SDK': ['android sdk', 'android', 'android development', 'android app', 'android studio', 'android framework', 'android platform'],
  'Jetpack Compose': ['jetpack compose', 'compose', 'compose ui', 'android compose', 'jetpack', 'compose material', 'compose navigation', 'material3 compose'],
  'Android Jetpack': ['android jetpack', 'jetpack libraries', 'jetpack components'],
  'Room Database': ['room', 'room database', 'room db', 'room persistence', 'android room', 'room orm'],
  'Retrofit': ['retrofit', 'retrofit2', 'retrofit 2', 'retrofit api'],
  'Coroutines': ['coroutines', 'kotlin coroutines', 'coroutine', 'kotlinx coroutines', 'async coroutines', 'suspend functions'],
  'Flow': ['kotlin flow', 'flow', 'stateflow', 'sharedflow', 'state flow', 'shared flow', 'cold flow'],
  'Dagger Hilt': ['hilt', 'dagger hilt', 'dagger', 'dagger2', 'dagger 2', 'dependency injection android', 'hilt android', 'hilt di'],
  'MVVM': ['mvvm', 'model view viewmodel', 'model-view-viewmodel', 'viewmodel', 'view model', 'android architecture'],
  'LiveData': ['livedata', 'live data', 'mutable live data', 'mutablelivedata'],
  'Navigation Component': ['navigation component', 'android navigation', 'nav component', 'jetpack navigation', 'navigation graph', 'nav graph', 'compose navigation'],
  'WorkManager': ['workmanager', 'work manager', 'android workmanager'],
  'Data Binding': ['data binding', 'databinding', 'view binding', 'viewbinding'],
  'Material Design': ['material design', 'material 3', 'material3', 'material components', 'material you', 'md3'],
  'React Native': ['react native', 'react-native', 'rn'],
  'Flutter': ['flutter', 'flutter sdk', 'flutter dart'],
  'Kotlin Multiplatform': ['kotlin multiplatform', 'kmp', 'kmm', 'kotlin multiplatform mobile'],
  'SQLite': ['sqlite', 'sqlite3', 'sqlite database'],
  'Play Store': ['play store', 'google play', 'play console', 'app publishing', 'google play store'],

  // ── Databases ──
  'MySQL': ['mysql', 'my sql'],
  'PostgreSQL': ['postgresql', 'postgres', 'psql', 'pg'],
  'MongoDB': ['mongodb', 'mongo', 'mongo db', 'mongoose'],
  'Redis': ['redis', 'redis cache'],
  'Firebase': ['firebase', 'firebase realtime', 'firebase auth', 'firebase firestore', 'firestore', 'firebase cloud messaging', 'fcm', 'firebase database'],
  'DynamoDB': ['dynamodb', 'dynamo db', 'amazon dynamodb', 'aws dynamodb'],
  'Cassandra': ['cassandra', 'apache cassandra'],
  'Elasticsearch': ['elasticsearch', 'elastic search', 'elastic', 'elk'],
  'Oracle Database': ['oracle', 'oracle db', 'oracle database', 'oracle sql'],
  'SQL Server': ['sql server', 'mssql', 'ms sql', 'microsoft sql server', 'tsql', 't-sql'],
  'Neo4j': ['neo4j', 'neo 4j', 'graph database'],
  'CouchDB': ['couchdb', 'couch db', 'apache couchdb'],
  'MariaDB': ['mariadb', 'maria db'],
  'Supabase': ['supabase'],

  // ── Cloud Platforms ──
  'AWS': ['aws', 'amazon web services', 'amazon cloud', 'ec2', 's3', 'lambda', 'aws lambda', 'cloudformation', 'aws ec2', 'aws s3'],
  'Azure': ['azure', 'microsoft azure', 'ms azure', 'azure cloud', 'azure devops'],
  'Google Cloud': ['gcp', 'google cloud', 'google cloud platform', 'cloud functions'],
  'Heroku': ['heroku'],
  'Vercel': ['vercel'],
  'Netlify': ['netlify'],
  'DigitalOcean': ['digitalocean', 'digital ocean'],

  // ── DevOps & Infrastructure ──
  'Docker': ['docker', 'dockerfile', 'docker-compose', 'docker compose', 'containerization', 'containers'],
  'Kubernetes': ['kubernetes', 'k8s', 'kubectl', 'k8', 'kube'],
  'Terraform': ['terraform', 'tf', 'infrastructure as code', 'iac', 'hcl'],
  'Jenkins': ['jenkins', 'jenkins ci', 'jenkins pipeline'],
  'GitHub Actions': ['github actions', 'gh actions'],
  'GitLab CI': ['gitlab ci', 'gitlab ci/cd', 'gitlab-ci'],
  'CI/CD': ['ci/cd', 'ci cd', 'cicd', 'continuous integration', 'continuous deployment', 'continuous delivery', 'pipeline'],
  'Ansible': ['ansible', 'ansible playbook'],
  'Prometheus': ['prometheus', 'prometheus monitoring'],
  'Grafana': ['grafana', 'grafana dashboard'],
  'Nginx': ['nginx', 'nginx server', 'reverse proxy'],
  'Apache': ['apache', 'apache server', 'httpd', 'apache httpd'],
  'Linux': ['linux', 'ubuntu', 'centos', 'debian', 'redhat', 'red hat', 'rhel', 'fedora', 'linux administration', 'linux server'],
  'Git': ['git', 'git version control', 'version control'],
  'GitHub': ['github', 'git hub'],
  'GitLab': ['gitlab', 'git lab'],
  'Bitbucket': ['bitbucket', 'bit bucket'],

  // ── APIs & Communication ──
  'REST API': ['rest', 'rest api', 'restful', 'restful api', 'rest apis', 'restful apis', 'rest services', 'restful services', 'rest architecture', 'rest endpoints'],
  'GraphQL': ['graphql', 'graph ql', 'gql', 'apollo graphql'],
  'gRPC': ['grpc', 'g-rpc', 'grpc api'],
  'WebSocket': ['websocket', 'websockets', 'web socket', 'socket.io', 'socketio'],
  'Kafka': ['kafka', 'apache kafka', 'kafka streams'],
  'RabbitMQ': ['rabbitmq', 'rabbit mq', 'amqp'],
  'Microservices': ['microservices', 'micro services', 'microservice', 'microservice architecture', 'micro-services'],

  // ── AI / ML ──
  'Machine Learning': ['machine learning', 'ml', 'supervised learning', 'unsupervised learning', 'classification', 'regression'],
  'Deep Learning': ['deep learning', 'dl', 'neural networks', 'neural network', 'ann', 'cnn', 'rnn', 'lstm'],
  'TensorFlow': ['tensorflow', 'tensor flow', 'tf', 'tensorflow 2', 'tf2'],
  'PyTorch': ['pytorch', 'py torch', 'torch'],
  'Scikit-learn': ['scikit-learn', 'sklearn', 'scikit learn'],
  'Pandas': ['pandas', 'pd'],
  'NumPy': ['numpy', 'np'],
  'NLP': ['nlp', 'natural language processing', 'text mining', 'text analytics', 'sentiment analysis'],
  'Computer Vision': ['computer vision', 'cv', 'image processing', 'image recognition', 'object detection', 'opencv'],
  'LLM': ['llm', 'large language model', 'large language models', 'gpt', 'chatgpt', 'openai', 'generative ai', 'gen ai'],
  'LangChain': ['langchain', 'lang chain'],
  'MLOps': ['mlops', 'ml ops', 'ml pipeline', 'model deployment'],
  'Hugging Face': ['hugging face', 'huggingface', 'transformers'],
  'Keras': ['keras'],
  'Data Visualization': ['data visualization', 'data viz', 'tableau', 'power bi', 'powerbi', 'matplotlib', 'seaborn', 'plotly', 'd3.js', 'd3'],
  'Statistics': ['statistics', 'statistical analysis', 'probability', 'hypothesis testing', 'bayesian'],
  'Feature Engineering': ['feature engineering', 'feature selection', 'feature extraction'],

  // ── Testing ──
  'Jest': ['jest', 'jestjs'],
  'JUnit': ['junit', 'junit5', 'junit 5'],
  'Selenium': ['selenium', 'selenium webdriver'],
  'Cypress': ['cypress', 'cypress.io'],
  'Playwright': ['playwright'],
  'Mocha': ['mocha', 'mochajs'],
  'PyTest': ['pytest', 'py test'],
  'Espresso': ['espresso', 'android espresso', 'espresso testing'],
  'Unit Testing': ['unit testing', 'unit test', 'unit tests', 'tdd', 'test driven development'],
  'Integration Testing': ['integration testing', 'integration test'],
  'End-to-End Testing': ['e2e', 'e2e testing', 'end to end testing', 'end-to-end'],

  // ── Security ──
  'Cybersecurity': ['cybersecurity', 'cyber security', 'information security', 'infosec'],
  'Penetration Testing': ['penetration testing', 'pentest', 'pen test', 'ethical hacking'],
  'SIEM': ['siem', 'splunk', 'security information'],
  'Wireshark': ['wireshark', 'packet analysis'],
  'Metasploit': ['metasploit'],
  'Cryptography': ['cryptography', 'encryption', 'decryption', 'aes', 'rsa', 'ssl', 'tls', 'https'],
  'IAM': ['iam', 'identity and access management', 'identity management', 'access control'],
  'OAuth': ['oauth', 'oauth2', 'oauth 2.0', 'openid', 'openid connect'],
  'JWT': ['jwt', 'json web token', 'json web tokens'],

  // ── Data Engineering ──
  'Apache Spark': ['spark', 'apache spark', 'pyspark'],
  'Hadoop': ['hadoop', 'hdfs', 'mapreduce', 'map reduce'],
  'Airflow': ['airflow', 'apache airflow'],
  'ETL': ['etl', 'extract transform load', 'data pipeline', 'data pipelines'],
  'Data Warehousing': ['data warehouse', 'data warehousing', 'snowflake', 'redshift', 'bigquery', 'big query'],

  // ── Architecture & Patterns ──
  'System Design': ['system design', 'systems design', 'high level design', 'hld', 'low level design', 'lld', 'scalability', 'distributed systems'],
  'Design Patterns': ['design patterns', 'singleton', 'factory pattern', 'observer pattern', 'strategy pattern', 'solid principles', 'solid'],
  'OOP': ['oop', 'object oriented programming', 'object-oriented', 'oops', 'encapsulation', 'inheritance', 'polymorphism', 'abstraction'],
  'Data Structures': ['data structures', 'dsa', 'data structure', 'arrays', 'linked list', 'linked lists', 'trees', 'graphs', 'hash map', 'hashmap', 'heap', 'stack', 'queue'],
  'Algorithms': ['algorithms', 'algorithm', 'sorting', 'searching', 'dynamic programming', 'dp', 'greedy', 'binary search', 'bfs', 'dfs', 'recursion'],
  'Agile': ['agile', 'scrum', 'kanban', 'sprint', 'agile methodology', 'scrum master'],
  'Clean Architecture': ['clean architecture', 'clean code', 'uncle bob', 'hexagonal architecture'],

  // ── Product & Management ──
  'Jira': ['jira', 'atlassian jira'],
  'Confluence': ['confluence'],
  'Figma': ['figma', 'figma design'],
  'Postman': ['postman', 'postman api'],
  'Swagger': ['swagger', 'openapi', 'open api', 'api documentation'],
  'A/B Testing': ['a/b testing', 'ab testing', 'split testing'],
  'Product Analytics': ['product analytics', 'mixpanel', 'amplitude', 'google analytics'],
};

/** Build a reverse lookup: lowercase alias → canonical skill name */
export function buildAliasIndex(): Map<string, string> {
  const index = new Map<string, string>();
  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    for (const alias of aliases) {
      index.set(alias.toLowerCase(), canonical);
    }
    index.set(canonical.toLowerCase(), canonical);
  }
  return index;
}

export const ALIAS_INDEX = buildAliasIndex();

// ── Skill categories for grouping in reports ──
export type SkillCategory =
  | 'language' | 'frontend' | 'backend' | 'mobile' | 'database'
  | 'cloud' | 'devops' | 'ai_ml' | 'testing' | 'security'
  | 'data' | 'architecture' | 'tools' | 'soft_skills';

export const SKILL_CATEGORIES: Record<string, SkillCategory> = {
  'JavaScript': 'language', 'TypeScript': 'language', 'Python': 'language', 'Java': 'language',
  'Kotlin': 'language', 'C++': 'language', 'C': 'language', 'C#': 'language', 'Go': 'language',
  'Rust': 'language', 'Swift': 'language', 'Ruby': 'language', 'PHP': 'language', 'Dart': 'language',
  'Scala': 'language', 'R': 'language', 'SQL': 'language', 'Shell Scripting': 'language',
  'React': 'frontend', 'Angular': 'frontend', 'Vue.js': 'frontend', 'Next.js': 'frontend',
  'Svelte': 'frontend', 'Redux': 'frontend', 'Tailwind CSS': 'frontend', 'Bootstrap': 'frontend',
  'Material UI': 'frontend', 'Webpack': 'frontend', 'Vite': 'frontend', 'Sass': 'frontend',
  'HTML': 'frontend', 'CSS': 'frontend',
  'Node.js': 'backend', 'Express': 'backend', 'Spring Boot': 'backend', 'Django': 'backend',
  'Flask': 'backend', 'FastAPI': 'backend', 'Ruby on Rails': 'backend', 'Laravel': 'backend',
  'ASP.NET': 'backend', 'Nest.js': 'backend', 'Hibernate': 'backend', 'Maven': 'backend', 'Gradle': 'backend',
  'Android SDK': 'mobile', 'Jetpack Compose': 'mobile', 'Room Database': 'mobile', 'Retrofit': 'mobile',
  'Coroutines': 'mobile', 'Flow': 'mobile', 'Dagger Hilt': 'mobile', 'MVVM': 'mobile',
  'LiveData': 'mobile', 'Navigation Component': 'mobile', 'Material Design': 'mobile',
  'React Native': 'mobile', 'Flutter': 'mobile', 'Kotlin Multiplatform': 'mobile', 'SQLite': 'mobile',
  'MySQL': 'database', 'PostgreSQL': 'database', 'MongoDB': 'database', 'Redis': 'database',
  'Firebase': 'database', 'DynamoDB': 'database', 'Elasticsearch': 'database', 'Oracle Database': 'database',
  'SQL Server': 'database', 'Cassandra': 'database',
  'AWS': 'cloud', 'Azure': 'cloud', 'Google Cloud': 'cloud', 'Heroku': 'cloud', 'Vercel': 'cloud',
  'Docker': 'devops', 'Kubernetes': 'devops', 'Terraform': 'devops', 'Jenkins': 'devops',
  'GitHub Actions': 'devops', 'CI/CD': 'devops', 'Ansible': 'devops', 'Prometheus': 'devops',
  'Grafana': 'devops', 'Linux': 'devops', 'Git': 'devops', 'Nginx': 'devops',
  'Machine Learning': 'ai_ml', 'Deep Learning': 'ai_ml', 'TensorFlow': 'ai_ml', 'PyTorch': 'ai_ml',
  'NLP': 'ai_ml', 'Computer Vision': 'ai_ml', 'LLM': 'ai_ml', 'LangChain': 'ai_ml',
  'Scikit-learn': 'ai_ml', 'Pandas': 'ai_ml', 'NumPy': 'ai_ml', 'MLOps': 'ai_ml',
  'Statistics': 'ai_ml', 'Data Visualization': 'ai_ml',
  'Jest': 'testing', 'JUnit': 'testing', 'Selenium': 'testing', 'Cypress': 'testing',
  'Playwright': 'testing', 'PyTest': 'testing', 'Espresso': 'testing', 'Unit Testing': 'testing',
  'Cybersecurity': 'security', 'Penetration Testing': 'security', 'SIEM': 'security',
  'Cryptography': 'security', 'IAM': 'security', 'OAuth': 'security', 'JWT': 'security',
  'System Design': 'architecture', 'Design Patterns': 'architecture', 'OOP': 'architecture',
  'Data Structures': 'architecture', 'Algorithms': 'architecture', 'Agile': 'architecture',
  'Microservices': 'architecture', 'Clean Architecture': 'architecture',
  'Apache Spark': 'data', 'Hadoop': 'data', 'Airflow': 'data', 'ETL': 'data',
  'Data Warehousing': 'data',
  'Jira': 'tools', 'Postman': 'tools', 'Figma': 'tools', 'Swagger': 'tools',
  'REST API': 'tools', 'GraphQL': 'tools', 'gRPC': 'tools',
};
