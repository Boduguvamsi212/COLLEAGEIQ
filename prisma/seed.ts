import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // Clean existing data
  await prisma.qAAnswer.deleteMany({});
  await prisma.qAPost.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.cutoff.deleteMany({});
  await prisma.placement.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.savedCollege.deleteMany({});
  await prisma.savedComparison.deleteMany({});
  await prisma.college.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Cleared existing data.');

  // Create Users
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const testUser = await prisma.user.create({
    data: {
      email: 'student@collegeiq.com',
      password: hashedPassword,
      name: 'Vamsi Krishna',
      role: 'USER',
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@collegeiq.com',
      password: hashedPassword,
      name: 'Admin Admin',
      role: 'ADMIN',
    },
  });

  console.log('Created users:', testUser.email, adminUser.email);

  // Seed College 1: IIT Bombay
  const iitb = await prisma.college.create({
    data: {
      name: 'Indian Institute of Technology Bombay (IIT Bombay)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200&auto=format&fit=crop&q=80',
      location: 'Powai, Mumbai',
      state: 'Maharashtra',
      type: 'IIT',
      established: 1958,
      rating: 4.8,
      fees: 220000,
      campusSize: '550 Acres',
      studentRatio: '1:10',
      genderRatio: '82:18',
      website: 'https://www.iitb.ac.in',
      overview: 'Indian Institute of Technology Bombay is a premier public technical and research university located in Powai, Mumbai. Established in 1958, IIT Bombay was the second IIT to be established with assistance from UNESCO and the Soviet Union. It has consistently ranked among the top engineering institutions in India and the world.',
      courses: {
        create: [
          { name: 'Computer Science and Engineering', degree: 'B.Tech', duration: '4 Years', fees: 220000, seats: 120 },
          { name: 'Electrical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 220000, seats: 100 },
          { name: 'Mechanical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 220000, seats: 110 },
          { name: 'Aerospace Engineering', degree: 'B.Tech', duration: '4 Years', fees: 220000, seats: 60 },
          { name: 'Chemical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 220000, seats: 80 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 120.0,
            averagePackage: 23.5,
            medianPackage: 20.0,
            placementPercentage: 94.5,
            recruitersCount: 350,
            topRecruiters: 'Google, Microsoft, Apple, Qualcomm, Uber, McKinsey, Boston Consulting Group',
          },
          {
            year: 2024,
            highestPackage: 140.0,
            averagePackage: 21.8,
            medianPackage: 18.5,
            placementPercentage: 92.0,
            recruitersCount: 320,
            topRecruiters: 'Google, Microsoft, Meta, Rubrik, TSMC, Intel, Samsung',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.8,
            title: 'Unmatched Academic Culture and Campus Life',
            content: 'IIT Bombay provides an extraordinary ecosystem for growth. The coding culture is excellent, and the faculty members are world-class researchers. Powai campus is lush and beautiful, next to the lake.',
            pros: 'Top placement opportunities, Great peer group, Lakeside campus, Mind-blowing cultural fests like Mood Indigo',
            cons: 'High academic pressure, Old hostels need renovation, Competitive grading',
            academicRating: 4.9,
            placementRating: 5.0,
            campusRating: 4.5,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Advanced', courseName: 'Computer Science and Engineering', category: 'General', openingRank: 1, closingRank: 67, year: 2025 },
          { exam: 'JEE Advanced', courseName: 'Electrical Engineering', category: 'General', openingRank: 70, closingRank: 250, year: 2025 },
          { exam: 'JEE Advanced', courseName: 'Mechanical Engineering', category: 'General', openingRank: 260, closingRank: 750, year: 2025 },
        ],
      },
    },
  });

  // Seed College 2: IIT Delhi
  const iitd = await prisma.college.create({
    data: {
      name: 'Indian Institute of Technology Delhi (IIT Delhi)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80',
      location: 'Hauz Khas, New Delhi',
      state: 'Delhi',
      type: 'IIT',
      established: 1961,
      rating: 4.7,
      fees: 225000,
      campusSize: '320 Acres',
      studentRatio: '1:11',
      genderRatio: '80:20',
      website: 'https://home.iitd.ac.in',
      overview: 'Indian Institute of Technology Delhi is a public technical and research university located in Hauz Khas, Delhi, India. It is one of the oldest IITs and has been declared an Institution of Eminence by the Government of India. The campus is located in the middle of south Delhi and is extremely well-connected.',
      courses: {
        create: [
          { name: 'Computer Science and Engineering', degree: 'B.Tech', duration: '4 Years', fees: 225000, seats: 110 },
          { name: 'Electrical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 225000, seats: 95 },
          { name: 'Mechanical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 225000, seats: 105 },
          { name: 'Textile Technology', degree: 'B.Tech', duration: '4 Years', fees: 225000, seats: 80 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 110.0,
            averagePackage: 22.1,
            medianPackage: 19.0,
            placementPercentage: 93.8,
            recruitersCount: 380,
            topRecruiters: 'Microsoft, Google, Goldman Sachs, Nvidia, HFTs, Rubrik, BCG, Bain',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.7,
            title: 'Fantastic Location and Outstanding Career Prospects',
            content: 'Being in Delhi gives amazing exposure to startups and tech companies. Hostels have fast internet, though food is average. Placements are stellar especially for CS and Elec.',
            pros: 'South Delhi location benefit, Active entrepreneurship cell, High placement numbers',
            cons: 'Relatively smaller campus size compared to IIT Kharagpur/Madras, High competition',
            academicRating: 4.8,
            placementRating: 4.9,
            campusRating: 4.4,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Advanced', courseName: 'Computer Science and Engineering', category: 'General', openingRank: 15, closingRank: 115, year: 2025 },
          { exam: 'JEE Advanced', courseName: 'Electrical Engineering', category: 'General', openingRank: 120, closingRank: 380, year: 2025 },
        ],
      },
    },
  });

  // Seed College 3: BITS Pilani
  const bits = await prisma.college.create({
    data: {
      name: 'Birla Institute of Technology and Science Pilani (BITS Pilani)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',
      location: 'Pilani, Jhunjhunu',
      state: 'Rajasthan',
      type: 'Private',
      established: 1964,
      rating: 4.6,
      fees: 520000,
      campusSize: '328 Acres',
      studentRatio: '1:12',
      genderRatio: '78:22',
      website: 'https://www.bits-pilani.ac.in',
      overview: 'BITS Pilani is one of Indias top private universities and is recognized as an Institution of Eminence. BITS Pilani is famous for its zero-attendance policy, strong startup culture, and the BITS practice school (co-op internship program) which offers students a direct entry into leading industries.',
      courses: {
        create: [
          { name: 'Computer Science', degree: 'B.E.', duration: '4 Years', fees: 520000, seats: 150 },
          { name: 'Electronics and Communication', degree: 'B.E.', duration: '4 Years', fees: 520000, seats: 120 },
          { name: 'Electrical and Electronics', degree: 'B.E.', duration: '4 Years', fees: 520000, seats: 120 },
          { name: 'Mechanical Engineering', degree: 'B.E.', duration: '4 Years', fees: 520000, seats: 100 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 82.0,
            averagePackage: 19.5,
            medianPackage: 17.0,
            placementPercentage: 92.5,
            recruitersCount: 290,
            topRecruiters: 'Amazon, Microsoft, Oracle, Cisco, J.P. Morgan, Texas Instruments, Intel',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.6,
            title: 'Amazing Freedom and Startup Culture',
            content: 'The zero-percent attendance policy is real and gives you massive freedom to work on projects and startups. BITSians are everywhere in the tech ecosystem. Only issue is the high tuition fees.',
            pros: 'Zero-percent attendance policy, Dual-degree options, Practice School system, Strong alumni network',
            cons: 'Fees are quite high compared to government institutions, Pilani is a bit remote',
            academicRating: 4.5,
            placementRating: 4.7,
            campusRating: 4.5,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'BITSAT', courseName: 'Computer Science', category: 'General', openingRank: 320, closingRank: 331, year: 2025 }, // Score represented as rank for simplicity
          { exam: 'BITSAT', courseName: 'Electronics and Communication', category: 'General', openingRank: 290, closingRank: 300, year: 2025 },
        ],
      },
    },
  });

  // Seed College 4: AIIMS Delhi
  const aiims = await prisma.college.create({
    data: {
      name: 'All India Institute of Medical Sciences (AIIMS Delhi)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=1200&auto=format&fit=crop&q=80',
      location: 'Ansari Nagar, New Delhi',
      state: 'Delhi',
      type: 'Central',
      established: 1956,
      rating: 4.9,
      fees: 1628, // Almost free!
      campusSize: '115 Acres',
      studentRatio: '1:6',
      genderRatio: '55:45',
      website: 'https://www.aiims.edu',
      overview: 'All India Institute of Medical Sciences Delhi is the pinnacle of medical education and research in India. Established in 1956, it operates autonomously under the Ministry of Health and Family Welfare. It is widely considered the most prestigious medical college in the country, with extremely competitive admissions.',
      courses: {
        create: [
          { name: 'Bachelor of Medicine and Bachelor of Surgery (MBBS)', degree: 'MBBS', duration: '5.5 Years', fees: 1628, seats: 125 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 45.0, // For MD/MS or specialist roles
            averagePackage: 18.0,
            medianPackage: 16.5,
            placementPercentage: 100.0,
            recruitersCount: 50,
            topRecruiters: 'Max Healthcare, Apollo Hospitals, Fortis, WHO, AIIMS residency programs',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.9,
            title: 'The Dream Medical Institution',
            content: 'Practically zero tuition fees. Extremely intensive clinical exposure. We see patients with complex cases from all over India. Faculty members are legends in their fields.',
            pros: 'World class research facilities, Negligible fee, Best hospital exposure, Beautiful hostels',
            cons: 'High load of work, Hospital is very crowded, Extremely stressful exam preparation',
            academicRating: 5.0,
            placementRating: 4.9,
            campusRating: 4.7,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'NEET', courseName: 'Bachelor of Medicine and Bachelor of Surgery (MBBS)', category: 'General', openingRank: 1, closingRank: 50, year: 2025 },
          { exam: 'NEET', courseName: 'Bachelor of Medicine and Bachelor of Surgery (MBBS)', category: 'OBC', openingRank: 10, closingRank: 250, year: 2025 },
        ],
      },
    },
  });

  // Seed College 5: IIM Ahmedabad
  const iima = await prisma.college.create({
    data: {
      name: 'Indian Institute of Management Ahmedabad (IIM Ahmedabad)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1498243691581-b148c376de8c?w=1200&auto=format&fit=crop&q=80',
      location: 'Vastrapur, Ahmedabad',
      state: 'Gujarat',
      type: 'Central',
      established: 1961,
      rating: 4.9,
      fees: 1250000, // Higher fees for MBA
      campusSize: '106 Acres',
      studentRatio: '1:9',
      genderRatio: '65:35',
      website: 'https://www.iima.ac.in',
      overview: 'Indian Institute of Management Ahmedabad is Indias premier business school. Established in 1961, it was founded as an autonomous body with collaboration from the Harvard Business School. The iconic Louis Kahn campus is famous for its brick architecture and rigorous MBA (PGP) program.',
      courses: {
        create: [
          { name: 'Post Graduate Programme in Management (MBA)', degree: 'MBA', duration: '2 Years', fees: 1250000, seats: 400 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 115.0,
            averagePackage: 34.2,
            medianPackage: 31.5,
            placementPercentage: 100.0,
            recruitersCount: 180,
            topRecruiters: 'McKinsey, BCG, Bain & Company, Goldman Sachs, Morgan Stanley, J.P. Morgan, TAS, HUL',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.9,
            title: 'Wrenches Your Mind but Prepares You for Leadership',
            content: 'Extremely rigorous case study method. The curriculum is grueling with frequent quizzes. However, the networking, peer group, and placement package is unmatched in India.',
            pros: 'Elite status, Harvard-style case-based learning, Incredible package averages',
            cons: 'Massive academic load, No free time, Very high stress levels',
            academicRating: 5.0,
            placementRating: 5.0,
            campusRating: 4.8,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'CAT', courseName: 'Post Graduate Programme in Management (MBA)', category: 'General', openingRank: 99, closingRank: 100, year: 2025 }, // Percentile represented here
        ],
      },
    },
  });

  // Seed College 6: VIT Vellore
  const vit = await prisma.college.create({
    data: {
      name: 'Vellore Institute of Technology (VIT Vellore)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200&auto=format&fit=crop&q=80',
      location: 'Katpadi, Vellore',
      state: 'Tamil Nadu',
      type: 'Private',
      established: 1984,
      rating: 4.1,
      fees: 198000,
      campusSize: '372 Acres',
      studentRatio: '1:19',
      genderRatio: '72:28',
      website: 'https://vit.ac.in',
      overview: 'Vellore Institute of Technology is a highly popular private research university located in Vellore, Tamil Nadu. Founded in 1984, it has expanded to include multiple campuses. VIT Vellore is known for its modern infrastructure, flexible credit system, and large placement campaigns.',
      courses: {
        create: [
          { name: 'Computer Science and Engineering', degree: 'B.Tech', duration: '4 Years', fees: 198000, seats: 1200 },
          { name: 'Information Technology', degree: 'B.Tech', duration: '4 Years', fees: 198000, seats: 300 },
          { name: 'Electronics and Communication', degree: 'B.Tech', duration: '4 Years', fees: 176000, seats: 450 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 50.4,
            averagePackage: 9.2,
            medianPackage: 8.0,
            placementPercentage: 88.0,
            recruitersCount: 850,
            topRecruiters: 'TCS, Cognizant, Wipro, Infosys, Microsoft, Amazon, Intel, HP, Dell',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.0,
            title: 'Great Infrastructure but Crowded Campus',
            content: 'The campus is state of the art with smart classrooms and amazing labs. Placements are good if you maintain a high CGPA. However, intake is very large, leading to huge competition for top jobs.',
            pros: 'World-class campus infrastructure, FFCS (flexible class scheduling system), Large number of recruiting companies',
            cons: 'Too many students, Strict curfew and hostel rules, High cost of living in premium hostels',
            academicRating: 4.0,
            placementRating: 4.2,
            campusRating: 4.4,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Main', courseName: 'Computer Science and Engineering', category: 'General', openingRank: 5000, closingRank: 20000, year: 2025 }, // Simulated equivalent
        ],
      },
    },
  });

  // Seed College 7: NIT Trichy
  const nitt = await prisma.college.create({
    data: {
      name: 'National Institute of Technology Tiruchirappalli (NIT Trichy)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',
      location: 'Tiruchirappalli',
      state: 'Tamil Nadu',
      type: 'NIT',
      established: 1964,
      rating: 4.5,
      fees: 145000,
      campusSize: '800 Acres',
      studentRatio: '1:14',
      genderRatio: '79:21',
      website: 'https://www.nitt.edu',
      overview: 'National Institute of Technology Tiruchirappalli is a public technical and research university located in Tamil Nadu, India. It is recognized as an Institution of National Importance and consistently ranks as the number one NIT in India under the NIRF rankings.',
      courses: {
        create: [
          { name: 'Computer Science and Engineering', degree: 'B.Tech', duration: '4 Years', fees: 145000, seats: 119 },
          { name: 'Electrical and Electronics Engineering', degree: 'B.Tech', duration: '4 Years', fees: 145000, seats: 110 },
          { name: 'Electronics and Communication Engineering', degree: 'B.Tech', duration: '4 Years', fees: 145000, seats: 110 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 64.0,
            averagePackage: 17.2,
            medianPackage: 15.0,
            placementPercentage: 94.0,
            recruitersCount: 220,
            topRecruiters: 'Microsoft, Amazon, Google, Qualcomm, Texas Instruments, Nvidia, Morgan Stanley',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.5,
            title: 'Top NIT in the Country for a Reason',
            content: 'Academic standards are top-notch and the student clubs are extremely active. The placement office is very efficient. Trichy heat is the only major problem!',
            pros: 'Ranked 1st among NITs, Top recruiters visit campus, Active campus cultural fests',
            cons: 'Hostel facilities are average, Weather is extremely hot',
            academicRating: 4.5,
            placementRating: 4.8,
            campusRating: 4.2,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Main', courseName: 'Computer Science and Engineering', category: 'General', openingRank: 100, closingRank: 1500, year: 2025 },
          { exam: 'JEE Main', courseName: 'Electrical and Electronics Engineering', category: 'General', openingRank: 1500, closingRank: 5000, year: 2025 },
        ],
      },
    },
  });

  // Seed College 8: IIT Madras
  const iitm = await prisma.college.create({
    data: {
      name: 'Indian Institute of Technology Madras (IIT Madras)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200&auto=format&fit=crop&q=80',
      location: 'Adyar, Chennai',
      state: 'Tamil Nadu',
      type: 'IIT',
      established: 1959,
      rating: 4.8,
      fees: 215000,
      campusSize: '630 Acres',
      studentRatio: '1:9',
      genderRatio: '83:17',
      website: 'https://www.iitm.ac.in',
      overview: 'Indian Institute of Technology Madras is a public technical and research university located in Chennai, Tamil Nadu. As one of the Institutions of Eminence, it has ranked 1st in the Engineering category of the NIRF ranking list for nine consecutive years.',
      courses: {
        create: [
          { name: 'Computer Science and Engineering', degree: 'B.Tech', duration: '4 Years', fees: 215000, seats: 110 },
          { name: 'Electrical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 215000, seats: 90 },
          { name: 'Mechanical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 215000, seats: 100 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 98.0,
            averagePackage: 22.5,
            medianPackage: 19.5,
            placementPercentage: 93.5,
            recruitersCount: 280,
            topRecruiters: 'Google, Microsoft, Rubrik, Nvidia, Intel, American Express, Bain, McKinsey',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.8,
            title: 'Stellar Placements and Green Campus',
            content: 'The campus is located inside a national park, so you see deer and monkeys everywhere. Placements are great, and research opportunities are vast.',
            pros: 'Top NIRF ranking, Huge lush green campus, Amazing research park',
            cons: 'Humid weather, Heavy math and research load',
            academicRating: 4.9,
            placementRating: 4.9,
            campusRating: 4.7,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Advanced', courseName: 'Computer Science and Engineering', category: 'General', openingRank: 10, closingRank: 85, year: 2025 },
          { exam: 'JEE Advanced', courseName: 'Electrical Engineering', category: 'General', openingRank: 80, closingRank: 310, year: 2025 },
        ],
      },
    },
  });

  // Seed College 9: BITS Goa
  const bitsg = await prisma.college.create({
    data: {
      name: 'BITS Pilani - K K Birla Goa Campus (BITS Goa)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',
      location: 'Zuarinagar, Goa',
      state: 'Goa',
      type: 'Private',
      established: 2004,
      rating: 4.5,
      fees: 510000,
      campusSize: '180 Acres',
      studentRatio: '1:13',
      genderRatio: '76:24',
      website: 'https://www.bits-pilani.ac.in/goa',
      overview: 'BITS Pilani Goa Campus is a premier private campus of BITS Pilani. Located in scenic Goa, the university is widely popular for its outstanding computer science programs, dual-degree systems, and zero-percent attendance policy.',
      courses: {
        create: [
          { name: 'Computer Science', degree: 'B.E.', duration: '4 Years', fees: 510000, seats: 120 },
          { name: 'Electronics and Communication', degree: 'B.E.', duration: '4 Years', fees: 510000, seats: 100 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 60.8,
            averagePackage: 18.2,
            medianPackage: 16.0,
            placementPercentage: 91.0,
            recruitersCount: 190,
            topRecruiters: 'Amazon, Adobe, Uber, J.P. Morgan, Oracle, Cisco, Texas Instruments',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.6,
            title: 'Unbelievable Campus Life and Coding Groups',
            content: 'Zero attendance makes life so much easier to do coding and internships. The Goa location is obviously a huge bonus. Placements are very strong.',
            pros: 'Scenic view, Zero attendance, Practice school co-op, Great peer coding groups',
            cons: 'High fees, Academic pressure during midsems',
            academicRating: 4.5,
            placementRating: 4.6,
            campusRating: 4.8,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'BITSAT', courseName: 'Computer Science', category: 'General', openingRank: 295, closingRank: 305, year: 2025 },
          { exam: 'BITSAT', courseName: 'Electronics and Communication', category: 'General', openingRank: 260, closingRank: 280, year: 2025 },
        ],
      },
    },
  });

  // Seed College 10: DTU Delhi
  const dtu = await prisma.college.create({
    data: {
      name: 'Delhi Technological University (DTU)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80',
      location: 'Rohini, New Delhi',
      state: 'Delhi',
      type: 'Central',
      established: 1941,
      rating: 4.4,
      fees: 219000,
      campusSize: '164 Acres',
      studentRatio: '1:16',
      genderRatio: '84:16',
      website: 'http://www.dtu.ac.in',
      overview: 'Delhi Technological University, formerly known as Delhi College of Engineering (DCE), is a premier state public university in Rohini, Delhi. Established in 1941, it is famous for producing top industrial leaders, heavy placement records, and active engineering design societies.',
      courses: {
        create: [
          { name: 'Computer Engineering', degree: 'B.Tech', duration: '4 Years', fees: 219000, seats: 350 },
          { name: 'Software Engineering', degree: 'B.Tech', duration: '4 Years', fees: 219000, seats: 120 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 82.2,
            averagePackage: 16.8,
            medianPackage: 14.5,
            placementPercentage: 90.5,
            recruitersCount: 390,
            topRecruiters: 'Microsoft, Amazon, Google, Atlassian, Adobe, Goldman Sachs, PayTM, Samsung',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.4,
            title: 'Legacy and Top Recruiters Inflow',
            content: 'DTU has an amazing legacy. DCE brand name is very strong in the industry. Placement numbers are massive. Campus has a nice open theater and sports options.',
            pros: 'High recruiter inflow, Active student societies, Strong alumni placement referrals',
            cons: 'High student batch size in CS, Hostels are slightly crowded',
            academicRating: 4.2,
            placementRating: 4.6,
            campusRating: 4.3,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Main', courseName: 'Computer Engineering', category: 'General', openingRank: 1000, closingRank: 4500, year: 2025 },
          { exam: 'JEE Main', courseName: 'Software Engineering', category: 'General', openingRank: 4000, closingRank: 6800, year: 2025 },
        ],
      },
    },
  });

  // Seed College 11: CMC Vellore
  const cmc = await prisma.college.create({
    data: {
      name: 'Christian Medical College Vellore (CMC Vellore)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=1200&auto=format&fit=crop&q=80',
      location: 'Vellore',
      state: 'Tamil Nadu',
      type: 'Private',
      established: 1900,
      rating: 4.7,
      fees: 52000,
      campusSize: '200 Acres',
      studentRatio: '1:7',
      genderRatio: '50:50',
      website: 'https://www.cmch-vellore.edu',
      overview: 'Christian Medical College Vellore is a world-class private medical school and hospital located in Vellore, Tamil Nadu. Established in 1900, CMC has made significant contributions to medical science and treatment in India, including registering the first reconstructive surgery globally.',
      courses: {
        create: [
          { name: 'Bachelor of Medicine and Bachelor of Surgery (MBBS)', degree: 'MBBS', duration: '5.5 Years', fees: 52000, seats: 100 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 30.0,
            averagePackage: 14.5,
            medianPackage: 13.0,
            placementPercentage: 100.0,
            recruitersCount: 45,
            topRecruiters: 'CMC Residency, Apollo Hospitals, Fortis Health, Max, AIIMS',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.8,
            title: 'Top Tier Medical Values and Service Research',
            content: 'Extremely focused clinical values. CMC teaches you to be a doctor with empathy. The patient load is massive, giving you complete diagnostic confidence.',
            pros: 'Premium research labs, High patient load, Extremely affordable private MBBS, Strong values',
            cons: 'Rigorous shifts, Vellore is hot during summer',
            academicRating: 4.9,
            placementRating: 4.8,
            campusRating: 4.5,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'NEET', courseName: 'Bachelor of Medicine and Bachelor of Surgery (MBBS)', category: 'General', openingRank: 10, closingRank: 95, year: 2025 },
        ],
      },
    },
  });

  // Seed College 12: IIM Bangalore
  const iimb = await prisma.college.create({
    data: {
      name: 'Indian Institute of Management Bangalore (IIM Bangalore)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1498243691581-b148c376de8c?w=1200&auto=format&fit=crop&q=80',
      location: 'Bannerghatta Road, Bangalore',
      state: 'Karnataka',
      type: 'Central',
      established: 1973,
      rating: 4.8,
      fees: 1240000,
      campusSize: '100 Acres',
      studentRatio: '1:10',
      genderRatio: '63:37',
      website: 'https://www.iimb.ac.in',
      overview: 'Indian Institute of Management Bangalore is one of the top business schools in Asia. Located in Indias high-tech capital, IIM Bangalore offers a premium environment for business research, consulting, and management incubation.',
      courses: {
        create: [
          { name: 'Post Graduate Programme in Management (MBA)', degree: 'MBA', duration: '2 Years', fees: 1240000, seats: 410 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 110.0,
            averagePackage: 33.5,
            medianPackage: 31.0,
            placementPercentage: 100.0,
            recruitersCount: 160,
            topRecruiters: 'McKinsey, BCG, Bain, Goldman Sachs, Morgan Stanley, TAS, Unilever, Microsoft',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.8,
            title: 'Silicon Valley Exposure and Stone Architectures',
            content: 'Lush green stone campus. Bangalore startup hub gives unmatched corporate exposure. The case studies are highly updated and relevant. Direct entry into elite management.',
            pros: 'Top business network, Silicon valley exposure, Premium corporate consulting projects',
            cons: 'High course speed, Expensive fees, Competitive peer grading',
            academicRating: 4.9,
            placementRating: 4.9,
            campusRating: 4.7,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'CAT', courseName: 'Post Graduate Programme in Management (MBA)', category: 'General', openingRank: 99.7, closingRank: 99.8, year: 2025 },
        ],
      },
    },
  });

  // Seed College 13: MIT Manipal
  const mit = await prisma.college.create({
    data: {
      name: 'Manipal Institute of Technology (MIT Manipal)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',
      location: 'Manipal, Udupi',
      state: 'Karnataka',
      type: 'Private',
      established: 1957,
      rating: 4.2,
      fees: 335000,
      campusSize: '313 Acres',
      studentRatio: '1:16',
      genderRatio: '70:30',
      website: 'https://manipal.edu/mit.html',
      overview: 'Manipal Institute of Technology is a highly ranked private engineering institute in Manipal, Karnataka. Established in 1957, it is a constituent college of Manipal Academy of Higher Education. It has a beautiful campus and is famous for producing top CEOs, including Satya Nadella (Microsoft).',
      courses: {
        create: [
          { name: 'Computer Science and Engineering', degree: 'B.Tech', duration: '4 Years', fees: 335000, seats: 400 },
          { name: 'Aeronautical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 335000, seats: 60 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 48.0,
            averagePackage: 10.4,
            medianPackage: 9.0,
            placementPercentage: 89.0,
            recruitersCount: 250,
            topRecruiters: 'Microsoft, Amazon, Cisco, Oracle, Dell, HP, Tata Motors, Reliance',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.2,
            title: 'Amazing Campus Life and Satya Nadella Legacy',
            content: 'The campus infrastructure is world-class. Student clubs like Formula Manipal are active. CS placement packages are very good, though aeronautical options are limited.',
            pros: 'Beautiful university town, Satya Nadella legacy, Dynamic club system',
            cons: 'Tuition and living costs are high, Strict academic evaluation',
            academicRating: 4.0,
            placementRating: 4.3,
            campusRating: 4.6,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Main', courseName: 'Computer Science and Engineering', category: 'General', openingRank: 3500, closingRank: 18000, year: 2025 },
        ],
      },
    },
  });

  // Seed College 14: IIT Roorkee
  const iitr = await prisma.college.create({
    data: {
      name: 'Indian Institute of Technology Roorkee (IIT Roorkee)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80',
      location: 'Roorkee, Haridwar',
      state: 'Uttarakhand',
      type: 'IIT',
      established: 1847,
      rating: 4.7,
      fees: 222000,
      campusSize: '365 Acres',
      studentRatio: '1:10',
      genderRatio: '81:19',
      website: 'https://www.iitr.ac.in',
      overview: 'Indian Institute of Technology Roorkee (formerly University of Roorkee and Thomason College of Civil Engineering) is a public technical university located in Roorkee, Uttarakhand, India. It is the oldest technical institution in Asia, established in 1847.',
      courses: {
        create: [
          { name: 'Computer Science and Engineering', degree: 'B.Tech', duration: '4 Years', fees: 222000, seats: 110 },
          { name: 'Civil Engineering', degree: 'B.Tech', duration: '4 Years', fees: 222000, seats: 140 },
          { name: 'Electrical Engineering', degree: 'B.Tech', duration: '4 Years', fees: 222000, seats: 100 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 105.0,
            averagePackage: 21.0,
            medianPackage: 18.2,
            placementPercentage: 92.8,
            recruitersCount: 310,
            topRecruiters: 'Google, Microsoft, Amazon, Goldman Sachs, Uber, Cisco, Tata Steel, Reliance Industries',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.7,
            title: 'Historic Heritage and Stellar Placements',
            content: 'Being the oldest engineering college, Roorkee has a beautiful heritage campus and a massive sports facility. Placements are extremely good, and the alumni network is vast and helpful.',
            pros: 'Beautiful heritage architecture, Strong civil and CS programs, Outstanding campus culture',
            cons: 'Roorkee is a smaller town, High competition',
            academicRating: 4.8,
            placementRating: 4.8,
            campusRating: 4.6,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Advanced', courseName: 'Computer Science and Engineering', category: 'General', openingRank: 100, closingRank: 412, year: 2025 },
          { exam: 'JEE Advanced', courseName: 'Civil Engineering', category: 'General', openingRank: 1500, closingRank: 5500, year: 2025 },
        ],
      },
    },
  });

  // Seed College 15: IIM Calcutta
  const iimc = await prisma.college.create({
    data: {
      name: 'Indian Institute of Management Calcutta (IIM Calcutta)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1498243691581-b148c376de8c?w=1200&auto=format&fit=crop&q=80',
      location: 'Joka, Kolkata',
      state: 'West Bengal',
      type: 'Central',
      established: 1961,
      rating: 4.9,
      fees: 1250000,
      campusSize: '135 Acres',
      studentRatio: '1:9',
      genderRatio: '68:32',
      website: 'https://www.iimcal.ac.in',
      overview: 'Indian Institute of Management Calcutta was the first national institute for post-graduate studies and research in management to be established by the Government of India in November 1961 in collaboration with MIT Sloan School of Management.',
      courses: {
        create: [
          { name: 'Post Graduate Programme in Management (MBA)', degree: 'MBA', duration: '2 Years', fees: 1250000, seats: 460 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 120.0,
            averagePackage: 35.1,
            medianPackage: 32.0,
            placementPercentage: 100.0,
            recruitersCount: 195,
            topRecruiters: 'Avendus Capital, McKinsey, BCG, Bain, Barclays, JPMorgan Chase, Morgan Stanley, TAS',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.9,
            title: 'The Finance Capital of Indian MBA',
            content: 'Known as the "Joka Lakers", the campus is famous for its 7 lakes. If you want to do finance, IIM C is the best place in the country. The math-heavy course prepares you for high-end quant and banking roles.',
            pros: 'Top finance campus, Lakeside beauty, Phenomenal placement support',
            cons: 'Rigorous quantitative courses, Remote Joka location',
            academicRating: 5.0,
            placementRating: 5.0,
            campusRating: 4.8,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'CAT', courseName: 'Post Graduate Programme in Management (MBA)', category: 'General', openingRank: 99.6, closingRank: 99.8, year: 2025 },
        ],
      },
    },
  });

  // Seed College 16: NIT Surathkal
  const nits = await prisma.college.create({
    data: {
      name: 'National Institute of Technology Karnataka (NIT Surathkal)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',
      location: 'Surathkal, Mangalore',
      state: 'Karnataka',
      type: 'NIT',
      established: 1960,
      rating: 4.6,
      fees: 150000,
      campusSize: '295 Acres',
      studentRatio: '1:13',
      genderRatio: '78:22',
      website: 'https://www.nitk.ac.in',
      overview: 'National Institute of Technology Karnataka, Surathkal is a public engineering university at Surathkal, Mangalore. It is one of the most prestigious NITs and boasts a private beach on the Arabian Sea.',
      courses: {
        create: [
          { name: 'Computer Science and Engineering', degree: 'B.Tech', duration: '4 Years', fees: 150000, seats: 115 },
          { name: 'Information Technology', degree: 'B.Tech', duration: '4 Years', fees: 150000, seats: 110 },
          { name: 'Electronics and Communication Engineering', degree: 'B.Tech', duration: '4 Years', fees: 150000, seats: 110 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 58.0,
            averagePackage: 18.2,
            medianPackage: 16.0,
            placementPercentage: 93.0,
            recruitersCount: 240,
            topRecruiters: 'Google, Microsoft, Amazon, Wells Fargo, Uber, Nvidia, Qualcomm, Goldman Sachs',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.6,
            title: 'Amazing Beach Campus and High Placements',
            content: 'NITK is the only engineering college in India with its own beach! The programming culture is excellent and placements are second to none among NITs.',
            pros: 'Private beach access, Excellent coding environment, Highly rated faculty',
            cons: 'Strict hostel rules for freshers, Humid weather',
            academicRating: 4.5,
            placementRating: 4.7,
            campusRating: 4.8,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'JEE Main', courseName: 'Computer Science and Engineering', category: 'General', openingRank: 200, closingRank: 1680, year: 2025 },
          { exam: 'JEE Main', courseName: 'Information Technology', category: 'General', openingRank: 1200, closingRank: 3200, year: 2025 },
        ],
      },
    },
  });

  // Seed College 17: BITS Hyderabad
  const bitsh = await prisma.college.create({
    data: {
      name: 'BITS Pilani - Hyderabad Campus (BITS Hyderabad)',
      logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&auto=format&fit=crop&q=60',
      coverUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',
      location: 'Jawahar Nagar, Hyderabad',
      state: 'Telangana',
      type: 'Private',
      established: 2008,
      rating: 4.5,
      fees: 515000,
      campusSize: '200 Acres',
      studentRatio: '1:13',
      genderRatio: '77:23',
      website: 'https://www.bits-pilani.ac.in/hyderabad',
      overview: 'BITS Pilani Hyderabad Campus is one of the premier campuses of BITS Pilani. Established in 2008, it is a fully residential campus that offers state-of-the-art facilities, excellent coding culture, and direct corporate interface via the Practice School system.',
      courses: {
        create: [
          { name: 'Computer Science', degree: 'B.E.', duration: '4 Years', fees: 515000, seats: 120 },
          { name: 'Electronics and Communication', degree: 'B.E.', duration: '4 Years', fees: 515000, seats: 100 },
        ],
      },
      placements: {
        create: [
          {
            year: 2025,
            highestPackage: 62.0,
            averagePackage: 18.5,
            medianPackage: 16.2,
            placementPercentage: 91.5,
            recruitersCount: 200,
            topRecruiters: 'Microsoft, Google, Qualcomm, Amazon, J.P. Morgan, Texas Instruments, Oracle, Uber',
          },
        ],
      },
      reviews: {
        create: [
          {
            userId: testUser.id,
            rating: 4.5,
            title: 'Modern Campus and Top Placements',
            content: 'The campus is newer than Pilani, so the hostel rooms and laboratory buildings are extremely modern. The startup ecosystem is very strong, and we enjoy the same zero attendance policy.',
            pros: 'New modern classrooms and labs, Zero attendance policy, Top recruiters',
            cons: 'High tuition fee, Distant from central Hyderabad city',
            academicRating: 4.5,
            placementRating: 4.6,
            campusRating: 4.7,
          },
        ],
      },
      cutoffs: {
        create: [
          { exam: 'BITSAT', courseName: 'Computer Science', category: 'General', openingRank: 285, closingRank: 298, year: 2025 },
          { exam: 'BITSAT', courseName: 'Electronics and Communication', category: 'General', openingRank: 250, closingRank: 270, year: 2025 },
        ],
      },
    },
  });

  // Create some default Discussions (Q&A)
  const q1 = await prisma.qAPost.create({
    data: {
      userId: testUser.id,
      collegeId: iitb.id,
      title: 'How is the hostel accommodation for first-year B.Tech students?',
      content: 'I recently got admitted to IIT Bombay CSE. Are the rooms single-sharing or double-sharing? What facilities are provided in the hostel?',
      upvotes: 12,
      answers: {
        create: [
          {
            userId: adminUser.id,
            content: 'Congratulations on your admission! First-year B.Tech students are usually allocated Hostels 15, 16, or 18, which are double-sharing. The rooms are equipped with LAN ports, beds, study tables, chairs, and cupboards. Hostels have gym facilities, washing machines, and dynamic mess halls.',
            upvotes: 18,
          },
        ],
      },
    },
  });

  const q2 = await prisma.qAPost.create({
    data: {
      userId: testUser.id,
      collegeId: bits.id,
      title: 'Is the BITS practice school (PS) paid?',
      content: 'Can someone clarify if we get stipends during Practice School II? What is the average stipend amount in tech companies?',
      upvotes: 8,
      answers: {
        create: [
          {
            userId: testUser.id,
            content: 'Yes, PS-II is almost always paid. Most tech companies offer stipends ranging from INR 40,000 to INR 1,20,000 per month depending on the role. Top tier firms like Goldman Sachs, Nutanix, and Salesforce pay over 1 lakh.',
            upvotes: 10,
          },
        ],
      },
    },
  });

  console.log('Seeded QA Discussions.');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
