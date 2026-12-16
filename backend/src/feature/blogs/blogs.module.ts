import { Module } from '@nestjs/common';
import { BlogsService } from './blogs.service';
import { BlogsController } from './blogs.controller';
import { TopicsModule } from '../topics/topics.module';

@Module({
  controllers: [BlogsController],
  providers: [BlogsService],
})
export class BlogsModule { }
