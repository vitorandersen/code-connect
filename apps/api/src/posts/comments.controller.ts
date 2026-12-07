import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CommentDto } from './dto/comment.dto.js';
import { PostsService } from './posts.service.js';

@ApiTags('comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly postsService: PostsService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get a comment with its replies' })
  @ApiOkResponse({ type: CommentDto })
  @ApiBadRequestResponse({ description: 'The id is not a uuid' })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<CommentDto> {
    return this.postsService.findComment(id);
  }
}
