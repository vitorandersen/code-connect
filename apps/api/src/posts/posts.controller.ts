import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt-payload.js';
import { OptionalAuthGuard } from '../auth/optional-auth.guard.js';
import { OptionalUser } from '../auth/optional-user.decorator.js';
import { CommentDto, CommentPageDto } from './dto/comment.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { ListPostsQueryDto } from './dto/list-posts-query.dto.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';
import { PostDto, PostPageDto } from './dto/post.dto.js';
import { PostsService } from './posts.service.js';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @UseGuards(OptionalAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List posts, with optional full-text search',
    description:
      'Public. With a valid token, `likedByMe` reflects the logged-in user.',
  })
  @ApiOkResponse({ type: PostPageDto })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  list(
    @Query() query: ListPostsQueryDto,
    @OptionalUser() user?: JwtPayload,
  ): Promise<PostPageDto> {
    return this.postsService.list(query, user?.sub);
  }

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a post with its code' })
  @ApiOkResponse({ type: PostDto })
  @ApiBadRequestResponse({ description: 'The id is not a uuid' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @OptionalUser() user?: JwtPayload,
  ): Promise<PostDto> {
    return this.postsService.findOne(id, user?.sub);
  }

  @Put(':id/like')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Like a post (idempotent)' })
  @ApiNoContentResponse({ description: 'The post is liked' })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid or expired token' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async like(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() { sub }: JwtPayload,
  ): Promise<void> {
    await this.postsService.like(id, sub);
  }

  @Delete(':id/like')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove your like from a post (idempotent)' })
  @ApiNoContentResponse({ description: 'The post is not liked' })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid or expired token' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async unlike(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() { sub }: JwtPayload,
  ): Promise<void> {
    await this.postsService.unlike(id, sub);
  }

  @Get(':id/comments')
  @ApiOperation({ summary: 'List the comments of a post, with their replies' })
  @ApiOkResponse({ type: CommentPageDto })
  @ApiBadRequestResponse({ description: 'Invalid id or query parameters' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  listComments(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: PaginationQueryDto,
  ): Promise<CommentPageDto> {
    return this.postsService.listComments(id, query);
  }

  @Post(':id/comments')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Comment on a post, or reply to a comment' })
  @ApiCreatedResponse({
    type: CommentDto,
    headers: {
      Location: {
        description: 'URL of the new comment',
        schema: { type: 'string' },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid or expired token' })
  @ApiNotFoundResponse({ description: 'Post or parent comment not found' })
  @ApiUnprocessableEntityResponse({
    description: 'The parent comment belongs to another post',
  })
  async createComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateCommentDto,
    @CurrentUser() { sub }: JwtPayload,
    @Res({ passthrough: true }) res: Response,
  ): Promise<CommentDto> {
    const comment = await this.postsService.createComment(id, sub, dto);
    res.location(`/comments/${comment.id}`);
    return comment;
  }
}
