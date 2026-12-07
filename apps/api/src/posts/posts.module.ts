import { Module } from '@nestjs/common';
import { CommentsController } from './comments.controller.js';
import { PostsController } from './posts.controller.js';
import { PostsService } from './posts.service.js';

@Module({
  controllers: [PostsController, CommentsController],
  providers: [PostsService],
})
export class PostsModule {}
