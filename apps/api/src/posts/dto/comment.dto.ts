import { ApiProperty } from '@nestjs/swagger';
import { AuthorDto } from './author.dto.js';

/** A reply to a comment. Replies are one level deep. */
export class CommentReplyDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  postId: string;

  @ApiProperty({
    type: String,
    format: 'uuid',
    nullable: true,
    description: 'The comment this replies to; null for a top-level comment',
  })
  parentId: string | null;

  @ApiProperty({ example: 'Achei muito bom seu código, parabéns!' })
  body: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: AuthorDto })
  author: AuthorDto;
}

/** A comment with its replies, oldest first. */
export class CommentDto extends CommentReplyDto {
  @ApiProperty({
    type: [CommentReplyDto],
    description: 'Empty for a reply',
  })
  replies: CommentReplyDto[];
}

export class CommentPageDto {
  @ApiProperty({ type: [CommentDto] })
  items: CommentDto[];

  @ApiProperty({ example: 3, description: 'Top-level comments of the post' })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 12 })
  limit: number;
}
