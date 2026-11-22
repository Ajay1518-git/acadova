
export const courseDatabase = {
  // Computer Science
  CSE0001: 'Digital Literacy',
  CSE0002: 'Open Source Software (Linux Administration)',
  CSE1021: 'Introduction to Problem Solving and Programming',
  CSE2001: 'Object Oriented Programming With C++',
  CSE2002: 'Data Structures and Algorithms',
  CSE2003: 'Computer Architecture and Organization',
  CSE2004: 'Theory Of Computation And Compiler Design',
  CSE2006: 'Programming in Java',
  CSE3001: 'Database Management Systems',
  CSE3003: 'Operating System',
  CSE3004: 'Design and Analysis of Algorithms',
  CSE3005: 'Software Engineering',
  CSE3006: 'Computer Networks',
  CSE3011: 'Python Programming',
  CSE3015: 'AWS Cloud Practitioner',
  CSE3016: 'AWS Solution Architect',
  CSE4001: 'Internet and Web Programming',

  // Other Computing Courses
  CSA2001: 'Fundamentals in AI and ML',
  CDS3005: 'Foundations of Data Science',
  CSD3010: 'Cyber Physical Systems',
  CSG2003: 'Human Computer Interaction',
  ONS2004: 'Technology Entrepreneurship',
  ONS3005: 'Cloud Computing',
  ONS3009: 'Parallel and Distributed Computing',
  ONS3022: 'Internet of Things and its Applications',
  ONS5080: 'Marketing Analytics',
  ONL1022: 'Industrial IoT Markets and Security',
  ONL1028: 'The Bits and Bytes of Computer Networking',
  ONL1032: 'IBM AI Engineering Professional Certificate',

  // Mathematics
  MAT1003: 'Calculus',
  MAT2002: 'Discrete Mathematics and Graph Theory',
  MAT2003: 'Applied Numerical methods',
  MAT2004: 'Operations Research',
  MAT2005: 'Transform Techniques and Difference Equations',
  MAT3002: 'Applied Linear Algebra',
  MAT3003: 'Probability, Statistics and Reliability',
  MAT3004: 'Random Process',
  MAT3008: 'Computational Game Theory',

  // Physics, Chemistry and Biology
  PHY1003: 'Introduction to Computational Physics',
  PHY2011: 'Biophysics',
  CHY1005: 'Introduction to Computational chemistry',
  CHY1006: 'Environmental Sustainability',
  CHY2007: 'Modeling And Simulation Of Biological Systems',
  BIO1501: 'Bio Inspired Design',

  // Engineering
  EEE1001: 'Electric Circuits and Systems',
  ECE2002: 'Digital Logic Design',
  ECE3004: 'Microprocessors And Microcontrollers',
  MEE2014: 'Engineering Design and Modelling',
  MEA3015: 'UNMANNED AERIAL VEHICLES',
  EAC4012: 'Body Area Networks',

  // Communication and Skills
  ENG1004: 'EFFECTIVE TECHNICAL COMMUNICATION',
  ENG2005: 'Advanced Technical Communication',
  ENG3001: 'Introduction to Computational Linguistics',
  SST1003: 'Professional Communication Skills for Engineers',
  SST2003: 'Dynamics of workplace communication Skills',
  PLA1004: 'Competitive Coding Practices',
  PLA1006: 'Lateral Thinking',

  // Projects and Internships
  DSN2092: 'SUMMER INDUSTRIAL INTERNSHIP',
  DSN2093: 'SEMESTER INTERNSHIP',
  DSN2098: 'Project Exhibition - I',
  DSN2099: 'Project Exhibition - II',
  DSN3099: 'Engineering Project in Community Service',
  DSN4091: 'Capstone Project - Phase 1',
  DSN4092: 'Capstone Project - Phase 2',

  // Humanities and Other Courses
  EXC0001: 'EXTRA CURRICULAR ACTIVITIES',
  HUM0002: 'Swachh Bharat',
  HUM0003: 'INDIAN CONSTITUTION',
  HUM0004: 'INDIAN HERITAGE',
  UHV0001: 'Universal Human Values - I',
  UHV0002: 'Universal Human Values - II',
}

export function findCourse(courseCode) {
  const normalizedCode = courseCode.trim().toUpperCase()
  return courseDatabase[normalizedCode] || null
}
