import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { TopicsController } from './feature/topics/topics.controller';
import { TopicsService } from './feature/topics/topics.service';
import { BlogsController } from './feature/blogs/blogs.controller';
import { BlogsService } from './feature/blogs/blogs.service';
import { SectionsController } from './feature/sections/sections.controller';
import { SectionsService } from './feature/sections/sections.service';
import { createSwaggerDocument, setupSwagger } from './swagger';

describe('Swagger documentation', () => {
  it('generates an OpenAPI document covering all available APIs and security schemes', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [
        AppController,
        AuthController,
        TopicsController,
        BlogsController,
        SectionsController,
      ],
      providers: [
        AppService,
        { provide: AuthService, useValue: {} },
        { provide: ConfigService, useValue: { get: () => undefined } },
        { provide: TopicsService, useValue: {} },
        { provide: BlogsService, useValue: {} },
        { provide: SectionsService, useValue: {} },
      ],
    }).compile();

    const app = moduleRef.createNestApplication();
    setupSwagger(app);
    const document = createSwaggerDocument(app);

    expect(document.info.title).toBe('Dino Blogs API');
    expect(document.components?.securitySchemes).toHaveProperty('bearer');
    expect(document.components?.securitySchemes).toHaveProperty('refresh_token');

    expect(document.paths['/']?.get).toBeDefined();
    expect(document.paths['/auth/login']?.post).toBeDefined();
    expect(document.paths['/auth/register']?.post).toBeDefined();
    expect(document.paths['/auth/refresh']?.post).toBeDefined();
    expect(document.paths['/auth/refresh']?.post?.security).toEqual([{ refresh_token: [] }]);

    expect(document.paths['/topics']?.post).toBeDefined();
    expect(document.paths['/topics']?.post?.security).toEqual([{ bearer: [] }]);
    expect(document.paths['/topics']?.get).toBeDefined();
    expect(document.paths['/topics']?.get?.security).toEqual([{ bearer: [] }]);
    expect(document.paths['/topics/{id}']?.get).toBeDefined();
    expect(document.paths['/topics/{id}']?.get?.security).toEqual([{ bearer: [] }]);

    expect(document.paths['/blogs']?.post).toBeDefined();
    expect(document.paths['/blogs']?.post?.security).toEqual([{ bearer: [] }]);
    expect(document.paths['/blogs']?.get).toBeDefined();
    expect(document.paths['/blogs']?.get?.security).toBeUndefined();
    const blogListParamNames = (document.paths['/blogs']?.get?.parameters ?? [])
      .map((param) => ('name' in param ? param.name : undefined));
    expect(blogListParamNames).toEqual(expect.arrayContaining(['search', 'page', 'limit']));
    expect(new Set(blogListParamNames).size).toBe(blogListParamNames.length);
    expect(document.paths['/blogs/{id}']?.get).toBeDefined();
    expect(document.paths['/blogs/{id}']?.get?.security).toBeUndefined();

    const schemas = document.components?.schemas ?? {};
    expect(schemas).toHaveProperty('LoginRequestDto');
    expect(schemas).toHaveProperty('RegisterDto');
    expect(schemas).toHaveProperty('LoginResponseDto');
    expect(schemas).toHaveProperty('CreateTopicDto');
    expect(schemas).toHaveProperty('TopicResponseDto');
    expect(schemas).toHaveProperty('PaginatedTopicsResponseDto');
    expect(schemas).toHaveProperty('TopicNodeResponseDto');
    expect(schemas).toHaveProperty('CreateBlogDto');
    expect(schemas).toHaveProperty('BlogResponseDto');
    expect(schemas).toHaveProperty('PaginatedBlogsResponseDto');

    await app.close();
  });
});
