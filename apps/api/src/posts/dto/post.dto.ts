import { ApiProperty } from '@nestjs/swagger';
import { AuthorDto } from './author.dto.js';

/** A post as listed in the feed, without its code. */
export class PostSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Formulários acessíveis em React' })
  title: string;

  @ApiProperty({ description: 'Short description of the post' })
  body: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: '/thumbnails/1.png',
    description: 'Image URL; null when the post has none',
  })
  thumbnailUrl: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: AuthorDto })
  author: AuthorDto;

  @ApiProperty({ example: 12, description: 'Number of likes' })
  likes: number;

  @ApiProperty({ example: 3, description: 'Number of comments and replies' })
  comments: number;

  @ApiProperty({
    description: 'Whether the logged-in user liked it; false when anonymous',
  })
  likedByMe: boolean;
}

/** A single post with its code. */
export class PostDto extends PostSummaryDto {
  @ApiProperty({ example: 'const sum = (a, b) => a + b' })
  code: string;
}

export class PostPageDto {
  @ApiProperty({ type: [PostSummaryDto] })
  items: PostSummaryDto[];

  @ApiProperty({ example: 42, description: 'Posts matching the query' })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 12 })
  limit: number;
}
