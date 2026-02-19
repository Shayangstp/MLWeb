import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from 'mongodb';
import { AppModule } from '../src/app.module';
import { JobEntity } from '../src/entities/job.entity';
import { DatabaseService } from '../src/database/database.service';
import { WorkerService } from '../src/worker/worker.service';


const request = require('supertest');
const nock = require('nock');

describe('Backend e2e', () => {
  let app: INestApplication;
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create({
      instance: {
        ip: '127.0.0.1',
        port: 0
      }
    });

    process.env.MONGO_URI = mongod.getUri('mlweb-test');
    process.env.JWT_SECRET = 'test-secret';
    process.env.ML_WORKER_URL = 'http://ml-worker.test';
    process.env.UPLOADS_DIR = '/tmp/mlweb-uploads-test';
    process.env.WORKER_ENABLED = 'false';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    if (mongod) {
      await mongod.stop();
    }
    nock.cleanAll();
  });

  it('register/login/me flow works', async () => {
    const registerRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ username: 'alice1', password: 'Password123' })
      .expect(201);

    expect(registerRes.body.accessToken).toBeDefined();
    expect(registerRes.body.user.username).toBe('alice1');

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ username: 'alice1', password: 'Password123' })
      .expect(200);

    const meRes = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.accessToken}`)
      .expect(200);

    expect(meRes.body.username).toBe('alice1');
  });

  it('upload creates queued job and list returns only owner jobs', async () => {
    const alice = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ username: 'alice2', password: 'Password123' })
      .expect(201);

    const bob = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ username: 'bob2', password: 'Password123' })
      .expect(201);

    const uploadRes = await request(app.getHttpServer())
      .post('/api/jobs/upload')
      .set('Authorization', `Bearer ${alice.body.accessToken}`)
      .attach('file', Buffer.from('hello world'), 'demo.txt')
      .expect(201);

    expect(uploadRes.body.status).toBe('queued');
    const aliceJobId = uploadRes.body.id;

    const bobUpload = await request(app.getHttpServer())
      .post('/api/jobs/upload')
      .set('Authorization', `Bearer ${bob.body.accessToken}`)
      .attach('file', Buffer.from('hello bob'), 'bob.txt')
      .expect(201);

    const aliceList = await request(app.getHttpServer())
      .get('/api/jobs')
      .set('Authorization', `Bearer ${alice.body.accessToken}`)
      .expect(200);

    expect(aliceList.body).toHaveLength(1);
    expect(aliceList.body[0].id).toBe(aliceJobId);

    await request(app.getHttpServer())
      .get(`/api/jobs/${aliceJobId}`)
      .set('Authorization', `Bearer ${bob.body.accessToken}`)
      .expect(403);

    const bobList = await request(app.getHttpServer())
      .get('/api/jobs')
      .set('Authorization', `Bearer ${bob.body.accessToken}`)
      .expect(200);

    expect(bobList.body).toHaveLength(1);
    expect(bobList.body[0].id).toBe(bobUpload.body.id);
  });

  it('worker processes one queued job and marks succeeded', async () => {
    const databaseService = app.get(DatabaseService);
    await databaseService.jobsRepository.deleteMany({});

    const user = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ username: 'worker1', password: 'Password123' })
      .expect(201);

    const uploadRes = await request(app.getHttpServer())
      .post('/api/jobs/upload')
      .set('Authorization', `Bearer ${user.body.accessToken}`)
      .attach('file', Buffer.from('process me'), 'process.txt')
      .expect(201);

    nock('http://ml-worker.test').post('/process').reply(200, { ok: true });

    const workerService = app.get(WorkerService);
    await workerService.processTick();

    const jobsRepository = databaseService.getDataSource().getMongoRepository(JobEntity);
    const processed = await jobsRepository.findOneBy({
      _id: new ObjectId(uploadRes.body.id)
    });
    expect(processed?.status).toBe('succeeded');

    expect(nock.isDone()).toBe(true);
  });
});
