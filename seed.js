//seed.js
//fills the database with starter data

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  //Add starter issues
  await prisma.issue.createMany({
    data: [
      {
        title:   'Broken streetlight on Elm & 4th',
        details: 'The streetlight has been out for three weeks. Very dark at night — feels unsafe for pedestrians.',
        tag:     'safety',
        votes:   42,
        author:  'Maria R.',
        date:    'May 27',
        voted:   null,
      },
      {
        title:   'Pothole on Birch Lane getting worse',
        details: "Grown significantly after last week's rain. Cyclists have reported near-misses near number 220.",
        tag:     'infra',
        votes:   31,
        author:  'James K.',
        date:    'May 26',
        voted:   null,
      },
      {
        title:   'Dog waste bins needed at Maplewood Park',
        details: 'No bin stations near the east entrance. Owners are leaving waste on the path.',
        tag:     'green',
        votes:   28,
        author:  'Sara C.',
        date:    'May 24',
        voted:   null,
      },
      {
        title:   'Late-night noise from Oak St. Bar',
        details: 'Live music past 1am on weekdays. Multiple residents on the block have been affected.',
        tag:     'noise',
        votes:   19,
        author:  'Tom B.',
        date:    'May 22',
        voted:   null,
      },
    ],
  });

  //Add starter events
  await prisma.event.createMany({
    data: [
      {
        title:    'Town Hall Meeting',
        date:     '2026-06-04',
        location: 'Community Center, Room 2',
        details:  'Monthly town hall open to all residents. Agenda includes road repairs and the new park proposal.',
        author:   'District Office',
      },
      {
        title:    'Park Cleanup Day',
        date:     '2026-06-08',
        location: 'Maplewood Park, East Entrance',
        details:  'Bring gloves and good spirits! Bags and tools provided. All ages welcome.',
        author:   'Sara C.',
      },
      {
        title:    'Farmers Market',
        date:     '2026-06-15',
        location: 'Oak Street Plaza',
        details:  'Weekly market with local produce, baked goods, and crafts. Free entry.',
        author:   'Market Committee',
      },
    ],
  });

  console.log('Database seeded successfully!');
}

main()
  .catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });