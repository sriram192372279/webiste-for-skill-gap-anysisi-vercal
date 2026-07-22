import type { Company } from '../types';

export const COMPANIES: Company[] = [
  {
    id: 'google',
    name: 'Google',
    logo: '🔵',
    color: '#4285F4',
    industry: 'Consumer Tech & Cloud AI',
    headquarters: 'Mountain View, CA (USA) / Bengaluru (India)',
    employeeCount: '180,000+',
    keyProducts: ['Google Search', 'YouTube', 'Google Cloud (GCP)', 'Android', 'TensorFlow', 'Gemini AI'],
    avgCtcFresher: '₹18L - ₹25L PA',
    avgCtcExperienced: '₹35L - ₹75L+ PA',
    overview: 'Global technology leader known for search, cloud, AI, and innovative products serving billions worldwide.',
    technologies: ['Go', 'C++', 'Python', 'Java', 'Kubernetes', 'TensorFlow', 'BigQuery', 'Spanner'],
    culture: ['Innovation-first', 'Open culture', '20% personal projects', 'Data-driven decisions', 'Psychological safety'],
    salaryRange: { min: 1800000, max: 4500000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS or related', '7.5+ CGPA', 'Strong DSA & System Design', 'Competitive programming exposure'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.6, workLifeBalance: 4.5, careerGrowth: 4.6, culture: 4.7 },
    interviewPrepTips: [
      'Master LeetCode Hard graph algorithms and dynamic programming.',
      'Always clarify edge cases and communicate your thoughts out loud before coding.',
      'Practice Googleyness behavioral scenarios using the STAR framework.'
    ],
    rejectionMistakes: [
      'Jumping into code without analyzing time & space complexity.',
      'Failing to handle null/boundary inputs in live coding.',
      'Giving superficial answers during the Googleyness behavioral round.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Assessment', duration: '90 mins', difficulty: 'Hard', description: '2 LeetCode Medium/Hard algorithmic DSA challenges.', tips: ['Practice dynamic programming and graphs', 'Ensure clean O(N log N) or O(N) complexity'], commonMistakes: ['Failing edge cases', 'Slow execution speed'] },
      { round: 2, name: 'Round 2: Technical Telephonic Interview', duration: '45 mins', difficulty: 'Hard', description: 'Data structures live problem solving with Google engineer.', tips: ['Communicate thought process', 'Write modular clean code'], commonMistakes: ['Silence while thinking', 'Unoptimized space usage'] },
      { round: 3, name: 'Round 3: Onsite Tech Round 1 (DSA)', duration: '45 mins', difficulty: 'Very Hard', description: 'Advanced graph, tree, or string manipulation problem.', tips: ['Test code manually with sample inputs', 'Propose multiple approaches'], commonMistakes: ['Brute force solution only'] },
      { round: 4, name: 'Round 4: Onsite Tech Round 2 (System Design)', duration: '45 mins', difficulty: 'Very Hard', description: 'High scale distributed system design (e.g., URL Shortener, Web Crawler).', tips: ['Define functional and non-functional requirements early', 'Discuss storage & bandwidth estimates'], commonMistakes: ['Overlooking single point of failure'] },
      { round: 5, name: 'Round 5: HR & Googleyness', duration: '45 mins', difficulty: 'Medium', description: 'Behavioral evaluation of culture fit, collaboration, and adaptive learning.', tips: ['Use STAR framework', 'Show empathy and leadership'], commonMistakes: ['Sounding arrogant or rehearsed'] }
    ]
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    logo: '🟦',
    color: '#00A4EF',
    industry: 'Enterprise Software & Cloud',
    headquarters: 'Redmond, WA (USA) / Hyderabad & Bengaluru (India)',
    employeeCount: '220,000+',
    keyProducts: ['Windows OS', 'Microsoft 365', 'Azure Cloud', 'LinkedIn', 'GitHub', 'Xbox'],
    avgCtcFresher: '₹15L - ₹22L PA',
    avgCtcExperienced: '₹30L - ₹65L+ PA',
    overview: 'Enterprise software giant powering productivity, cloud (Azure), gaming, and AI globally.',
    technologies: ['C#', '.NET', 'Azure', 'TypeScript', 'Python', 'Rust', 'CosmosDB', 'Power Platform'],
    culture: ['Growth mindset', 'Inclusive culture', 'Work-life balance', 'Hybrid work', 'Diversity focus'],
    salaryRange: { min: 1500000, max: 4000000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS/IT/ECE', '7.0+ CGPA', 'Strong problem solving', 'Good communication'],
    difficulty: 'Hard',
    ratings: { overall: 4.5, workLifeBalance: 4.6, careerGrowth: 4.4, culture: 4.5 },
    interviewPrepTips: [
      'Focus on OOP design patterns, SOLID principles, and data structures.',
      'Be prepared to answer low-level design (LLD) questions clearly.',
      'Show continuous learning mindset during AA (As-If) executive interview.'
    ],
    rejectionMistakes: [
      'Weak foundational CS knowledge (Memory management, OS threads, DB locking).',
      'Inability to write clean, production-ready code with unit test considerations.',
      'Lack of awareness about Azure cloud services.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Screening Assessment', duration: '75 mins', difficulty: 'Medium', description: 'Basic coding problems, CS fundamentals, and mathematical aptitude.', tips: ['Brush up on OOPS and DBMS basics', 'Solve arrays and strings fast'], commonMistakes: ['Rushing without checking constraints'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (DSA)', duration: '60 mins', difficulty: 'Hard', description: 'Systematic algorithmic programming with 2 core DSA questions.', tips: ['Practice trees, linked lists, and DP', 'Write clean code'], commonMistakes: ['Syntax errors under time pressure'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (LLD & Systems)', duration: '60 mins', difficulty: 'Hard', description: 'Object-oriented design (e.g., Design Parking Lot, Elevator System).', tips: ['Use SOLID principles', 'Draw clear UML class diagrams'], commonMistakes: ['Coupling classes tightly'] },
      { round: 4, name: 'Round 4: AA (As-If / Executive) Interview', duration: '45 mins', difficulty: 'Medium', description: 'Behavioral, culture fit, and architectural vision check with Senior Director.', tips: ['Demonstrate growth mindset stories', 'Explain career vision'], commonMistakes: ['Rigid mindset'] }
    ]
  },
  {
    id: 'amazon',
    name: 'Amazon',
    logo: '🟠',
    color: '#FF9900',
    industry: 'E-Commerce & Cloud Infrastructure',
    headquarters: 'Seattle, WA (USA) / Hyderabad & Bengaluru (India)',
    employeeCount: '1,500,000+',
    keyProducts: ['Amazon E-Commerce', 'AWS Cloud Services', 'Prime Video', 'Alexa', 'Kindle'],
    avgCtcFresher: '₹14L - ₹28L PA',
    avgCtcExperienced: '₹28L - ₹60L+ PA',
    overview: 'E-commerce and cloud computing giant with AWS being world\'s leading cloud platform.',
    technologies: ['Java', 'Python', 'AWS', 'DynamoDB', 'Lambda', 'Kafka', 'React', 'Ruby'],
    culture: ['Leadership Principles', 'Customer obsession', 'Ownership', 'Bias for action', 'High bar'],
    salaryRange: { min: 1200000, max: 3500000, currency: 'INR' },
    eligibility: ['B.Tech any branch', '6.5+ CGPA', 'Strong LP alignment', 'Analytical problem solving'],
    difficulty: 'Hard',
    ratings: { overall: 4.2, workLifeBalance: 3.8, careerGrowth: 4.5, culture: 4.1 },
    interviewPrepTips: [
      'Memorize and prepare 2 unique real-life STAR stories for ALL 16 Leadership Principles.',
      'Master Trees, Graphs, Heaps, and Dynamic Programming algorithms.',
      'In Bar Raiser round, focus on data-backed metrics and customer impact.'
    ],
    rejectionMistakes: [
      'Giving vague answers in behavioral questions without metric results.',
      'Failing to consider fault tolerance in distributed system design questions.',
      'Showing reluctance to take full ownership of failures.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Assessment (OA1 + OA2)', duration: '90 mins', difficulty: 'Medium', description: 'Debugging, 2 DSA questions, and Work Simulation logic.', tips: ['Complete work simulation consistent with LPs', 'Pass all test cases'], commonMistakes: ['Inconsistent behavioral choices'] },
      { round: 2, name: 'Round 2: Technical Interview 1', duration: '60 mins', difficulty: 'Hard', description: '1 LP scenario + 1 Complex DSA Problem (Trees/Graphs).', tips: ['Start with STAR story', 'Write bug-free executable code'], commonMistakes: ['Long winded LP responses limiting coding time'] },
      { round: 3, name: 'Round 3: Technical Interview 2', duration: '60 mins', difficulty: 'Hard', description: '1 LP scenario + Object-Oriented Design / System Architecture.', tips: ['Follow clean modular code structure', 'Focus on extensibility'], commonMistakes: ['Hardcoding values'] },
      { round: 4, name: 'Round 4: Bar Raiser Interview', duration: '60 mins', difficulty: 'Very Hard', description: 'Deep dive behavioral assessment with independent Bar Raiser + DSA problem.', tips: ['Show extreme customer obsession', 'Be clear on metrics and outcomes'], commonMistakes: ['Failing the Bar Raiser threshold'] }
    ]
  },
  {
    id: 'meta',
    name: 'Meta',
    logo: '🔵',
    color: '#0668E1',
    industry: 'Social Media & AI Hardware',
    headquarters: 'Menlo Park, CA (USA) / Gurugram & Bengaluru (India)',
    employeeCount: '67,000+',
    keyProducts: ['Facebook', 'Instagram', 'WhatsApp', 'Meta Quest VR', 'Llama AI', 'PyTorch'],
    avgCtcFresher: '₹22L - ₹32L PA',
    avgCtcExperienced: '₹40L - ₹85L+ PA',
    overview: 'Global social network pioneer focused on connecting people, building the metaverse, and advancing AI systems.',
    technologies: ['React', 'Hack/PHP', 'Python', 'C++', 'PyTorch', 'Cassandra', 'Presto', 'GraphQL'],
    culture: ['Move fast', 'Focus on impact', 'Build awesome things', 'Live in the future', 'Direct feedback'],
    salaryRange: { min: 2000000, max: 5000000, currency: 'INR' },
    eligibility: ['B.Tech CS or related', '7.0+ CGPA', 'Elite coding speed', 'Strong system design'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.4, workLifeBalance: 4.1, careerGrowth: 4.6, culture: 4.3 },
    interviewPrepTips: [
      'Speed is paramount: solve 2 LeetCode Medium/Hard questions in under 45 minutes.',
      'Practice top Meta tagged questions on LeetCode.',
      'For System Design, focus heavily on scaling, data partitioning, and real-time feeds.'
    ],
    rejectionMistakes: [
      'Solving only 1 out of 2 coding questions in the technical round.',
      'Getting stuck on manual syntax debugging instead of dry running.',
      'Ignoring API latency constraints in system design.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Screening Coding Round', duration: '45 mins', difficulty: 'Hard', description: '2 LeetCode questions solved within 45 minutes.', tips: ['Aim for 15-20 mins per question', 'Write clean code fast'], commonMistakes: ['Over-explaining initial intuition'] },
      { round: 2, name: 'Round 2: Onsite Coding Round 1', duration: '45 mins', difficulty: 'Very Hard', description: 'High-speed algorithmic DSA challenges.', tips: ['Dry run code out loud', 'Optimize space complexity immediately'], commonMistakes: ['Syntax errors under time pressure'] },
      { round: 3, name: 'Round 3: Onsite System Design', duration: '45 mins', difficulty: 'Very Hard', description: 'Product architecture mapping (e.g., Design Instagram Feed, Messenger).', tips: ['Draw clear flowcharts', 'Address read-heavy vs write-heavy workloads'], commonMistakes: ['Vague database choices'] },
      { round: 4, name: 'Round 4: Behavioral & Culture Fit', duration: '45 mins', difficulty: 'Medium', description: 'Evaluation of adaptability, feedback absorption, and proactive collaboration.', tips: ['Demonstrate moving fast and taking risks', 'Share growth failures'], commonMistakes: ['Appearing resistant to feedback'] }
    ]
  },
  {
    id: 'apple',
    name: 'Apple',
    logo: '🍎',
    color: '#A3AAAE',
    industry: 'Consumer Electronics & Software',
    headquarters: 'Cupertino, CA (USA) / Hyderabad & Bengaluru (India)',
    employeeCount: '160,000+',
    keyProducts: ['iPhone', 'MacBook', 'iOS / macOS', 'Apple Watch', 'AirPods', 'M-Series Chips'],
    avgCtcFresher: '₹18L - ₹28L PA',
    avgCtcExperienced: '₹35L - ₹75L+ PA',
    overview: 'Premium consumer electronics, software, and services designer leading in hardware-software synergy.',
    technologies: ['Objective-C', 'Swift', 'C++', 'C', 'Python', 'Java', 'CoreML', 'Webkit'],
    culture: ['Attention to detail', 'Secrecy', 'Simplicity and elegance', 'Cross-functional collaboration', 'Utmost excellence'],
    salaryRange: { min: 1800000, max: 4500000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS/EE', '7.5+ CGPA', 'Low-level optimization skills', 'Hardware-software boundary knowledge'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.5, workLifeBalance: 4.3, careerGrowth: 4.4, culture: 4.6 },
    interviewPrepTips: [
      'Focus deeply on memory management, pointer manipulation, and operating system internals.',
      'Show extraordinary passion for user experience and product perfection.',
      'Prepare for team-specific interviews as Apple hires directly into specialized engineering units.'
    ],
    rejectionMistakes: [
      'Lack of knowledge about low-level execution pipelines and C/C++ memory models.',
      'Showing sloppy code formatting or non-idiomatic Swift/C++ code.',
      'Failing to demonstrate high attention to micro-details.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Recruiter & Tech Screening', duration: '45 mins', difficulty: 'Medium', description: 'Review of resume projects and core computer engineering concepts.', tips: ['Know your projects inside out', 'Explain architectural choices'], commonMistakes: ['Exaggerating project responsibilities'] },
      { round: 2, name: 'Round 2: Technical Assessment (Low Level)', duration: '60 mins', difficulty: 'Hard', description: 'Low-level programming, bit manipulation, or custom data structures.', tips: ['Focus on memory safety', 'Avoid extra memory allocations'], commonMistakes: ['Memory leaks'] },
      { round: 3, name: 'Round 3: Onsite Technical Interviews (4 Rounds)', duration: '4 Hours', difficulty: 'Very Hard', description: 'Back-to-back specialized interviews with team engineers.', tips: ['Demonstrate deep domain expertise', 'Maintain high energy'], commonMistakes: ['Fatigue leading to sloppy errors'] },
      { round: 4, name: 'Round 4: Executive HR & Leadership', duration: '45 mins', difficulty: 'Medium', description: 'Culture match, design orientation, and high-standard alignment.', tips: ['Display passion for Apple values', 'Highlight craftsmanship'], commonMistakes: ['Lack of product enthusiasm'] }
    ]
  },
  {
    id: 'nvidia',
    name: 'NVIDIA',
    logo: '🟢',
    color: '#76B900',
    industry: 'AI Hardware & GPU Computing',
    headquarters: 'Santa Clara, CA (USA) / Bengaluru & Pune (India)',
    employeeCount: '30,000+',
    keyProducts: ['GeForce GPUs', 'H100 & B200 AI Chips', 'CUDA Platform', 'Omniverse', 'DGX AI Systems'],
    avgCtcFresher: '₹18L - ₹30L PA',
    avgCtcExperienced: '₹38L - ₹80L+ PA',
    overview: 'Pioneer of GPU-accelerated computing powering global AI infrastructure, gaming, and autonomous systems.',
    technologies: ['CUDA', 'C++', 'C', 'Python', 'PyTorch', 'TensorRT', 'Linux Kernel', 'System Verilog'],
    culture: ['One team mindset', 'First principles thinking', 'Speed and agility', 'Engineering innovation', 'High accountability'],
    salaryRange: { min: 1800000, max: 4800000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS/EE/ECE', '7.5+ CGPA', 'Strong C/C++ & OS', 'Understanding of parallel computing'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.7, workLifeBalance: 4.2, careerGrowth: 4.7, culture: 4.6 },
    interviewPrepTips: [
      'Master C++ memory model, pointers, multi-threading, and computer architecture.',
      'Understand parallel execution models (SIMD/SIMT, CUDA kernels, cache hierarchies).',
      'Brush up on operating system primitives (mutexes, semaphores, memory barriers).'
    ],
    rejectionMistakes: [
      'Weak understanding of GPU vs CPU execution differences.',
      'Inability to write thread-safe C++ code without race conditions.',
      'Superficial knowledge of computer organization and registers.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Test', duration: '90 mins', difficulty: 'Hard', description: 'C/C++ concepts, Bitwise math, OS algorithms, and 2 coding problems.', tips: ['Revise pointers and memory layouts', 'Practice fast bitwise math'], commonMistakes: ['Struggling on low-level MCQs'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (C++ & Systems)', duration: '60 mins', difficulty: 'Hard', description: 'Deep dive into C++ virtual tables, multi-threading, and data structures.', tips: ['Explain memory allocation mechanisms', 'Provide efficient thread locks'], commonMistakes: ['Unclear explanation of vtables'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (Parallel Algorithms)', duration: '60 mins', difficulty: 'Very Hard', description: 'Designing parallel algorithms, GPU memory optimization, or kernel design.', tips: ['Analyze cache misses and memory bandwidth', 'Think parallel'], commonMistakes: ['Applying sequential logic to parallel tasks'] },
      { round: 4, name: 'Round 4: Hiring Manager & Culture Fit', duration: '45 mins', difficulty: 'Medium', description: 'Project reviews, team alignment, and problem-solving passion.', tips: ['Highlight complex engineering projects', 'Show enthusiasm for AI acceleration'], commonMistakes: ['Lack of interest in NVIDIA chip ecosystem'] }
    ]
  },
  {
    id: 'netflix',
    name: 'Netflix',
    logo: '🟥',
    color: '#E50914',
    industry: 'Entertainment & Cloud Streaming',
    headquarters: 'Los Gatos, CA (USA) / Mumbai (India)',
    employeeCount: '13,000+',
    keyProducts: ['Netflix Streaming Platform', 'Open Connect CDN', 'Chaos Monkey', 'Conductor Workflow'],
    avgCtcFresher: '₹25L - ₹35L PA',
    avgCtcExperienced: '₹45L - ₹90L+ PA',
    overview: 'World\'s leading streaming entertainment service pushing limits in global content distribution and microservice scaling.',
    technologies: ['Java', 'JavaScript', 'Node.js', 'RxJava', 'Cassandra', 'AWS', 'Flink', 'Docker'],
    culture: ['Freedom and responsibility', 'Keep only highly effective people', 'Context, not control', 'Stellar performers', 'Absolute transparency'],
    salaryRange: { min: 2500000, max: 6000000, currency: 'INR' },
    eligibility: ['B.Tech CS or related', 'Senior potential or outstanding records', 'Mastery in system design'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.5, workLifeBalance: 4.4, careerGrowth: 4.5, culture: 4.7 },
    interviewPrepTips: [
      'Read and memorize Netflix\'s Freedom & Responsibility Culture Memo.',
      'Prepare for intense high-scale system design (CDN routing, video encoding pipelines, resilience).',
      'Demonstrate high maturity, self-direction, and ability to handle feedback.'
    ],
    rejectionMistakes: [
      'Sounding like a passive follower who needs micro-management.',
      'Failing to account for global network latency in architecture design.',
      'Showing hesitation when discussing salary or career goals directly.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Recruiter Call & Screen', duration: '45 mins', difficulty: 'Medium', description: 'Deep background check, alignment with Netflix culture memo.', tips: ['Read culture deck thoroughly', 'Be candid and concise'], commonMistakes: ['Generic corporate answers'] },
      { round: 2, name: 'Round 2: Technical Deep Dive & Coding', duration: '60 mins', difficulty: 'Hard', description: 'System programming, concurrent data structures, or API latency tasks.', tips: ['Focus on zero-downtime solutions', 'Write clean async code'], commonMistakes: ['Blocking I/O operations'] },
      { round: 3, name: 'Round 3: System Design Onsite', duration: '60 mins', difficulty: 'Very Hard', description: 'Designing multi-region fault tolerant streaming backend.', tips: ['Use caching layers (Memcached/Redis)', 'Explain active-active multi-region database setup'], commonMistakes: ['Single region bottleneck'] },
      { round: 4, name: 'Round 4: Culture & Leadership Interview (2 Rounds)', duration: '90 mins', difficulty: 'Very Hard', description: 'Rigorous behavioral check by Senior Directors focusing on culture fit.', tips: ['Emphasize context over control', 'Show ownership'], commonMistakes: ['Lack of self-awareness'] }
    ]
  },
  {
    id: 'uber',
    name: 'Uber',
    logo: '⬛',
    color: '#000000',
    industry: 'Mobility & Delivery Tech',
    headquarters: 'San Francisco, CA (USA) / Hyderabad & Bengaluru (India)',
    employeeCount: '32,000+',
    keyProducts: ['Uber Rides', 'Uber Eats', 'Uber Freight', 'H3 Geospatial Index', 'Cadence Workflow'],
    avgCtcFresher: '₹18L - ₹28L PA',
    avgCtcExperienced: '₹32L - ₹70L+ PA',
    overview: 'Global mobility giant connecting riders, drivers, and food delivery via real-time distributed systems.',
    technologies: ['Go', 'Java', 'Python', 'Node.js', 'Kafka', 'Cassandra', 'MySQL (Schemaless)', 'React Native'],
    culture: ['Go get it', 'Customer first', 'Great minds don\'t think alike', 'Do the right thing', 'Build at scale'],
    salaryRange: { min: 1800000, max: 4500000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT', '7.0+ CGPA', 'Exceptional DSA skills', 'Strong geospatial & system design concepts'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.3, workLifeBalance: 4.0, careerGrowth: 4.4, culture: 4.2 },
    interviewPrepTips: [
      'Master graph algorithms (Dijkstra, A* search, Shortest Path) and geospatial hashing (H3/S2).',
      'Practice real-time system design (e.g., Driver Location Tracking, Ride Matching).',
      'Focus on handling high throughput concurrent writes.'
    ],
    rejectionMistakes: [
      'Inability to scale location updates to 10M+ concurrent drivers.',
      'Failing to handle network disconnections and idempotency in ride bookings.',
      'Weak foundational graph traversal skills.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Assessment', duration: '90 mins', difficulty: 'Hard', description: '3 algorithmic DSA problems on CodeSignal/HackerRank.', tips: ['Aim for 100% test case pass rate', 'Manage time per problem'], commonMistakes: ['Timeouts on large input constraints'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (Data Structures)', duration: '60 mins', difficulty: 'Hard', description: 'Advanced Graph or Dynamic Programming problem solving.', tips: ['Explain optimization trade-offs', 'Write modular clean code'], commonMistakes: ['Missing boundary conditions'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (Machine Coding / LLD)', duration: '90 mins', difficulty: 'Hard', description: 'Low Level Design (e.g., Ride Matching Engine, In-Memory Rate Limiter).', tips: ['Write fully working code', 'Implement proper object models'], commonMistakes: ['Incomplete executable code'] },
      { round: 4, name: 'Round 4: System Design & Culture Fit', duration: '60 mins', difficulty: 'Very Hard', description: 'High scale distributed system design + Uber core values behavioral review.', tips: ['Discuss message queues (Kafka)', 'Address consistency vs availability'], commonMistakes: ['Ignoring database sharding'] }
    ]
  },
  {
    id: 'atlassian',
    name: 'Atlassian',
    logo: '🔷',
    color: '#0052CC',
    industry: 'Enterprise Collaboration Software',
    headquarters: 'Sydney (Australia) / Bengaluru (India)',
    employeeCount: '11,000+',
    keyProducts: ['Jira', 'Confluence', 'Bitbucket', 'Trello', 'Opsgenie', 'Compass'],
    avgCtcFresher: '₹16L - ₹26L PA',
    avgCtcExperienced: '₹30L - ₹65L+ PA',
    overview: 'Australian SaaS powerhouse providing team collaboration, issue tracking, and developer tools globally.',
    technologies: ['Java', 'TypeScript', 'React', 'Kotlin', 'AWS', 'GraphQL', 'Docker', 'DynamoDB'],
    culture: ['Open company, no bullshit', 'Build with heart and balance', 'Don\'t #@!% the customer', 'Play, as a team', 'Be the change you seek'],
    salaryRange: { min: 1600000, max: 4000000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS/IT', '7.0+ CGPA', 'Strong OOP & Clean Code', 'System Design & Web fundamentals'],
    difficulty: 'Hard',
    ratings: { overall: 4.6, workLifeBalance: 4.7, careerGrowth: 4.5, culture: 4.8 },
    interviewPrepTips: [
      'Master Machine Coding round (writing fully functional, unit-tested code in 90 minutes).',
      'Study Atlassian core values as behavioral rounds carry high weight.',
      'Practice designing collaborative real-time web applications (e.g., Collaborative Document Editor).'
    ],
    rejectionMistakes: [
      'Submitting non-compiling or untested code in the Machine Coding round.',
      'Ignoring error handling and edge cases in API designs.',
      'Displaying ego or unwillingness to collaborate in team scenarios.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Test', duration: '90 mins', difficulty: 'Medium', description: '2-3 DSA problems focused on arrays, maps, and strings.', tips: ['Write clean self-documenting code', 'Check execution time'], commonMistakes: ['Failing corner test cases'] },
      { round: 2, name: 'Round 2: Machine Coding Round', duration: '120 mins', difficulty: 'Hard', description: 'Implement a working module (e.g., In-Memory Rate Limiter, Task Scheduler) with unit tests.', tips: ['Follow SOLID principles', 'Include comprehensive test cases'], commonMistakes: ['Poor package structure or missing tests'] },
      { round: 3, name: 'Round 3: System Design / Architecture', duration: '60 mins', difficulty: 'Hard', description: 'Designing high scale collaborative SaaS systems.', tips: ['Focus on WebSocket connections', 'Address data sync conflicts'], commonMistakes: ['Vague DB scaling strategy'] },
      { round: 4, name: 'Round 4: Values & Leadership Interview', duration: '60 mins', difficulty: 'Medium', description: 'Deep behavioral interview aligned with Atlassian\'s 5 core values.', tips: ['Be authentic and open', 'Use STAR framework stories'], commonMistakes: ['Faking stories'] }
    ]
  },
  {
    id: 'stripe',
    name: 'Stripe',
    logo: '🟣',
    color: '#635BFF',
    industry: 'Fintech & Payment Infrastructure',
    headquarters: 'San Francisco, CA (USA) / Remote & Bengaluru (India)',
    employeeCount: '8,000+',
    keyProducts: ['Stripe Payments', 'Stripe Connect', 'Stripe Billing', 'Stripe Atlas', 'Radar Fraud Detection'],
    avgCtcFresher: '₹22L - ₹35L PA',
    avgCtcExperienced: '₹40L - ₹85L+ PA',
    overview: 'Financial infrastructure giant powering online payment processing for millions of internet businesses.',
    technologies: ['Ruby', 'Java', 'Go', 'TypeScript', 'React', 'Mongo', 'Redis', 'Presto'],
    culture: ['Users first', 'Move fast and iterate', 'Macro thinking', 'Meticulous execution', 'Open environment'],
    salaryRange: { min: 2200000, max: 5500000, currency: 'INR' },
    eligibility: ['B.Tech CS or related', 'Elite software engineering background', 'Focus on practical coding & API design'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.6, workLifeBalance: 4.2, careerGrowth: 4.6, culture: 4.5 },
    interviewPrepTips: [
      'Stripe does NOT ask generic LeetCode puzzles; practice practical coding tasks with documentation and real IDEs.',
      'Practice debugging real multi-file codebases and parsing complex JSON APIs.',
      'Focus heavily on API elegance, backward compatibility, and error reporting.'
    ],
    rejectionMistakes: [
      'Inability to read and navigate existing codebases efficiently.',
      'Failing to handle financial precision (floating point errors instead of using integer cents).',
      'Ignoring API versioning and idempotency keys.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Practical Technical Screen', duration: '60 mins', difficulty: 'Hard', description: 'Live programming using your own IDE to build an API module or parse nested payloads.', tips: ['Use familiar IDE shortcuts', 'Write unit tests as you code'], commonMistakes: ['Slow setup of environment'] },
      { round: 2, name: 'Round 2: Bug Hunting & Codebase Navigation', duration: '60 mins', difficulty: 'Very Hard', description: 'Given a large open-source repo with failing tests, find and fix bugs.', tips: ['Use stack traces effectively', 'Understand flow before editing'], commonMistakes: ['Making blind edits without understanding root cause'] },
      { round: 3, name: 'Round 3: System & API Design', duration: '60 mins', difficulty: 'Very Hard', description: 'Designing robust payment APIs, ledger systems, and Webhooks.', tips: ['Focus on idempotency, retries, and audit logs', 'Address distributed locks'], commonMistakes: ['Double charging scenario unaccounted for'] },
      { round: 4, name: 'Round 4: Culture & Team Fit', duration: '45 mins', difficulty: 'Medium', description: 'Review of past projects, engineering principles, and user-first mentality.', tips: ['Highlight meticulous detail in past projects', 'Show clear communication'], commonMistakes: ['Lack of empathy for user pain points'] }
    ]
  },
  {
    id: 'adobe',
    name: 'Adobe',
    logo: '🔴',
    color: '#FF0000',
    industry: 'Creative Software & Digital Media',
    headquarters: 'San Jose, CA (USA) / Noida & Bengaluru (India)',
    employeeCount: '30,000+',
    keyProducts: ['Photoshop', 'Illustrator', 'Premiere Pro', 'Adobe Acrobat', 'Experience Cloud', 'Firefly AI'],
    avgCtcFresher: '₹14L - ₹22L PA',
    avgCtcExperienced: '₹28L - ₹55L+ PA',
    overview: 'Creative software and digital experience leader powering design, marketing, and document workflows.',
    technologies: ['C++', 'JavaScript', 'Python', 'React', 'Node.js', 'AWS', 'Scala', 'Kafka'],
    culture: ['Creativity focus', 'Diverse and inclusive', 'Employee empowerment', 'Innovation driven', 'Hybrid work'],
    salaryRange: { min: 1200000, max: 3500000, currency: 'INR' },
    eligibility: ['B.Tech CS/ECE', '7.0+ CGPA', 'Strong DSA & OOPS', 'Good system design'],
    difficulty: 'Hard',
    ratings: { overall: 4.4, workLifeBalance: 4.5, careerGrowth: 4.3, culture: 4.5 },
    interviewPrepTips: [
      'Prepare well for Data Structures (Graphs, Trees, Tries) and Object-Oriented Design.',
      'Show passion for creative tools, graphics algorithms, or digital media platforms.',
      'Review OS fundamentals like memory mapping, file system buffers, and threads.'
    ],
    rejectionMistakes: [
      'Weak understanding of C++ memory pointers or JavaScript event loops.',
      'Failing to optimize algorithms processing high-dimensional data.',
      'Lack of knowledge about Adobe\'s cloud transition.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Screening Test', duration: '75 mins', difficulty: 'Medium', description: 'Coding MCQs, math reasoning, operating systems, and DBMS fundamentals.', tips: ['Practice DP & Graph problems', 'Revise OS scheduling'], commonMistakes: ['Slow MCQ speed'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (DSA)', duration: '60 mins', difficulty: 'Hard', description: 'DSA live coding involving 2 medium-to-hard problems.', tips: ['Explain time/space complexity clearly', 'Use modular functions'], commonMistakes: ['Suboptimal space usage'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (System & OOD)', duration: '60 mins', difficulty: 'Hard', description: 'Object oriented design & system architecture for media applications.', tips: ['Understand caching, CDN, and microservices', 'Deep dive past projects'], commonMistakes: ['Weak system design rationale'] },
      { round: 4, name: 'Round 4: HR & Fitment Interview', duration: '45 mins', difficulty: 'Medium', description: 'Creative alignment, collaborative mindset, and career goals.', tips: ['Show interest in Adobe Firefly AI', 'Share team synergy stories'], commonMistakes: ['Uninformed about Adobe products'] }
    ]
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    logo: '☁️',
    color: '#00A1E0',
    industry: 'Enterprise CRM & Cloud SaaS',
    headquarters: 'San Francisco, CA (USA) / Hyderabad & Bengaluru (India)',
    employeeCount: '73,000+',
    keyProducts: ['Sales Cloud', 'Service Cloud', 'Marketing Cloud', 'Slack', 'Tableau', 'MuleSoft', 'Einstein AI'],
    avgCtcFresher: '₹14L - ₹24L PA',
    avgCtcExperienced: '₹28L - ₹55L+ PA',
    overview: 'World\'s #1 CRM platform delivering cloud-based applications for sales, service, and marketing.',
    technologies: ['Java', 'Apex', 'JavaScript', 'React', 'Python', 'PostgreSQL', 'Heroku', 'AWS'],
    culture: ['Ohana spirit (family)', 'Trust', 'Customer success', 'Innovation', 'Equality'],
    salaryRange: { min: 1100000, max: 3200000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech', '7.0+ CGPA', 'Strong OOPS & DBMS', 'Good cloud understanding'],
    difficulty: 'Hard',
    ratings: { overall: 4.4, workLifeBalance: 4.4, careerGrowth: 4.3, culture: 4.6 },
    interviewPrepTips: [
      'Focus on multi-tenant architecture concepts and object-oriented software design.',
      'Practice core DSA: Hash maps, Tries, Arrays, and Dynamic Programming.',
      'Understand Salesforce Ohana culture and 1-1-1 philanthropic model.'
    ],
    rejectionMistakes: [
      'Inability to design multi-tenant database schemas.',
      'Failing to write modular Apex/Java code following OOP design principles.',
      'Appearing individualistic without team spirit.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online HackerRank Test', duration: '75 mins', difficulty: 'Medium', description: '3 algorithmic problems on arrays, strings, and graphs.', tips: ['Solve all test cases', 'Check execution time limits'], commonMistakes: ['Failing edge cases'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (DSA & Logic)', duration: '60 mins', difficulty: 'Hard', description: 'Deep dive algorithmic coding and dry run execution.', tips: ['Write clean code', 'Discuss trade-offs'], commonMistakes: ['Brute force solution only'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (OOD & DB)', duration: '60 mins', difficulty: 'Hard', description: 'Low Level Design, API routing, and DB normalization schema.', tips: ['Apply design patterns (Factory, Observer)', 'Explain database indexes'], commonMistakes: ['Poor design pattern usage'] },
      { round: 4, name: 'Round 4: HR & Ohana Culture Interview', duration: '45 mins', difficulty: 'Easy', description: 'Values assessment, social impact alignment, and team collaboration.', tips: ['Highlight community work', 'Express Ohana values'], commonMistakes: ['No knowledge of Salesforce products'] }
    ]
  },
  {
    id: 'oracle',
    name: 'Oracle',
    logo: '🔴',
    color: '#F80000',
    industry: 'Database Technology & Cloud Infrastructure',
    headquarters: 'Austin, TX (USA) / Bengaluru, Hyderabad & Noida (India)',
    employeeCount: '143,000+',
    keyProducts: ['Oracle Database', 'Oracle Cloud Infrastructure (OCI)', 'Java SE', 'MySQL', 'ERP Cloud'],
    avgCtcFresher: '₹12L - ₹20L PA',
    avgCtcExperienced: '₹25L - ₹50L+ PA',
    overview: 'Database technology pioneer and enterprise cloud infrastructure provider powering mission-critical apps.',
    technologies: ['Java', 'PL/SQL', 'C', 'C++', 'Oracle Cloud', 'Kubernetes', 'Python', 'Docker'],
    culture: ['Professional excellence', 'Security first', 'Engineering-focused', 'Global team framework', 'Work integrity'],
    salaryRange: { min: 1000000, max: 3000000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT/ECE', '7.0+ CGPA', 'Excellent SQL and DBMS', 'Strong system fundamentals'],
    difficulty: 'Hard',
    ratings: { overall: 4.1, workLifeBalance: 4.3, careerGrowth: 4.0, culture: 4.2 },
    interviewPrepTips: [
      'Master Relational Database internals, B-Trees, Indexing, Joins, and SQL queries.',
      'Review C/C++ memory management, thread synchronization, and Linux OS concepts.',
      'Brush up on cloud infrastructure fundamentals (OCI vs AWS/Azure).'
    ],
    rejectionMistakes: [
      'Weak SQL query optimization skills.',
      'Inability to explain transaction isolation levels (ACID properties).',
      'Ignoring boundary constraints in array/pointer manipulation.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Assessment (Coding + Aptitude)', duration: '90 mins', difficulty: 'Hard', description: 'Complex mathematical aptitude, DBMS MCQs, and 2 coding tasks.', tips: ['Revise PL/SQL & SQL joins', 'Solve coding tasks fast'], commonMistakes: ['Struggling on DBMS MCQs'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (DSA & SQL)', duration: '60 mins', difficulty: 'Hard', description: 'Live coding DSA + complex SQL query writing.', tips: ['Write optimized SQL', 'Explain indexing strategy'], commonMistakes: ['Syntax mistakes in joins'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (OS & Database Internals)', duration: '60 mins', difficulty: 'Hard', description: 'OS memory virtualization, process locking, and ACID isolation levels.', tips: ['Explain B-Tree vs Hash index', 'Detail page table management'], commonMistakes: ['Vague OS answers'] },
      { round: 4, name: 'Round 4: HR & Executive Fit', duration: '30 mins', difficulty: 'Easy', description: 'Ethical standards, team fit, and long term commitment.', tips: ['Be professional and clear', 'Show interest in OCI'], commonMistakes: ['Casual posture'] }
    ]
  },
  {
    id: 'palantir',
    name: 'Palantir',
    logo: '⬛',
    color: '#101418',
    industry: 'Defense AI & Big Data Analytics',
    headquarters: 'Denver, CO (USA) / London & Global Hubs',
    employeeCount: '3,800+',
    keyProducts: ['Palantir Foundry', 'Palantir Gotham', 'Palantir Apollo', 'AIP (Artificial Intelligence Platform)'],
    avgCtcFresher: '₹25L - ₹40L PA',
    avgCtcExperienced: '₹45L - ₹90L+ PA',
    overview: 'Secretive big data giant delivering mission-critical analytics and AI platforms for defense, intelligence, and commercial enterprises.',
    technologies: ['Java', 'TypeScript', 'React', 'Python', 'Spark', 'Kubernetes', 'Go', 'C++'],
    culture: ['Mission driven', 'Engineering rigor', 'High autonomy', 'Direct impact', 'First principles thinking'],
    salaryRange: { min: 2500000, max: 6500000, currency: 'INR' },
    eligibility: ['B.Tech CS/Math/Physics', 'Top-tier problem solving', 'Deep interest in complex data systems'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.5, workLifeBalance: 3.9, careerGrowth: 4.7, culture: 4.4 },
    interviewPrepTips: [
      'Prepare for the "Decomp" (Decomposition) round: breaking down complex ambiguous real-world problems into software architectures.',
      'Master graph theory, tree traversals, and distributed data processing concepts.',
      'Show deep curiosity about real-world geopolitical & enterprise data engineering.'
    ],
    rejectionMistakes: [
      'Inability to deal with ambiguous requirements during design problems.',
      'Weak understanding of graph data models and ontology representations.',
      'Lack of initiative during problem breakdown.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Challenge', duration: '90 mins', difficulty: 'Hard', description: '2 algorithmic DSA problems involving graphs or custom data structures.', tips: ['Write clean optimal code', 'Explain edge cases'], commonMistakes: ['Suboptimal graph traversals'] },
      { round: 2, name: 'Round 2: Technical Interview (DSA & Coding)', duration: '60 mins', difficulty: 'Very Hard', description: 'Hard algorithmic problem solving with live engineer.', tips: ['Propose modular code', 'Refactor quickly'], commonMistakes: ['Rigid approach'] },
      { round: 3, name: 'Round 3: Decomposition (Architecture & Product)', duration: '60 mins', difficulty: 'Very Hard', description: 'Decompose a real-world complex system problem (e.g., Supply Chain anomaly detection system).', tips: ['Ask clarifying questions', 'Build structured data pipelines'], commonMistakes: ['Jumping to conclusions without scoping'] },
      { round: 4, name: 'Round 4: Lead / Management & Values Interview', duration: '45 mins', difficulty: 'Hard', description: 'Mission alignment, motivation, and ethical technology discussions.', tips: ['Show passion for high impact projects', 'Be concise'], commonMistakes: ['Lack of mission interest'] }
    ]
  },
  {
    id: 'cisco',
    name: 'Cisco',
    logo: '🔵',
    color: '#1BA0D7',
    industry: 'Networking & Cybersecurity',
    headquarters: 'San Jose, CA (USA) / Bengaluru (India)',
    employeeCount: '84,000+',
    keyProducts: ['Cisco Switches & Routers', 'Webex', 'Meraki Cloud Networking', 'Duo Security', 'ThousandEyes'],
    avgCtcFresher: '₹12L - ₹20L PA',
    avgCtcExperienced: '₹24L - ₹48L+ PA',
    overview: 'Worldwide leader in networking, security, and cloud infrastructure empowering global connectivity.',
    technologies: ['C', 'C++', 'Python', 'Go', 'Java', 'Linux Kernel', 'Docker', 'Kubernetes'],
    culture: ['Conscious culture', 'Flex work', 'Innovation freedom', 'Inclusion and diversity', 'Community giving'],
    salaryRange: { min: 1200000, max: 3200000, currency: 'INR' },
    eligibility: ['B.Tech CS/EC/EE', '7.0+ CGPA', 'Strong Computer Networks & OS', 'Good coding skills'],
    difficulty: 'Hard',
    ratings: { overall: 4.4, workLifeBalance: 4.6, careerGrowth: 4.2, culture: 4.5 },
    interviewPrepTips: [
      'Master TCP/IP stack, OSI layers, DNS, BGP, Socket programming, and Subnetting.',
      'Prepare for C/C++ memory management, pointers, bitwise math, and data structures.',
      'Understand Linux OS system calls and thread synchronization.'
    ],
    rejectionMistakes: [
      'Weak understanding of networking protocols (TCP vs UDP, HTTP/2, TLS).',
      'Inability to manipulate bitwise flags or binary buffers in C.',
      'Failing basic operating system scheduling questions.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Test', duration: '90 mins', difficulty: 'Medium', description: 'Aptitude, Computer Networks MCQs, OS basics, and 2 coding problems.', tips: ['Revise networking protocols', 'Solve coding fast'], commonMistakes: ['Network MCQ errors'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (Networks & C/C++)', duration: '60 mins', difficulty: 'Hard', description: 'Deep dive into networking layers, socket programming, and memory allocation.', tips: ['Explain packet lifecycle in detail', 'Write clean C code'], commonMistakes: ['Vague OSI layer explanations'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (DSA & OS)', duration: '60 mins', difficulty: 'Hard', description: 'Data structures, graph/tree algorithms, and OS process management.', tips: ['Focus on optimal time complexity', 'Explain mutex locks'], commonMistakes: ['Deadlock scenario unaccounted for'] },
      { round: 4, name: 'Round 4: HR & Managerial Interview', duration: '45 mins', difficulty: 'Easy', description: 'Culture match, team alignment, and flexibility check.', tips: ['Show passion for networking innovation', 'Demonstrate team collaboration'], commonMistakes: ['Unaware of Cisco products'] }
    ]
  },
  {
    id: 'intel',
    name: 'Intel',
    logo: '🔵',
    color: '#0071C5',
    industry: 'Semiconductor & Hardware Systems',
    headquarters: 'Santa Clara, CA (USA) / Bengaluru (India)',
    employeeCount: '124,000+',
    keyProducts: ['Intel Core Processors', 'Xeon Server CPUs', 'Gaudi AI Accelerators', 'Intel Foundry Services'],
    avgCtcFresher: '₹12L - ₹20L PA',
    avgCtcExperienced: '₹24L - ₹48L+ PA',
    overview: 'World leader in silicon innovation, microprocessors, and hardware-software system engineering.',
    technologies: ['C', 'C++', 'Python', 'Assembly', 'Verilog', 'SystemC', 'Linux Kernel', 'OpenVINO'],
    culture: ['Fearless innovation', 'Inclusion and trust', 'Customer first', 'Quality excellence', 'One Intel'],
    salaryRange: { min: 1200000, max: 3200000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS/ECE/EEE', '7.0+ CGPA', 'Strong Computer Architecture & C/C++', 'Embedded systems knowledge'],
    difficulty: 'Hard',
    ratings: { overall: 4.2, workLifeBalance: 4.4, careerGrowth: 4.0, culture: 4.3 },
    interviewPrepTips: [
      'Master Computer Organization: Cache line hierarchies, Pipelining, Branch prediction, Memory virtualization.',
      'Revise C/C++ memory management, bitwise operations, and Linux device drivers.',
      'Prepare for low-level algorithm optimization.'
    ],
    rejectionMistakes: [
      'Inability to calculate cache hit/miss penalties or address translations.',
      'Sloppy C programming with pointer errors.',
      'Weak understanding of CPU architecture.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Assessment', duration: '90 mins', difficulty: 'Medium', description: 'Digital logic, computer architecture MCQs, and C/C++ coding questions.', tips: ['Revise cache architectures', 'Solve bit manipulation problems'], commonMistakes: ['Bitwise math mistakes'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (Architecture & C)', duration: '60 mins', difficulty: 'Hard', description: 'Deep dive into computer architecture and low level C programming.', tips: ['Draw clear pipeline diagrams', 'Explain memory alignment'], commonMistakes: ['Struggling on cache mapping'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (DSA & OS)', duration: '60 mins', difficulty: 'Hard', description: 'Algorithmic DSA problems and Linux OS kernel concepts.', tips: ['Write clean optimized code', 'Explain interrupt handlers'], commonMistakes: ['Suboptimal algorithmic complexity'] },
      { round: 4, name: 'Round 4: Managerial & HR', duration: '45 mins', difficulty: 'Easy', description: 'Team fit, project alignment, and long-term career aspirations.', tips: ['Show passion for silicon tech', 'Be clear and articulate'], commonMistakes: ['Lack of interest in hardware'] }
    ]
  },
  {
    id: 'amd',
    name: 'AMD',
    logo: '🔴',
    color: '#ED1C24',
    industry: 'Semiconductor & Chiplet Architecture',
    headquarters: 'Santa Clara, CA (USA) / Bengaluru & Hyderabad (India)',
    employeeCount: '26,000+',
    keyProducts: ['Ryzen Processors', 'EPYC Server Processors', 'Radeon GPUs', 'Instinct AI Accelerators (MI300)', 'ROCm AI Platform'],
    avgCtcFresher: '₹14L - ₹22L PA',
    avgCtcExperienced: '₹28L - ₹55L+ PA',
    overview: 'High-performance semiconductor pioneer delivering industry-defining CPUs, GPUs, and adaptive SoC technology.',
    technologies: ['C', 'C++', 'Python', 'ROCm', 'OpenCL', 'Verilog', 'SystemVerilog', 'Linux Kernel'],
    culture: ['High performance focus', 'Speed and agility', 'Customer trust', 'Innovation focus', 'Collaborative engineering'],
    salaryRange: { min: 1400000, max: 3500000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS/ECE/EEE', '7.5+ CGPA', 'Strong C/C++ & Computer Architecture', 'Parallel computing exposure'],
    difficulty: 'Hard',
    ratings: { overall: 4.5, workLifeBalance: 4.3, careerGrowth: 4.5, culture: 4.5 },
    interviewPrepTips: [
      'Study AMD Zen chiplet architecture and GCN/RDNA GPU architectures at a high level.',
      'Master C++ multi-threading, concurrency locks, and memory allocation.',
      'Revise digital design fundamentals and Linux OS internals.'
    ],
    rejectionMistakes: [
      'Failing to explain race conditions and synchronization primitives.',
      'Lack of knowledge regarding modern chiplet design concepts.',
      'Weak memory alignment understanding.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Test', duration: '90 mins', difficulty: 'Hard', description: 'C/C++ concepts, computer architecture MCQs, and 2 coding tasks.', tips: ['Focus on high speed accuracy', 'Revise bitwise math'], commonMistakes: ['MCQ speed bottleneck'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (Systems & C++)', duration: '60 mins', difficulty: 'Hard', description: 'C++ memory layout, pointers, and CPU cache performance optimization.', tips: ['Explain cache coherency', 'Write modular clean C++'], commonMistakes: ['Unclear pointer explanation'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (Parallel Computing)', duration: '60 mins', difficulty: 'Hard', description: 'Multi-threaded algorithm design and GPU kernel concepts.', tips: ['Address data race conditions', 'Optimize memory bandwidth'], commonMistakes: ['Single threaded logic thinking'] },
      { round: 4, name: 'Round 4: HR & Managerial', duration: '45 mins', difficulty: 'Easy', description: 'Cultural fit, team collaboration, and project review.', tips: ['Express passion for semiconductor industry', 'Highlight teamwork'], commonMistakes: ['Generic answers'] }
    ]
  },
  {
    id: 'qualcomm',
    name: 'Qualcomm',
    logo: '🔵',
    color: '#3253DC',
    industry: 'Wireless Tech & Mobile Processors',
    headquarters: 'San Diego, CA (USA) / Hyderabad, Bengaluru & Chennai (India)',
    employeeCount: '50,000+',
    keyProducts: ['Snapdragon Mobile SoCs', '5G Modem Chips', 'Snapdragon X Elite PC Processors', 'Snapdragon Digital Chassis'],
    avgCtcFresher: '₹14L - ₹24L PA',
    avgCtcExperienced: '₹28L - ₹55L+ PA',
    overview: 'World leader in 5G, mobile processors, wireless communications, and edge AI hardware platforms.',
    technologies: ['C', 'C++', 'Python', 'Linux Kernel', 'RTOS', 'ARM Assembly', 'Android NDK', 'DSP Programming'],
    culture: ['Engineering first', 'Patent leadership', 'Global teamwork', 'Work-life balance', 'Continuous learning'],
    salaryRange: { min: 1400000, max: 3500000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech ECE/CS/EE', '7.0+ CGPA', 'Mastery in C/C++, OS, and Embedded Concepts'],
    difficulty: 'Hard',
    ratings: { overall: 4.4, workLifeBalance: 4.5, careerGrowth: 4.3, culture: 4.4 },
    interviewPrepTips: [
      'Master C programming: Pointer arithmetic, function pointers, volatile keyword, bitwise operations.',
      'Revise Operating Systems: Process vs Threads, Deadlocks, Inter-Process Communication (IPC), Interrupt Handling.',
      'Understand RTOS concepts (Real-Time Operating Systems).'
    ],
    rejectionMistakes: [
      'Inability to write bug-free bitwise manipulation code.',
      'Failing to explain volatile keyword, static vs extern, and memory layout (data, BSS, stack, heap).',
      'Weak understanding of wireless networking basics.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Assessment (Coding + Technical MCQs)', duration: '90 mins', difficulty: 'Hard', description: 'Aptitude, C programming MCQs, OS concepts, and 2 coding tasks.', tips: ['Practice C output prediction questions', 'Solve bitwise tasks fast'], commonMistakes: ['Incorrect C pointer output predictions'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (C & Bitwise Math)', duration: '60 mins', difficulty: 'Hard', description: 'Low level C coding, structure alignment, bit fields, and pointer puzzles.', tips: ['Write clean C code', 'Explain memory padding'], commonMistakes: ['Padding calculation errors'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (OS & IPC)', duration: '60 mins', difficulty: 'Hard', description: 'Deep dive into Linux Kernel, RTOS scheduling, semaphores, and IPC mechanisms.', tips: ['Explain shared memory vs message queues', 'Detail context switching'], commonMistakes: ['Unclear deadlock prevention steps'] },
      { round: 4, name: 'Round 4: HR & Managerial', duration: '45 mins', difficulty: 'Easy', description: 'Culture fit, work location preferences, and background verification.', tips: ['Show passion for mobile chipsets', 'Be clear and concise'], commonMistakes: ['Lack of clarity on career goals'] }
    ]
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    logo: '🔵',
    color: '#2874F0',
    industry: 'E-Commerce & Supply Chain Tech',
    headquarters: 'Bengaluru (India)',
    employeeCount: '45,000+',
    keyProducts: ['Flipkart Marketplace', 'Shopsy', 'Cleartrip', 'Flipkart Wholesale', 'SuperCoins'],
    avgCtcFresher: '₹16L - ₹26L PA',
    avgCtcExperienced: '₹30L - ₹65L+ PA',
    overview: 'India\'s leading e-commerce marketplace pioneer powering shopping for over 450M+ registered users.',
    technologies: ['Java', 'Python', 'Go', 'React', 'Kafka', 'HBase', 'MySQL', 'Redis'],
    culture: ['Customer first', 'Audacity', 'Bias for action', 'Integrity', 'Empowerment'],
    salaryRange: { min: 1600000, max: 4000000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS/IT', '7.0+ CGPA', 'Exceptional Machine Coding & DSA', 'System Design focus'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.3, workLifeBalance: 4.0, careerGrowth: 4.5, culture: 4.3 },
    interviewPrepTips: [
      'Prepare rigorously for Machine Coding round: complete object-oriented implementation of a real system in 90 minutes.',
      'Practice designing flash sale architecture (handling 1M+ req/sec during Big Billion Days).',
      'Master Graphs, Trees, Heaps, and Dynamic Programming.'
    ],
    rejectionMistakes: [
      'Submitting incomplete or unhandled exceptions code in Machine Coding.',
      'Failing to scale database write bottlenecks during inventory updates.',
      'Weak design patterns application (not using Strategy, Factory, or Singleton).'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Assessment', duration: '90 mins', difficulty: 'Hard', description: '3 algorithmic DSA problems on HackerEarth/CodeSignal.', tips: ['Solve all test cases', 'Manage time efficiently'], commonMistakes: ['Time limit exceeded errors'] },
      { round: 2, name: 'Round 2: Machine Coding Round', duration: '120 mins', difficulty: 'Very Hard', description: 'Build an extensible in-memory system (e.g., Auction System, Cab Booking Engine) with driver code.', tips: ['Focus on clean OOP design', 'Add proper exception handling'], commonMistakes: ['Code doesn\'t execute'] },
      { round: 3, name: 'Round 3: Problem Solving & Data Structures', duration: '60 mins', difficulty: 'Hard', description: 'Advanced graph algorithms, DP optimization, and tree traversals.', tips: ['Propose time optimal approach first', 'Dry run code'], commonMistakes: ['Brute force approach only'] },
      { round: 4, name: 'Round 4: System Design & Culture Fit', duration: '60 mins', difficulty: 'Very Hard', description: 'High scale distributed system design + Flipkart core values review.', tips: ['Address message queuing and caching', 'Show bias for action'], commonMistakes: ['Ignoring database consistency'] }
    ]
  },
  {
    id: 'swiggy',
    name: 'Swiggy',
    logo: '🟠',
    color: '#FC8019',
    industry: 'Food Delivery & Quick Commerce',
    headquarters: 'Bengaluru (India)',
    employeeCount: '10,000+',
    keyProducts: ['Swiggy Food', 'Instamart (Quick Commerce)', 'Swiggy Dineout', 'Swiggy Genie'],
    avgCtcFresher: '₹15L - ₹24L PA',
    avgCtcExperienced: '₹28L - ₹60L+ PA',
    overview: 'India\'s leading hyper-local delivery platform transforming food ordering and 10-minute quick commerce.',
    technologies: ['Go', 'Java', 'Python', 'React Native', 'Kafka', 'Redis', 'Elasticsearch', 'AWS'],
    culture: ['Consumer first', 'Always be curious', 'Display ownership', 'Act like an owner', 'Be humble'],
    salaryRange: { min: 1500000, max: 3800000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT', '7.0+ CGPA', 'Machine Coding & System Architecture', 'Geospatial algorithms exposure'],
    difficulty: 'Hard',
    ratings: { overall: 4.2, workLifeBalance: 4.0, careerGrowth: 4.4, culture: 4.2 },
    interviewPrepTips: [
      'Practice Machine Coding round (build working OOP application in 90 mins).',
      'Understand real-time delivery dispatch algorithms, routing, and order batching.',
      'Focus on Go/Java microservices best practices.'
    ],
    rejectionMistakes: [
      'Failing Machine Coding compilation test.',
      'Weak understanding of caching strategies (Redis TTL, cache invalidation).',
      'Ignoring order status state machine design.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Assessment', duration: '90 mins', difficulty: 'Hard', description: '3 algorithmic coding questions.', tips: ['Pass all test cases', 'Check edge constraints'], commonMistakes: ['Overlooking large inputs'] },
      { round: 2, name: 'Round 2: Machine Coding Round', duration: '120 mins', difficulty: 'Hard', description: 'Implement an in-memory application (e.g., Coupon Management System, Delivery Routing).', tips: ['Write modular code', 'Handle custom exceptions'], commonMistakes: ['Incomplete driver code'] },
      { round: 3, name: 'Round 3: Technical DSA & LLD', duration: '60 mins', difficulty: 'Hard', description: 'Advanced DSA problem solving and class design.', tips: ['Explain time complexity', 'Apply design patterns'], commonMistakes: ['Poor code readability'] },
      { round: 4, name: 'Round 4: HLD System Design & Culture', duration: '60 mins', difficulty: 'Very Hard', description: 'High Level Design for hyper-local delivery + behavioral fit.', tips: ['Discuss Kafka streaming', 'Address real-time tracking'], commonMistakes: ['Scalability bottlenecks'] }
    ]
  },
  {
    id: 'zomato',
    name: 'Zomato',
    logo: '🔴',
    color: '#CB202D',
    industry: 'Food Delivery & Blinkit Quick Commerce',
    headquarters: 'Gurugram (India)',
    employeeCount: '8,000+',
    keyProducts: ['Zomato Delivery', 'Blinkit (10-Min Delivery)', 'District (Events & Dining)', 'Hyperpure B2B'],
    avgCtcFresher: '₹14L - ₹25L PA',
    avgCtcExperienced: '₹28L - ₹58L+ PA',
    overview: 'Technology-driven food experience leader operating food delivery, dining discovery, and Blinkit quick commerce.',
    technologies: ['PHP/Hack', 'Python', 'Go', 'React', 'Swift', 'Kotlin', 'MySQL', 'Redis', 'AWS'],
    culture: ['Speed and agility', 'Frugality', 'Continuous innovation', 'Extreme ownership', 'No corporate bureaucracy'],
    salaryRange: { min: 1400000, max: 3600000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT', 'Strong problem solving', 'High coding velocity', 'Practical product builder mindset'],
    difficulty: 'Hard',
    ratings: { overall: 4.1, workLifeBalance: 3.8, careerGrowth: 4.5, culture: 4.1 },
    interviewPrepTips: [
      'Focus heavily on practical application development, API speed, and fast problem solving.',
      'Practice building real-world features (e.g., Live Order Tracking, Cart Management).',
      'Show deep interest in quick commerce logistics and scaling.'
    ],
    rejectionMistakes: [
      'Over-engineering simple features.',
      'Inability to write clean, functional code under high pressure.',
      'Weak understanding of HTTP request caching and database indexing.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Challenge', duration: '90 mins', difficulty: 'Hard', description: '2-3 algorithmic problems focusing on arrays, strings, and maps.', tips: ['Write efficient code fast', 'Check memory limits'], commonMistakes: ['Time limit errors'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (DSA & Coding)', duration: '60 mins', difficulty: 'Hard', description: 'Algorithmic DSA problems and logic verification.', tips: ['Communicate clearly', 'Optimize space complexity'], commonMistakes: ['Brute force approach only'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (Machine Coding / Design)', duration: '90 mins', difficulty: 'Hard', description: 'Live feature design & executable coding with engineer.', tips: ['Write modular code', 'Add validation layers'], commonMistakes: ['Hardcoding logic'] },
      { round: 4, name: 'Round 4: Leadership & Founder\'s Fit', duration: '45 mins', difficulty: 'Medium', description: 'Behavioral review, ownership mindset, and product drive.', tips: ['Show extreme ownership', 'Highlight quick execution stories'], commonMistakes: ['Lacking drive'] }
    ]
  },
  {
    id: 'paytm',
    name: 'Paytm',
    logo: '🔵',
    color: '#002E6E',
    industry: 'Digital Payments & Financial Services',
    headquarters: 'Noida (India)',
    employeeCount: '20,000+',
    keyProducts: ['Paytm Payments App', 'Paytm Soundbox', 'Paytm POS Devices', 'Paytm Payment Gateway', 'Paytm Wealth'],
    avgCtcFresher: '₹10L - ₹18L PA',
    avgCtcExperienced: '₹20L - ₹42L+ PA',
    overview: 'India\'s digital payments pioneer enabling millions of merchants and consumers with UPI, POS, and financial tech.',
    technologies: ['Java', 'Spring Boot', 'Node.js', 'React', 'MySQL', 'Redis', 'Kafka', 'HBase'],
    culture: ['Speed of execution', 'Financial inclusion', 'Entrepreneurial spirit', 'Customer obsession', 'Resilience'],
    salaryRange: { min: 1000000, max: 2800000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT/ECE', '6.5+ CGPA', 'Strong Java & Microservices', 'High transaction system concepts'],
    difficulty: 'Medium',
    ratings: { overall: 3.8, workLifeBalance: 3.6, careerGrowth: 4.1, culture: 3.9 },
    interviewPrepTips: [
      'Focus on Java Spring Boot microservices, REST APIs, and database transactions.',
      'Understand payment gateway flows, double entry book-keeping, and distributed transactions (Saga pattern).',
      'Revise SQL joins, indexing, and Redis caching.'
    ],
    rejectionMistakes: [
      'Inability to prevent race conditions during concurrent wallet balance updates.',
      'Weak knowledge of Spring Boot annotations and dependency injection.',
      'Failing to handle network timeout retries in API integrations.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Test', duration: '75 mins', difficulty: 'Medium', description: 'DSA problems and CS fundamentals MCQs.', tips: ['Focus on clean execution', 'Pass all test cases'], commonMistakes: ['Syntax errors'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (Java & DSA)', duration: '60 mins', difficulty: 'Medium', description: 'Java Core concepts, Multithreading, and DSA problem solving.', tips: ['Explain thread safety', 'Revise Java collection framework'], commonMistakes: ['Weak collections knowledge'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (System Design)', duration: '60 mins', difficulty: 'Hard', description: 'Designing transactional systems (Payment Gateway, Wallet ledger).', tips: ['Address ACID properties', 'Explain message queue processing'], commonMistakes: ['Duplicate transaction vulnerability'] },
      { round: 4, name: 'Round 4: HR & Fitment', duration: '30 mins', difficulty: 'Easy', description: 'Culture match, background review, and joining availability.', tips: ['Show passion for fintech', 'Demonstrate resilience'], commonMistakes: ['Casual approach'] }
    ]
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    logo: '🔵',
    color: '#0C2340',
    industry: 'Fintech & Merchant Payments',
    headquarters: 'Bengaluru (India)',
    employeeCount: '3,500+',
    keyProducts: ['Razorpay Payment Gateway', 'RazorpayX Corporate Banking', 'Razorpay Capital', 'POS Machines'],
    avgCtcFresher: '₹15L - ₹24L PA',
    avgCtcExperienced: '₹28L - ₹55L+ PA',
    overview: 'Leading payment gateway and full-stack financial platform powering online payments for over 10M+ businesses.',
    technologies: ['Go', 'PHP/Laravel', 'Python', 'React', 'Node.js', 'AWS', 'MySQL', 'Kafka'],
    culture: ['Customer obsession', 'Transparency', 'High ownership', 'Continuous innovation', 'Work integrity'],
    salaryRange: { min: 1500000, max: 3800000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT', '7.0+ CGPA', 'Strong Machine Coding & API Design', 'Focus on reliability'],
    difficulty: 'Hard',
    ratings: { overall: 4.4, workLifeBalance: 4.2, careerGrowth: 4.5, culture: 4.5 },
    interviewPrepTips: [
      'Master Machine Coding round (building extensible, robust microservices in 90 minutes).',
      'Study Webhooks reliability, payment reconciliations, and API security (HMAC signatures).',
      'Focus on Go/PHP/Node.js API development paradigms.'
    ],
    rejectionMistakes: [
      'Failing to handle webhook idempotency in payment callback designs.',
      'Incomplete implementation during Machine Coding.',
      'Weak understanding of API status codes and rate limiting.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Screen', duration: '90 mins', difficulty: 'Hard', description: '2-3 DSA problems on CodeSignal.', tips: ['Pass all test cases', 'Write clean code'], commonMistakes: ['Corner test case failures'] },
      { round: 2, name: 'Round 2: Machine Coding Round', duration: '120 mins', difficulty: 'Hard', description: 'Implement an in-memory payment engine or notification service with unit tests.', tips: ['Follow clean architecture', 'Include solid validation logic'], commonMistakes: ['Lack of unit tests'] },
      { round: 3, name: 'Round 3: System Architecture (HLD)', duration: '60 mins', difficulty: 'Hard', description: 'High scale payment infrastructure design.', tips: ['Address transaction retries', 'Use Kafka for async events'], commonMistakes: ['Single point of failure'] },
      { round: 4, name: 'Round 4: Culture & Values Round', duration: '45 mins', difficulty: 'Medium', description: 'Alignment with Razorpay values, project discussion, and team fit.', tips: ['Demonstrate high ownership', 'Be clear and honest'], commonMistakes: ['Generic answers'] }
    ]
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    logo: '🟣',
    color: '#5F259F',
    industry: 'Digital Payments & Financial Distribution',
    headquarters: 'Bengaluru (India)',
    employeeCount: '5,000+',
    keyProducts: ['PhonePe UPI App', 'PhonePe SmartSpeaker', 'Indus Appstore', 'Share.Market (Investments)', 'Pincode (Hyperlocal)'],
    avgCtcFresher: '₹16L - ₹26L PA',
    avgCtcExperienced: '₹30L - ₹65L+ PA',
    overview: 'India\'s largest digital payments platform processing over 50%+ of all UPI transactions nationwide.',
    technologies: ['Java', 'Go', 'Python', 'React Native', 'HBase', 'Cassandra', 'Kafka', 'Aerospike'],
    culture: ['Positive impact', 'Zero tolerance for bad code', 'Ownership', 'Deep technical rigor', 'Data first'],
    salaryRange: { min: 1600000, max: 4200000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT', '7.5+ CGPA', 'Elite Machine Coding & High Throughput System Design'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.3, workLifeBalance: 4.1, careerGrowth: 4.5, culture: 4.3 },
    interviewPrepTips: [
      'PhonePe has an extremely high technical bar: master Machine Coding (OOP, Extensibility, Design Patterns).',
      'Prepare for ultra-high throughput system design (handling 250M+ daily UPI requests).',
      'Focus on distributed caches (Aerospike/Redis) and NoSQL storage (HBase).'
    ],
    rejectionMistakes: [
      'Submitting non-extensible code during the Machine Coding round.',
      'Inability to address database write bottlenecks during peak transactions.',
      'Weak understanding of distributed lock managers.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Assessment', duration: '90 mins', difficulty: 'Hard', description: '3 hard algorithmic coding problems.', tips: ['Aim for 100% test case pass rate', 'Optimize space time complexities'], commonMistakes: ['TLE on large test cases'] },
      { round: 2, name: 'Round 2: Machine Coding Round', duration: '120 mins', difficulty: 'Very Hard', description: 'Build an in-memory application (e.g., Splitwise, Flash Sale, Wallet Engine) with full driver code.', tips: ['Follow SOLID principles', 'Write extensible interfaces'], commonMistakes: ['Code doesn\'t compile or run'] },
      { round: 3, name: 'Round 3: Problem Solving & LLD', duration: '60 mins', difficulty: 'Hard', description: 'Advanced Graph/DP problem + Low Level Design review.', tips: ['Explain choices clearly', 'Use proper design patterns'], commonMistakes: ['Coupling classes'] },
      { round: 4, name: 'Round 4: High Level System Design & Fitment', duration: '60 mins', difficulty: 'Very Hard', description: 'Designing ultra-high throughput distributed system (UPI router).', tips: ['Address HBase data modeling', 'Explain async queueing'], commonMistakes: ['Vague database choices'] }
    ]
  },
  {
    id: 'cred',
    name: 'CRED',
    logo: '⬛',
    color: '#000000',
    industry: 'Premium Fintech & Rewards Platform',
    headquarters: 'Bengaluru (India)',
    employeeCount: '1,200+',
    keyProducts: ['CRED Pay', 'CRED Max (Rent & Utility)', 'CRED Cash', 'CRED Garage', 'CRED Escapes'],
    avgCtcFresher: '₹18L - ₹28L PA',
    avgCtcExperienced: '₹32L - ₹70L+ PA',
    overview: 'Exclusive high-trust platform rewarding financially trustworthy individuals with premium credit card and fintech experiences.',
    technologies: ['Go', 'Java', 'Kotlin', 'React Native', 'Flutter', 'Kafka', 'Redis', 'AWS'],
    culture: ['High trust', 'First principles thinking', 'Design excellence', 'Ownership', 'Craftsmanship'],
    salaryRange: { min: 1800000, max: 4500000, currency: 'INR' },
    eligibility: ['B.Tech CS or related', 'Exceptional coding velocity', 'Product design craftsmanship', 'Machine Coding mastery'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.4, workLifeBalance: 4.0, careerGrowth: 4.6, culture: 4.5 },
    interviewPrepTips: [
      'Focus heavily on design craftsmanship, modular code structure, and Machine Coding.',
      'Practice building clean Go/Java microservices with solid error handling.',
      'Understand high-security data encryption, financial privacy, and credit score integrations.'
    ],
    rejectionMistakes: [
      'Submitting messy, unorganized code during Machine Coding.',
      'Lack of attention to UI/UX edge cases or backend API performance.',
      'Showing reluctance to challenge assumptions.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Test', duration: '90 mins', difficulty: 'Hard', description: '3 hard algorithmic problems.', tips: ['Focus on fast clean logic', 'Pass all test cases'], commonMistakes: ['Time limit issues'] },
      { round: 2, name: 'Round 2: Machine Coding Round', duration: '120 mins', difficulty: 'Very Hard', description: 'Develop a fully functioning modular application with clean separation of concerns.', tips: ['Use clean package layouts', 'Implement unit tests'], commonMistakes: ['Monolithic single class implementations'] },
      { round: 3, name: 'Round 3: System Design & Craftsmanship', duration: '60 mins', difficulty: 'Very Hard', description: 'High-scale financial event architecture design.', tips: ['Focus on data security and caching', 'Address async message queues'], commonMistakes: ['Security gaps in API design'] },
      { round: 4, name: 'Round 4: Founder & Culture Fit', duration: '45 mins', difficulty: 'Medium', description: 'Behavioral review, design orientation, and first-principles thinking.', tips: ['Show passion for craft and design', 'Demonstrate high trust'], commonMistakes: ['Lack of product vision'] }
    ]
  },
  {
    id: 'freshworks',
    name: 'Freshworks',
    logo: '🟠',
    color: '#FF6600',
    industry: 'Enterprise SaaS & Customer Engagement',
    headquarters: 'San Mateo, CA (USA) / Chennai & Bengaluru (India)',
    employeeCount: '5,500+',
    keyProducts: ['Freshdesk', 'Freshservice', 'Freshsales', 'Freshchat', 'Freddy AI'],
    avgCtcFresher: '₹10L - ₹18L PA',
    avgCtcExperienced: '₹20L - ₹42L+ PA',
    overview: 'Global SaaS leader listed on NASDAQ offering intuitive customer engagement and IT service management software.',
    technologies: ['Ruby on Rails', 'Java', 'Python', 'React', 'Ember.js', 'MySQL', 'Redis', 'AWS'],
    culture: ['Happy work environment', 'Customer obsession', 'Craftsmanship', 'Inclusivity', 'Empowerment'],
    salaryRange: { min: 1000000, max: 2800000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT', '6.5+ CGPA', 'Strong Web Development & OOPs', 'Good problem solving'],
    difficulty: 'Medium',
    ratings: { overall: 4.3, workLifeBalance: 4.4, careerGrowth: 4.2, culture: 4.5 },
    interviewPrepTips: [
      'Review Web Development fundamentals: REST APIs, HTTP protocols, MVC architecture, and database design.',
      'Practice coding problems on arrays, strings, hash maps, and recursion.',
      'Understand multi-tenant SaaS architecture principles.'
    ],
    rejectionMistakes: [
      'Inability to explain MVC request-response lifecycle.',
      'Weak SQL join query skills.',
      'Lack of knowledge regarding SaaS business metrics.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Aptitude & Coding Test', duration: '90 mins', difficulty: 'Medium', description: 'Aptitude, basic CS MCQs, and 2 coding tasks.', tips: ['Solve coding tasks fast', 'Double check MCQs'], commonMistakes: ['Speed errors'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (DSA & Web)', duration: '60 mins', difficulty: 'Medium', description: 'Data structures coding and web fundamentals evaluation.', tips: ['Write clean readable code', 'Explain REST conventions'], commonMistakes: ['Poor code formatting'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (System Design & LLD)', duration: '60 mins', difficulty: 'Hard', description: 'Object oriented design & database schema design for SaaS modules.', tips: ['Focus on table indexing', 'Apply design patterns'], commonMistakes: ['Unnormalized database schemas'] },
      { round: 4, name: 'Round 4: HR & Fitment Interview', duration: '30 mins', difficulty: 'Easy', description: 'Culture match, team alignment, and career aspirations.', tips: ['Show positive energy', 'Discuss interest in SaaS products'], commonMistakes: ['Uninformed about Freshworks'] }
    ]
  },
  {
    id: 'postman',
    name: 'Postman',
    logo: '🟠',
    color: '#FF6C37',
    industry: 'API Platform & Developer Tools',
    headquarters: 'San Francisco, CA (USA) / Bengaluru (India)',
    employeeCount: '1,200+',
    keyProducts: ['Postman API Platform', 'Postman Collections', 'API Network', 'Postman Flows', 'Postman Mock Servers'],
    avgCtcFresher: '₹16L - ₹26L PA',
    avgCtcExperienced: '₹30L - ₹65L+ PA',
    overview: 'World\'s leading API platform used by over 30M+ developers and 500,000+ organizations globally.',
    technologies: ['JavaScript', 'TypeScript', 'Node.js', 'React', 'Electron', 'Go', 'AWS', 'Docker'],
    culture: ['Developer first', 'Curiosity and ownership', 'Openness', 'Quality craftsmanship', 'Fast iteration'],
    salaryRange: { min: 1600000, max: 4000000, currency: 'INR' },
    eligibility: ['B.Tech CS or related', 'Mastery in JavaScript/TypeScript & Web Internals', 'API & System architecture expertise'],
    difficulty: 'Hard',
    ratings: { overall: 4.5, workLifeBalance: 4.5, careerGrowth: 4.4, culture: 4.6 },
    interviewPrepTips: [
      'Master JavaScript / TypeScript internals (Event Loop, Asynchronous programming, Callbacks, Promises, Closures).',
      'Understand HTTP protocols (HTTP 1.1, HTTP/2, WebSockets, gRPC, REST, GraphQL).',
      'Practice designing API management platforms and developer tools.'
    ],
    rejectionMistakes: [
      'Weak understanding of browser execution contexts and Node.js event loops.',
      'Failing to handle asynchronous errors properly in JS code.',
      'Lack of appreciation for developer experience (DX).'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Assessment', duration: '90 mins', difficulty: 'Hard', description: 'JS/TS coding challenges, event loop tasks, and algorithmic questions.', tips: ['Master async code manipulation', 'Pass all test cases'], commonMistakes: ['Promise handling mistakes'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (JS Internals & DSA)', duration: '60 mins', difficulty: 'Hard', description: 'Deep dive JS concepts + DSA coding with live engineer.', tips: ['Explain Event Loop out loud', 'Write clean async code'], commonMistakes: ['Confusing closures'] },
      { round: 3, name: 'Round 3: System & API Design', duration: '60 mins', difficulty: 'Hard', description: 'Designing API ecosystem systems (Mock servers, Webhooks, Collection runners).', tips: ['Focus on developer friendliness', 'Address high-throughput payloads'], commonMistakes: ['Ignoring API security headers'] },
      { round: 4, name: 'Round 4: Culture & Values Fit', duration: '45 mins', difficulty: 'Easy', description: 'Developer empathy, past project walkthrough, and team alignment.', tips: ['Show passion for developer tools', 'Share open source contributions'], commonMistakes: ['Lack of empathy for developer tools'] }
    ]
  },
  {
    id: 'browserstack',
    name: 'BrowserStack',
    logo: '🟡',
    color: '#E3A008',
    industry: 'Testing Cloud & DevOps Infrastructure',
    headquarters: 'Dublin (Ireland) / Mumbai & Bengaluru (India)',
    employeeCount: '1,500+',
    keyProducts: ['Live Web Testing', 'Automate (Selenium Cloud)', 'App Live', 'Percy (Visual Testing)', 'Test Management'],
    avgCtcFresher: '₹14L - ₹22L PA',
    avgCtcExperienced: '₹26L - ₹50L+ PA',
    overview: 'World\'s leading software testing platform empowering over 50,000+ customers to test on 3,000+ real devices and browsers.',
    technologies: ['Ruby', 'Java', 'Node.js', 'React', 'C++', 'Python', 'AWS', 'Docker'],
    culture: ['Speed and agility', 'Frugality', 'Extreme ownership', 'Product excellence', 'Flat organization'],
    salaryRange: { min: 1400000, max: 3500000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT', '7.0+ CGPA', 'Strong Systems Programming & Networking', 'Automation mindset'],
    difficulty: 'Hard',
    ratings: { overall: 4.3, workLifeBalance: 4.1, careerGrowth: 4.4, culture: 4.3 },
    interviewPrepTips: [
      'Review OS internals: virtual machines, containerization (Docker), process isolation, and tunneling.',
      'Practice Machine Coding / System Design related to resource scheduling and device allocation.',
      'Master Data Structures: Graphs, Queues, Heaps, and Dynamic Arrays.'
    ],
    rejectionMistakes: [
      'Weak understanding of network tunneling (WebSockets, HTTP proxies).',
      'Inability to design a fair device allocation queue under high concurrency.',
      'Failing to handle browser crashes or timeout scenarios in design.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Test', duration: '90 mins', difficulty: 'Hard', description: '3 DSA questions focusing on queues, arrays, and graphs.', tips: ['Pass all test cases', 'Write optimal code'], commonMistakes: ['Memory limit errors'] },
      { round: 2, name: 'Round 2: Machine Coding / Tech Interview 1', duration: '90 mins', difficulty: 'Hard', description: 'Develop a resource allocation engine or rate limiter module.', tips: ['Write clean modular code', 'Add validation tests'], commonMistakes: ['Code execution failure'] },
      { round: 3, name: 'Round 3: System Design & Systems Programming', duration: '60 mins', difficulty: 'Hard', description: 'Designing real-time testing cloud architecture across 3000+ devices.', tips: ['Address device locking and connection latency', 'Use message brokers'], commonMistakes: ['Ignoring network latency'] },
      { round: 4, name: 'Round 4: HR & Fitment', duration: '30 mins', difficulty: 'Easy', description: 'Culture fit, career vision, and team collaboration.', tips: ['Show passion for DevOps tools', 'Be authentic'], commonMistakes: ['Generic answers'] }
    ]
  },
  {
    id: 'nutanix',
    name: 'Nutanix',
    logo: '🔵',
    color: '#024DA1',
    industry: 'Hybrid Multicloud & Hyperconverged Infra',
    headquarters: 'San Jose, CA (USA) / Bengaluru & Pune (India)',
    employeeCount: '8,500+',
    keyProducts: ['Nutanix Cloud Infrastructure (NCI)', 'AHV Hypervisor', 'Nutanix Database Service (NDB)', 'Files Storage'],
    avgCtcFresher: '₹18L - ₹28L PA',
    avgCtcExperienced: '₹32L - ₹65L+ PA',
    overview: 'Leader in hyperconverged infrastructure and enterprise cloud software unifying private and public clouds.',
    technologies: ['C++', 'Python', 'C', 'Go', 'Linux Kernel', 'KVM Hypervisor', 'Distributed Storage', 'Docker'],
    culture: ['Hungry, humble, honest', 'Customer obsession', 'Engineering focus', 'Work-life balance', 'Empowerment'],
    salaryRange: { min: 1800000, max: 4200000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS/IT', '7.5+ CGPA', 'Strong C/C++, Systems Programming & Distributed Systems'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.5, workLifeBalance: 4.6, careerGrowth: 4.4, culture: 4.6 },
    interviewPrepTips: [
      'Master C++ memory management, multi-threading, concurrency locks, and Distributed Systems concepts.',
      'Revise Operating Systems: Virtual memory, File systems, Hypervisors (KVM), and RAID configurations.',
      'Prepare for hard algorithmic DSA problems (Graphs, Trees, DP).'
    ],
    rejectionMistakes: [
      'Weak understanding of distributed consensus algorithms (Paxos / Raft).',
      'Inability to write thread-safe C++ code without memory leaks.',
      'Failing to explain file system inode structures.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Coding Assessment', duration: '90 mins', difficulty: 'Hard', description: '3 algorithmic DSA problems on HackerRank.', tips: ['Aim for 100% test case pass rate', 'Optimize space time complexities'], commonMistakes: ['TLE errors'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (C++ & Systems)', duration: '60 mins', difficulty: 'Hard', description: 'C++ smart pointers, multi-threading, and memory management algorithms.', tips: ['Explain memory locks', 'Write clean modern C++'], commonMistakes: ['Race condition bugs'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (DSA & OS Internals)', duration: '60 mins', difficulty: 'Very Hard', description: 'Hard graph/tree DSA + Linux file system & hypervisor concepts.', tips: ['Dry run code out loud', 'Explain context switching'], commonMistakes: ['Inability to explain OS internals'] },
      { round: 4, name: 'Round 4: System Design & Culture (3Hs)', duration: '60 mins', difficulty: 'Very Hard', description: 'Distributed storage design + Nutanix Hungry/Humble/Honest values assessment.', tips: ['Discuss Raft/Paxos consensus', 'Be humble and honest'], commonMistakes: ['Arrogance or faking knowledge'] }
    ]
  },
  {
    id: 'paloalto',
    name: 'Palo Alto Networks',
    logo: '🔴',
    color: '#FA4616',
    industry: 'Global Cybersecurity & AI Threat Prevention',
    headquarters: 'Santa Clara, CA (USA) / Bengaluru (India)',
    employeeCount: '15,000+',
    keyProducts: ['PA-Series Next-Gen Firewalls', 'Prisma Cloud', 'Cortex XDR', 'Unit 42 Threat Intelligence'],
    avgCtcFresher: '₹16L - ₹26L PA',
    avgCtcExperienced: '₹30L - ₹65L+ PA',
    overview: 'World\'s top cybersecurity giant protecting global enterprises with AI-driven firewalls, cloud security, and threat detection.',
    technologies: ['C', 'C++', 'Python', 'Go', 'Linux Kernel', 'Distributed Systems', 'DPDK', 'AWS'],
    culture: ['Disruption', 'Execution', 'Collaboration', 'Integrity', 'Inclusion'],
    salaryRange: { min: 1600000, max: 4000000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT/EC', '7.0+ CGPA', 'Strong Computer Networks, OS, & Security fundamentals'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.5, workLifeBalance: 4.3, careerGrowth: 4.5, culture: 4.5 },
    interviewPrepTips: [
      'Master Computer Networks: Deep packet inspection (DPI), TLS/SSL handshakes, Firewalls, TCP/IP, and DNS security.',
      'Revise C/C++ systems programming, DPDK (Data Plane Development Kit), and Linux Kernel networking.',
      'Practice graph algorithms and high-speed data matching structures.'
    ],
    rejectionMistakes: [
      'Weak understanding of packet filtering pipelines and network attacks (DDoS, MITM).',
      'Inability to write high-performance C code without memory locks.',
      'Failing basic cryptography concepts (Symmetric vs Asymmetric, AES, RSA).'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Test', duration: '90 mins', difficulty: 'Hard', description: 'Networks MCQs, Security basics, C/C++ concepts, and 2 coding tasks.', tips: ['Revise TLS & TCP/IP', 'Solve coding fast'], commonMistakes: ['Network MCQ mistakes'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (Networks & Security)', duration: '60 mins', difficulty: 'Hard', description: 'Deep dive into firewall architectures, packet routing, and security protocols.', tips: ['Explain packet lifecycle', 'Detail SSL handshakes'], commonMistakes: ['Vague security definitions'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (DSA & C++)', duration: '60 mins', difficulty: 'Hard', description: 'High speed string matching, tries, graphs, and multi-threading.', tips: ['Use Aho-Corasick or Trie for pattern matching', 'Optimize memory'], commonMistakes: ['Suboptimal pattern matching'] },
      { round: 4, name: 'Round 4: System Design & Culture Fit', duration: '60 mins', difficulty: 'Very Hard', description: 'Designing high throughput security log analytics engine + behavioral review.', tips: ['Address Kafka log ingestion', 'Explain zero-trust access'], commonMistakes: ['Log processing bottleneck'] }
    ]
  },
  {
    id: 'databricks',
    name: 'Databricks',
    logo: '🔴',
    color: '#FF3621',
    industry: 'Unified Data Lakehouse & AI Platform',
    headquarters: 'San Francisco, CA (USA) / Bengaluru (India)',
    employeeCount: '7,000+',
    keyProducts: ['Databricks Lakehouse', 'Apache Spark', 'Delta Lake', 'MLflow', 'Dolly LLM', 'Unity Catalog'],
    avgCtcFresher: '₹28L - ₹42L PA',
    avgCtcExperienced: '₹50L - ₹100L+ PA',
    overview: 'Pioneer of the Data Lakehouse architecture created by the original founders of Apache Spark and MLflow.',
    technologies: ['Scala', 'Java', 'Python', 'C++', 'Apache Spark', 'Kubernetes', 'AWS', 'GCP', 'Azure'],
    culture: ['Customer obsession', 'Engineering excellence', 'First principles', 'Transparency', 'Bias for action'],
    salaryRange: { min: 2800000, max: 7000000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech CS or related', 'Elite problem solving', 'Deep knowledge of distributed systems & DB query engines'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.6, workLifeBalance: 4.1, careerGrowth: 4.7, culture: 4.6 },
    interviewPrepTips: [
      'Databricks has one of the highest technical bars globally: master Distributed Systems, Database Query Engines, and C++/Scala.',
      'Practice designing query execution planners, columnar storage formats (Parquet/ORC), and LSM trees.',
      'Master LeetCode Hard algorithms (Segment Trees, Hard Graphs, Dynamic Programming).'
    ],
    rejectionMistakes: [
      'Lack of knowledge regarding query optimization, join strategies (Broadcast Hash Join vs Sort Merge Join).',
      'Inability to write bug-free distributed computing algorithms.',
      'Failing basic concurrency memory model questions.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Assessment', duration: '90 mins', difficulty: 'Very Hard', description: '3 LeetCode Hard algorithmic questions on CodeSignal.', tips: ['Aim for 100% test case pass rate', 'Optimize memory and speed'], commonMistakes: ['TLE errors'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (DSA & Systems)', duration: '60 mins', difficulty: 'Very Hard', description: 'Hard algorithmic DSA problem solving + deep dive into memory/concurrency.', tips: ['Propose optimal time complexity first', 'Dry run code out loud'], commonMistakes: ['Brute force approach'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (Codebase / Machine Coding)', duration: '90 mins', difficulty: 'Very Hard', description: 'Building a mini query engine or data parser component in real-time.', tips: ['Follow OOP and clean code principles', 'Include tests'], commonMistakes: ['Code doesn\'t compile'] },
      { round: 4, name: 'Round 4: System Design & Founder Fit', duration: '60 mins', difficulty: 'Very Hard', description: 'High scale distributed data platform design + engineering culture fit.', tips: ['Explain storage compute separation', 'Detail Delta log transaction validity'], commonMistakes: ['Vague distributed storage concepts'] }
    ]
  },
  {
    id: 'snowflake',
    name: 'Snowflake',
    logo: '🔵',
    color: '#29B5E8',
    industry: 'Cloud Data Platform & Analytics',
    headquarters: 'Bozeman, MT (USA) / Pune & Bengaluru (India)',
    employeeCount: '7,000+',
    keyProducts: ['Snowflake Data Cloud', 'Snowpark', 'Cortex AI', 'Data Marketplace'],
    avgCtcFresher: '₹26L - ₹40L PA',
    avgCtcExperienced: '₹48L - ₹90L+ PA',
    overview: 'Cloud data warehousing pioneer delivering instant scaling, separation of storage and compute, and secure data sharing.',
    technologies: ['C++', 'Java', 'FoundationDB', 'Python', 'React', 'AWS', 'Azure', 'GCP'],
    culture: ['Put customers first', 'Own it', 'Think big', 'Be clear', 'Get it done'],
    salaryRange: { min: 2600000, max: 6500000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT', 'Elite coding & systems design background', 'Database engine & storage internals expertise'],
    difficulty: 'Very Hard',
    ratings: { overall: 4.5, workLifeBalance: 4.2, careerGrowth: 4.6, culture: 4.5 },
    interviewPrepTips: [
      'Master Database Internals: Columnar storage, Micro-partitions, B-Trees, Query Optimization, Vectorized execution.',
      'Prepare for C++ or Java high-performance multi-threading coding.',
      'Focus on designing cloud-native distributed data warehouses.'
    ],
    rejectionMistakes: [
      'Weak understanding of columnar storage benefits over row storage.',
      'Failing to scale distributed query compilation without memory lock contention.',
      'Inability to write clean, optimal code under time pressure.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Technical Challenge', duration: '90 mins', difficulty: 'Very Hard', description: '3 hard algorithmic DSA problems on HackerRank.', tips: ['Solve all test cases', 'Manage time per problem'], commonMistakes: ['Suboptimal algorithms'] },
      { round: 2, name: 'Round 2: Technical Interview 1 (DSA & Concurrency)', duration: '60 mins', difficulty: 'Very Hard', description: 'Advanced algorithmic problem solving + thread safety evaluation.', tips: ['Explain thread safety out loud', 'Write clean code'], commonMistakes: ['Deadlock bugs'] },
      { round: 3, name: 'Round 3: Technical Interview 2 (Systems & Database)', duration: '60 mins', difficulty: 'Very Hard', description: 'Deep dive into database execution layers, caching, and storage micro-partitioning.', tips: ['Address data pruning', 'Explain vectorized execution'], commonMistakes: ['Vague database internals knowledge'] },
      { round: 4, name: 'Round 4: System Design & Culture', duration: '60 mins', difficulty: 'Very Hard', description: 'Designing scalable multi-tenant cloud storage engines + Snowflake core values fit.', tips: ['Highlight storage-compute decoupling', 'Address multi-region replication'], commonMistakes: ['Single tenant assumptions'] }
    ]
  },
  {
    id: 'tcs',
    name: 'TCS',
    logo: '🔷',
    color: '#005587',
    industry: 'Global IT Services & Digital Consulting',
    headquarters: 'Mumbai (India)',
    employeeCount: '600,000+',
    keyProducts: ['TCS BaNCS (Banking Platform)', 'TCS iON', 'Ignio AI', 'TCS MasterCraft'],
    avgCtcFresher: '₹3.5L - ₹9L PA (Ninja/Digital/Prime)',
    avgCtcExperienced: '₹10L - ₹25L+ PA',
    overview: 'India\'s largest IT services company serving Fortune 500 clients across 46+ countries.',
    technologies: ['Java', 'Python', '.NET', 'SAP', 'Oracle', 'SQL', 'Angular', 'Spring'],
    culture: ['Continuous learning', 'Global exposure', 'Process-driven', 'Work-life balance', 'iEvolve platform'],
    salaryRange: { min: 350000, max: 900000, currency: 'INR' },
    eligibility: ['Any Engineering/BSc/BCA degree', '60%+ aggregate', 'No active backlogs', 'Gap ≤ 2 years'],
    difficulty: 'Easy',
    ratings: { overall: 3.9, workLifeBalance: 4.2, careerGrowth: 3.7, culture: 4.0 },
    interviewPrepTips: [
      'Prepare thoroughly for TCS NQT (Numerical, Verbal, Reasoning, and Basic Coding).',
      'Revise basic C/Java/Python syntax, loops, strings, and OOPs pillars.',
      'Be clear on SQL basics (SELECT, GROUP BY, Joins, Primary Keys).'
    ],
    rejectionMistakes: [
      'Inability to write basic string reversal or palindrome checking code.',
      'Failing basic quantitative aptitude time & work calculations.',
      'Refusing relocation or night shift flexibility.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: TCS NQT Assessment', duration: '180 mins', difficulty: 'Easy', description: 'Quantitative aptitude, English, logical reasoning, and 2 basic coding tasks.', tips: ['Practice RS Aggarwal math', 'Revise basic loops'], commonMistakes: ['Time mismanagement'] },
      { round: 2, name: 'Round 2: Technical Interview', duration: '45 mins', difficulty: 'Easy', description: 'Evaluation of coding loops, syntax basics, SQL queries, and project explanation.', tips: ['Know your college project details', 'Explain OOPS pillars'], commonMistakes: ['Inability to explain project'] },
      { round: 3, name: 'Round 3: Managerial & HR Interview', duration: '20 mins', difficulty: 'Easy', description: 'Background verification, shift scheduling, relocation, and communication check.', tips: ['Show positive attitude', 'Express relocation flexibility'], commonMistakes: ['Strict location restrictions'] }
    ]
  },
  {
    id: 'infosys',
    name: 'Infosys',
    logo: '🟩',
    color: '#007CC3',
    industry: 'IT Consulting & Cloud Services',
    headquarters: 'Bengaluru (India)',
    employeeCount: '320,000+',
    keyProducts: ['Finacle Core Banking', 'Infosys Topaz (Generative AI)', 'Infosys Cobalt (Cloud)', 'Lex Platform'],
    avgCtcFresher: '₹3.6L - ₹9.5L PA (SE / DSE / Specialist)',
    avgCtcExperienced: '₹10L - ₹24L+ PA',
    overview: 'Global IT consulting powerhouse with deep expertise in digital transformation and cloud services.',
    technologies: ['Java', 'Python', '.NET', 'Angular', 'React', 'AWS', 'Azure', 'Salesforce'],
    culture: ['Learning culture', 'Lex platform', 'Client focus', 'Innovation labs', 'Diversity'],
    salaryRange: { min: 360000, max: 950000, currency: 'INR' },
    eligibility: ['BE/B.Tech/ME/M.Tech/MCA', '60%+ in all academics', 'No active backlogs', 'Gap ≤ 2 years'],
    difficulty: 'Easy',
    ratings: { overall: 3.9, workLifeBalance: 4.1, careerGrowth: 3.8, culture: 4.1 },
    interviewPrepTips: [
      'Prepare InfyTQ / HackWithInfy for higher packages (Specialist Programmer & DSE roles).',
      'Revise OOPs concepts, DBMS SQL joins, normalization, and basic DSA.',
      'Prepare your final year college project walkthrough.'
    ],
    rejectionMistakes: [
      'Confusing Primary Key vs Unique Key in SQL.',
      'Weak verbal communication skills during the interview.',
      'Inability to write basic recursive functions.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Aptitude & Reasoning Test', duration: '95 mins', difficulty: 'Easy', description: 'Math, analytical reasoning, grammar, and pseudo-code queries.', tips: ['Practice logical reasoning grids', 'Trace pseudo-code carefully'], commonMistakes: ['Rushing pseudo-code tracing'] },
      { round: 2, name: 'Round 2: Technical Interview', duration: '45 mins', difficulty: 'Easy', description: 'Basic string manipulation, array operations, SQL queries, and project review.', tips: ['Explain your final year project', 'Write clean simple code'], commonMistakes: ['Vague project explanation'] },
      { round: 3, name: 'Round 3: HR Interview', duration: '15 mins', difficulty: 'Easy', description: 'Motivation, background, relocation, and communication check.', tips: ['Be polite and articulate', 'Confirm flexibility'], commonMistakes: ['Uncertain about joining timeline'] }
    ]
  },
  {
    id: 'wipro',
    name: 'Wipro',
    logo: '🌐',
    color: '#341C5C',
    industry: 'Global IT Services & Digital Systems',
    headquarters: 'Bengaluru (India)',
    employeeCount: '230,000+',
    keyProducts: ['Wipro ai360', 'Wipro HOLMES AI', 'Wipro VirtuaDesk', 'Digital Rig'],
    avgCtcFresher: '₹3.5L - ₹6.5L PA (Elite/Turbo)',
    avgCtcExperienced: '₹9L - ₹22L+ PA',
    overview: 'Technology services leader with strong presence in enterprise IT, cloud, and digital transformation.',
    technologies: ['Java', 'Python', '.NET', 'SAP', 'ServiceNow', 'Salesforce', 'Azure', 'React'],
    culture: ['Entrepreneurial spirit', 'Caring environment', 'Sustainability focus', 'Innovation', 'Collaboration'],
    salaryRange: { min: 350000, max: 650000, currency: 'INR' },
    eligibility: ['Any Engineering degree', '60%+ aggregate', 'No backlogs during exam', 'Gap ≤ 1 year'],
    difficulty: 'Easy',
    ratings: { overall: 3.8, workLifeBalance: 4.1, careerGrowth: 3.6, culture: 3.9 },
    interviewPrepTips: [
      'Practice Wipro Elite NTH (National Talent Hunt) quantitative and verbal sections.',
      'Revise basic C/Java programming syntax, arrays, strings, and SQL SELECT queries.',
      'Be clear on basic computer network concepts (IP, MAC address, HTTP).'
    ],
    rejectionMistakes: [
      'Leaving easy quantitative questions unattempted due to slow speed.',
      'Inability to write basic loop logic.',
      'Lack of clear communication.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Assessment (NLTH)', duration: '60 mins', difficulty: 'Easy', description: 'Numerical ability, logical reasoning, and basic coding/verbal MCQ sections.', tips: ['Pace is critical', 'Eliminate wrong options fast'], commonMistakes: ['Overthinking MCQs'] },
      { round: 2, name: 'Round 2: Technical Interview', duration: '30 mins', difficulty: 'Easy', description: 'OOPS, operating system processes, DBMS keys, and final-year project.', tips: ['Revise basic Java/Python OOPS', 'Describe project goals clearly'], commonMistakes: ['Weak basic definitions'] },
      { round: 3, name: 'Round 3: HR Interview', duration: '15 mins', difficulty: 'Easy', description: 'Shifts adaptability, location options, and background verification.', tips: ['Confirm location flexibility', 'Maintain pleasant demeanor'], commonMistakes: ['Refusing night shifts'] }
    ]
  },
  {
    id: 'cognizant',
    name: 'Cognizant',
    logo: '🔵',
    color: '#1262BF',
    industry: 'Digital Transformation & Enterprise IT',
    headquarters: 'Teaneck, NJ (USA) / Chennai & Hyderabad (India)',
    employeeCount: '345,000+',
    keyProducts: ['Cognizant Neuro', 'Cognizant TriZetto Healthcare Platform', 'Intuitive Operations'],
    avgCtcFresher: '₹4L - ₹10L PA (GenC / GenC Elevate / GenC Pro)',
    avgCtcExperienced: '₹10L - ₹25L+ PA',
    overview: 'Digital transformation partner helping companies modernize technology and evolve their businesses.',
    technologies: ['Java', '.NET', 'Python', 'React', 'Angular', 'AWS', 'Salesforce', 'SAP'],
    culture: ['Client partnership', 'Diversity', 'Continuous learning', 'Hybrid work', 'Community impact'],
    salaryRange: { min: 400000, max: 1000000, currency: 'INR' },
    eligibility: ['BE/B.Tech/ME/M.Tech/MCA', '60%+ aggregate', 'No active backlogs', 'Good English communication'],
    difficulty: 'Easy',
    ratings: { overall: 3.9, workLifeBalance: 4.0, careerGrowth: 3.8, culture: 4.0 },
    interviewPrepTips: [
      'Prepare for Cognizant GenC / GenC Elevate assessment (Advanced Coding & Data Structures).',
      'Revise OOPS principles, SQL normalization, joins, and HTML/CSS web basics.',
      'Practice English verbal communication and structured storytelling.'
    ],
    rejectionMistakes: [
      'Failing compilation in the GenC Elevate coding section.',
      'Weak SQL query writing (JOINs, HAVING clause).',
      'Stuttering or lack of confidence during communication evaluation.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: GenC Online Assessment', duration: '90 mins', difficulty: 'Easy', description: 'Aptitude, analytical reasoning, English, and pseudocode analysis.', tips: ['Focus on English accuracy', 'Trace pseudocode fast'], commonMistakes: ['Rushing verbal questions'] },
      { round: 2, name: 'Round 2: Technical Interview', duration: '30 mins', difficulty: 'Easy', description: 'OOPS concepts, SQL queries, HTML/CSS, and project explanation.', tips: ['Explain basic Java/Python OOPS', 'Know college project details'], commonMistakes: ['Unclear project scope'] },
      { round: 3, name: 'Round 3: HR Interview', duration: '15 mins', difficulty: 'Easy', description: 'Relocation preferences, shifts scheduling, background check.', tips: ['Show high enthusiasm', 'Agree to all location options'], commonMistakes: ['Strict location demands'] }
    ]
  },
  {
    id: 'accenture',
    name: 'Accenture',
    logo: '🟣',
    color: '#A200FF',
    industry: 'Global Management Consulting & IT Services',
    headquarters: 'Dublin (Ireland) / Bengaluru, Hyderabad & Gurugram (India)',
    employeeCount: '740,000+',
    keyProducts: ['Accenture AI Navigator', 'myWizard Automation', 'Accenture SynOps', 'Cloud First Platform'],
    avgCtcFresher: '₹4.5L - ₹12L PA (ASE / FSE roles)',
    avgCtcExperienced: '₹12L - ₹30L+ PA',
    overview: 'Global professional services company with leading capabilities in digital, cloud, and security.',
    technologies: ['Java', '.NET', 'Python', 'AWS', 'Salesforce', 'React', 'SAP', 'DevOps'],
    culture: ['Deliver value', 'One global team', 'Inclusion and diversity', 'Respect for individual', 'Best talent'],
    salaryRange: { min: 450000, max: 1200000, currency: 'INR' },
    eligibility: ['B.Tech/M.Tech/MCA/M.Sc', '65%+ aggregate', 'No active backlogs', 'Strong logical reasoning'],
    difficulty: 'Medium',
    ratings: { overall: 4.1, workLifeBalance: 4.2, careerGrowth: 4.1, culture: 4.2 },
    interviewPrepTips: [
      'Prepare for Cognitive & Technical Assessment (MS Office, Networking, Pseudo-code, Fundamentals).',
      'Practice Coding round: Arrays, Strings, Sorting, and Hash Tables.',
      'Revise Communication Assessment (Reading, Listening, Repetition, and Grammar).'
    ],
    rejectionMistakes: [
      'Low score in the automated Communication Assessment round.',
      'Failing pseudo-code outputs in cognitive assessment.',
      'Inability to answer SDLC phase questions.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Cognitive & Technical Assessment', duration: '90 mins', difficulty: 'Medium', description: 'Cognitive assessment, analytical reasoning, verbal, and technical MCQs.', tips: ['Pace for speed', 'Revise MS Office & Pseudo-code'], commonMistakes: ['Struggling on multi-step reasoning'] },
      { round: 2, name: 'Round 2: Coding Assessment', duration: '45 mins', difficulty: 'Medium', description: '2 basic-to-medium DSA challenges (arrays, lists, search).', tips: ['Write bug-free logic', 'Check edge cases'], commonMistakes: ['Syntax errors'] },
      { round: 3, name: 'Round 3: Communication Assessment', duration: '20 mins', difficulty: 'Easy', description: 'Automated voice reading, sentence repetition, and fluency test.', tips: ['Speak clearly in quiet room', 'Maintain steady pace'], commonMistakes: ['Background noise interference'] },
      { round: 4, name: 'Round 4: Technical & HR Interview', duration: '30 mins', difficulty: 'Medium', description: 'Project walkthrough, OOPS concepts, agile methodology, and culture fit.', tips: ['Detail project architecture', 'Show teamwork stories'], commonMistakes: ['Vague project answers'] }
    ]
  },
  {
    id: 'capgemini',
    name: 'Capgemini',
    logo: '🔷',
    color: '#0070AD',
    industry: 'Technology Transformation & Consulting',
    headquarters: 'Paris (France) / Bengaluru, Mumbai & Hyderabad (India)',
    employeeCount: '340,000+',
    keyProducts: ['Capgemini Perform AI', 'Capgemini Cloud Platform', 'RAISE AI Infrastructure'],
    avgCtcFresher: '₹4L - ₹7.5L PA',
    avgCtcExperienced: '₹9L - ₹22L+ PA',
    overview: 'Multinational information technology service and consulting company specializing in digital transformation.',
    technologies: ['Java', '.NET', 'React', 'Angular', 'Python', 'Cloud Services', 'Oracle', 'SQL'],
    culture: ['Seven values', 'Honesty', 'Boldness', 'Trust', 'Freedom', 'Fun', 'Simplicity'],
    salaryRange: { min: 400000, max: 1000000, currency: 'INR' },
    eligibility: ['B.Tech CS/IT/ECE', '60%+ aggregate', 'No active backlogs', 'Good logical speed'],
    difficulty: 'Easy',
    ratings: { overall: 3.9, workLifeBalance: 4.1, careerGrowth: 3.7, culture: 4.0 },
    interviewPrepTips: [
      'Prepare for Capgemini Pseudo Code & Essay Writing online test.',
      'Revise Java/C++ OOPS concepts, basic SQL queries, and DBMS data models.',
      'Be articulate about your college engineering projects.'
    ],
    rejectionMistakes: [
      'Errors in pseudocode logic tracing.',
      'Weak SQL query writing.',
      'Unclear communication during behavioral HR check.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Aptitude & Pseudocode Test', duration: '75 mins', difficulty: 'Easy', description: 'Numerical aptitude, analytical reasoning, pseudocode analysis, and English.', tips: ['Practice loop logic tracing', 'Focus on quantitative accuracy'], commonMistakes: ['Loop tracing errors'] },
      { round: 2, name: 'Round 2: Technical Interview', duration: '30 mins', difficulty: 'Easy', description: 'Conceptual OOPS basics, primary SQL constructs, and project explanation.', tips: ['Explain basic Java/Python OOPS', 'Know project layout'], commonMistakes: ['Inability to explain project scope'] },
      { round: 3, name: 'Round 3: HR Interview', duration: '15 mins', difficulty: 'Easy', description: 'Location, joining procedures, and shift schedules compliance check.', tips: ['Agree to all shift and relocation options', 'Present long-term goals'], commonMistakes: ['Location restrictions'] }
    ]
  },
  {
    id: 'zoho',
    name: 'Zoho',
    logo: '🟡',
    color: '#E4272B',
    industry: 'Bootstrapped SaaS & Business Software',
    headquarters: 'Chennai & Tenkasi (India)',
    employeeCount: '15,000+',
    keyProducts: ['Zoho One', 'Zoho CRM', 'Zoho Books', 'Zoho Mail', 'Zoho Creator', 'Deluge Scripting'],
    avgCtcFresher: '₹4.5L - ₹9L PA',
    avgCtcExperienced: '₹12L - ₹28L+ PA',
    overview: 'India\'s bootstrapped SaaS giant with 55+ products serving 80M+ users globally without any VC funding.',
    technologies: ['Java', 'C', 'Python', 'Deluge', 'JavaScript', 'React', 'MySQL', 'Redis'],
    culture: ['No VC funding pride', 'Long-term thinking', 'Employee ownership', 'Rural hiring', 'Product-first'],
    salaryRange: { min: 400000, max: 900000, currency: 'INR' },
    eligibility: ['Any degree (No CGPA bar)', 'Strong raw logical thinking', 'Programming aptitude', 'Passion for code'],
    difficulty: 'Medium',
    ratings: { overall: 4.5, workLifeBalance: 4.6, careerGrowth: 4.4, culture: 4.7 },
    interviewPrepTips: [
      'Zoho does NOT care about CGPA; focus 100% on raw problem-solving speed and custom data structure logic.',
      'Practice Advanced C/Java programming: String manipulation, Array puzzles, Pattern printing, and Custom Linked Lists.',
      'Prepare for Round 3 (Design / Application Development from scratch without libraries).'
    ],
    rejectionMistakes: [
      'Relying on built-in library functions instead of writing core logic from scratch.',
      'Failing to handle matrix/string array boundary index constraints.',
      'Giving up early on complex logic puzzles.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Written C / Java Aptitude & Logic', duration: '90 mins', difficulty: 'Medium', description: 'Complex C output prediction, pointers, loops, and math puzzles.', tips: ['Master pointer arithmetic', 'Trace loops manually'], commonMistakes: ['Pointer output miscalculation'] },
      { round: 2, name: 'Round 2: Basic Programming & Algorithms', duration: '90 mins', difficulty: 'Hard', description: '5 algorithmic programming problems (Matrix rotation, String parsing, Custom Sorting).', tips: ['Write code from scratch', 'Avoid library shortcuts'], commonMistakes: ['Using built-in shortcuts'] },
      { round: 3, name: 'Round 3: Advanced Programming & Application Design', duration: '180 mins', difficulty: 'Hard', description: 'Build a working application (e.g., Snake Game, Railway Reservation, Banking Terminal) from scratch.', tips: ['Focus on working executable logic', 'Write modular methods'], commonMistakes: ['Incomplete executable application'] },
      { round: 4, name: 'Round 4: Technical & HR Interview', duration: '45 mins', difficulty: 'Medium', description: 'Code walkthrough, stability check, and long-term career commitment.', tips: ['Show passion for long-term learning', 'Highlight self-taught projects'], commonMistakes: ['Appearing eager to switch jobs fast'] }
    ]
  },
  {
    id: 'deloitte',
    name: 'Deloitte',
    logo: '🟢',
    color: '#86BC25',
    industry: 'Professional Services & Tech Consulting',
    headquarters: 'London (UK) / Hyderabad, Bengaluru & Gurugram (India)',
    employeeCount: '450,000+',
    keyProducts: ['Deloitte Omnia AI', 'CortexAI', 'Tax & Advisory Platforms', 'Enterprise Cloud Migration'],
    avgCtcFresher: '₹6L - ₹14L PA',
    avgCtcExperienced: '₹14L - ₹30L+ PA',
    overview: 'World\'s largest professional services network offering audit, consulting, tax, and advisory services.',
    technologies: ['SAP', 'Salesforce', 'Python', 'Java', 'Power BI', 'Azure', 'Tableau', 'SQL'],
    culture: ['Client excellence', 'Inclusion', 'Leadership development', 'Global mobility', 'Well-being focus'],
    salaryRange: { min: 600000, max: 1500000, currency: 'INR' },
    eligibility: ['B.Tech/MBA', '60%+ aggregate', 'Strong analytical & consulting skills', 'Good communication'],
    difficulty: 'Medium',
    ratings: { overall: 4.1, workLifeBalance: 3.9, careerGrowth: 4.2, culture: 4.1 },
    interviewPrepTips: [
      'Prepare for Business Technology Case Study questions and data analytics scenarios.',
      'Revise SQL queries, Power BI / Tableau dashboarding concepts, and basic Python/Java.',
      'Demonstrate structured consulting communication skills.'
    ],
    rejectionMistakes: [
      'Unstructured case study answers.',
      'Weak SQL join and aggregation query skills.',
      'Poor business presentation posture.'
    ],
    hiringRounds: [
      { round: 1, name: 'Round 1: Online Aptitude & Business Logic', duration: '60 mins', difficulty: 'Medium', description: 'Case study arithmetic, logical, and verbal reasoning online test.', tips: ['Practice case math', 'Maintain high speed'], commonMistakes: ['Case study time bottleneck'] },
      { round: 2, name: 'Round 2: Coding & DBMS Assessment', duration: '60 mins', difficulty: 'Medium', description: 'Basic programming challenges, SQL setups, and database designs.', tips: ['Write clean SQL', 'Ensure optimal programming logic'], commonMistakes: ['Confused SQL operations'] },
      { round: 3, name: 'Round 3: Tech Consulting & Case Interview', duration: '45 mins', difficulty: 'Medium', description: 'Tech consulting scenarios, system architecture presentation, and client interaction fit.', tips: ['Use structured frameworks', 'Explain tech solutions logically'], commonMistakes: ['Generic answers'] },
      { round: 4, name: 'Round 4: Partner / HR Interview', duration: '30 mins', difficulty: 'Easy', description: 'Culture match, leadership potential, and professional demeanor check.', tips: ['Be articulate and confident', 'Prepare STAR leadership stories'], commonMistakes: ['Lack of consulting drive'] }
    ]
  }
];
