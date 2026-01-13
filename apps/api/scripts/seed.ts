// import { DataSource } from 'typeorm'; // DataSourceOptions
// import { Organization } from '../src/app/entities/organizations/organization.entity';
// import { User } from '../src/app/entities/users/user.entity';
// import { Task } from '../src/app/entities/tasks/task.entity';
// import { Role, TaskStatus, TaskCategory } from '@org/data';
// import * as bcrypt from 'bcrypt';
// // import { typeOrmConfig } from '../src/app/database/typeorm.config';
// import { resolve } from 'path';

// async function seedAll() {
//     const dbPath = resolve(__dirname, '../../../db.sqlite');
//   const dataSource = new DataSource({
//     // ...(typeOrmConfig as DataSourceOptions),
//     // entities: [Organization, User, Task],
//     type: 'sqlite',               
//     database: dbPath,             
//     synchronize: true,            
//     entities: [Organization, User, Task],
//   });

//   await dataSource.initialize();
//   console.log('Database connected for seeding');

//   const orgRepo = dataSource.getRepository(Organization);
//   const userRepo = dataSource.getRepository(User);
//   const taskRepo = dataSource.getRepository(Task);

//   // Clear existing data in order: tasks → users → orgs
//   await taskRepo.clear();
//   await userRepo.clear();
//   await orgRepo.clear();

//   // Create organizations
//   const org1 = await orgRepo.save({ name: 'Organization 1' });
//   const org2 = await orgRepo.save({ name: 'Organization 2' });

//   // Create users
//   const user1 = await userRepo.save({
//     email: 'owner1@example.com',
//     password: await bcrypt.hash('password', 10),
//     role: Role.OWNER,
//     organization: org1,
//   });

//   const user2 = await userRepo.save({
//     email: 'admin1@example.com',
//     password: await bcrypt.hash('password', 10),
//     role: Role.ADMIN,
//     organization: org1,
//   });

//   const user3 = await userRepo.save({
//     email: 'viewer1@example.com',
//     password: await bcrypt.hash('password', 10),
//     role: Role.VIEWER,
//     organization: org1,
//   });

//   // Create tasks — make sure owner and organization are linked
//   await taskRepo.save([
//     {
//       title: 'Setup project repo',
//       description: 'Initialize Git repo and setup project structure',
//       status: TaskStatus.PENDING,
//       category: TaskCategory.WORK,
//       owner: user1,       // ← must not be null
//       organization: org1, // ← must not be null
//     },
//     {
//       title: 'Write API docs',
//       description: 'Document all endpoints in Swagger',
//       status: TaskStatus.IN_PROGRESS,
//       category: TaskCategory.WORK,
//       owner: user2,
//       organization: org1,
//     },
//     {
//       title: 'Create onboarding guide',
//       description: 'Guide for new employees',
//       status: TaskStatus.DONE,
//       category: TaskCategory.PERSONAL,
//       owner: user3,
//       organization: org1,
//     },
//   ]);

//   console.log('Seeding completed!');
//   await dataSource.destroy();
// }

// seedAll().catch((err) => {
//   console.error('Seeding error:', err);
// });
import { DataSource } from 'typeorm';
import { Organization } from '../src/app/entities/organizations/organization.entity';
import { User } from '../src/app/entities/users/user.entity';
import { Task } from '../src/app/entities/tasks/task.entity';
import { Role, TaskStatus, TaskCategory } from '@org/data';
import * as bcrypt from 'bcrypt';
import { resolve } from 'path';

async function seedAll() {
  const dbPath = resolve(__dirname, '../../../db.sqlite');
  const dataSource = new DataSource({
    type: 'sqlite',               
    database: dbPath,             
    synchronize: true,            
    entities: [Organization, User, Task],
  });

  await dataSource.initialize();
  console.log('Database connected for seeding');

  const orgRepo = dataSource.getRepository(Organization);
  const userRepo = dataSource.getRepository(User);
  const taskRepo = dataSource.getRepository(Task);

  // Clear existing data in order: tasks → users → orgs
  await taskRepo.clear();
  await userRepo.clear();
  await orgRepo.clear();

  // Create organizations
  const org1 = await orgRepo.save({ name: 'Organization 1' });
  const org2 = await orgRepo.save({ name: 'Organization 2' });

  // Create users for Organization 1
  const owner1 = await userRepo.save({
    email: 'owner1@example.com',
    password: await bcrypt.hash('password', 10),
    role: Role.OWNER,
    organization: org1,
  });

  const admin1 = await userRepo.save({
    email: 'admin1@example.com',
    password: await bcrypt.hash('password', 10),
    role: Role.ADMIN,
    organization: org1,
  });

  const viewer1 = await userRepo.save({
    email: 'viewer1@example.com',
    password: await bcrypt.hash('password', 10),
    role: Role.VIEWER,
    organization: org1,
  });

  // Create users for Organization 2
  const owner2 = await userRepo.save({
    email: 'owner2@example.com',
    password: await bcrypt.hash('password', 10),
    role: Role.OWNER,
    organization: org2,
  });

  const admin2 = await userRepo.save({
    email: 'admin2@example.com',
    password: await bcrypt.hash('password', 10),
    role: Role.ADMIN,
    organization: org2,
  });

  const viewer2 = await userRepo.save({
    email: 'viewer2@example.com',
    password: await bcrypt.hash('password', 10),
    role: Role.VIEWER,
    organization: org2,
  });

  // Create tasks for Organization 1 users
  await taskRepo.save([
    // Owner1 tasks
    {
      title: 'Setup project repo',
      description: 'Initialize Git repo and setup project structure',
      status: TaskStatus.PENDING,
      category: TaskCategory.WORK,
      owner: owner1,
      organization: org1,
    },
    {
      title: 'Review Q1 budget',
      description: 'Analyze and approve quarterly budget allocation',
      status: TaskStatus.IN_PROGRESS,
      category: TaskCategory.WORK,
      owner: owner1,
      organization: org1,
    },
    // Admin1 tasks
    {
      title: 'Write API docs',
      description: 'Document all endpoints in Swagger',
      status: TaskStatus.IN_PROGRESS,
      category: TaskCategory.WORK,
      owner: admin1,
      organization: org1,
    },
    {
      title: 'Setup CI/CD pipeline',
      description: 'Configure automated testing and deployment',
      status: TaskStatus.PENDING,
      category: TaskCategory.WORK,
      owner: admin1,
      organization: org1,
    },
    // Viewer1 tasks
    {
      title: 'Create onboarding guide',
      description: 'Guide for new employees',
      status: TaskStatus.DONE,
      category: TaskCategory.PERSONAL,
      owner: viewer1,
      organization: org1,
    },
    {
      title: 'Review documentation',
      description: 'Check existing docs for accuracy',
      status: TaskStatus.IN_PROGRESS,
      category: TaskCategory.WORK,
      owner: viewer1,
      organization: org1,
    },
  ]);

  // Create tasks for Organization 2 users
  await taskRepo.save([
    // Owner2 tasks
    {
      title: 'Strategic planning meeting',
      description: 'Plan roadmap for next quarter',
      status: TaskStatus.PENDING,
      category: TaskCategory.WORK,
      owner: owner2,
      organization: org2,
    },
    {
      title: 'Hire senior developer',
      description: 'Interview and onboard new team member',
      status: TaskStatus.IN_PROGRESS,
      category: TaskCategory.WORK,
      owner: owner2,
      organization: org2,
    },
    // Admin2 tasks
    {
      title: 'Database optimization',
      description: 'Improve query performance and indexing',
      status: TaskStatus.PENDING,
      category: TaskCategory.WORK,
      owner: admin2,
      organization: org2,
    },
    {
      title: 'Security audit',
      description: 'Review and update security protocols',
      status: TaskStatus.DONE,
      category: TaskCategory.WORK,
      owner: admin2,
      organization: org2,
    },
    // Viewer2 tasks
    {
      title: 'Prepare presentation',
      description: 'Create slides for team meeting',
      status: TaskStatus.IN_PROGRESS,
      category: TaskCategory.PERSONAL,
      owner: viewer2,
      organization: org2,
    },
    {
      title: 'Update wiki',
      description: 'Add new process documentation to wiki',
      status: TaskStatus.DONE,
      category: TaskCategory.WORK,
      owner: viewer2,
      organization: org2,
    },
  ]);

  console.log('Seeding completed!');
  console.log('Created:');
  console.log('- 2 organizations');
  console.log('- 6 users (2 owners, 2 admins, 2 viewers)');
  console.log('- 12 tasks (2 per user)');
  
  await dataSource.destroy();
}

seedAll().catch((err) => {
  console.error('Seeding error:', err);
});